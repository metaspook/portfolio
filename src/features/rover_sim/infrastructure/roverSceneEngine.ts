import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ARENA_HALF_SIZE,
  type ArenaObstacle,
  type RoverSettings,
  type RoverTelemetry,
} from '../domain/roverDomain';

const DEFAULT_CAM_POS = new THREE.Vector3(0, 26, 30);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.5, 0);

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createArenaFloorTexture(aniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f141f';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148,163,184,0.1)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export interface ManualDriveInput {
  forward: number;
  turn: number;
}

/** Three.js 4WD autonomous rover simulator with real ultrasonic raycasting and obstacle avoidance. */
export class RoverSceneEngine {
  private readonly container: HTMLElement;
  private readonly isSoftwareGl: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly clock = new THREE.Clock();

  private readonly rover = new THREE.Group();
  private readonly wheels: THREE.Mesh[] = [];
  private readonly sonarPivot = new THREE.Group();
  private readonly beamLine: THREE.Line;
  private readonly obstacleGroup = new THREE.Group();
  private readonly wallColliders: THREE.Mesh[] = [];

  private readonly raycaster = new THREE.Raycaster();
  private readonly rayOrigin = new THREE.Vector3();
  private readonly rayDir = new THREE.Vector3();

  private obstacles: ArenaObstacle[];
  private settings: RoverSettings;
  private manualInput: ManualDriveInput = { forward: 0, turn: 0 };
  private onTelemetry: (t: RoverTelemetry) => void;

  private posX = 0;
  private posZ = 0;
  private heading = 0; // radians, 0 = +Z? Wait: let's define local forward = -Z
  private speed = 0;
  private turnTimer = 0;
  private turnDir = 1;
  private sweepTime = 0;
  private lastTelem = 0;
  private camResetActive = false;

  private frameId = 0;
  private disposed = false;
  private readonly resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    initialObstacles: ArenaObstacle[],
    initialSettings: RoverSettings,
    onTelemetry: (t: RoverTelemetry) => void
  ) {
    this.container = container;
    this.obstacles = [...initialObstacles];
    this.settings = { ...initialSettings };
    this.onTelemetry = onTelemetry;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 320);
    this.renderer.setSize(w, h);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1019);
    this.scene.fog = new THREE.FogExp2(0x0b1019, 0.012);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 160);
    this.camera.position.copy(DEFAULT_CAM_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.06;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 64;
    this.controls.addEventListener('start', () => {
      this.camResetActive = false;
    });
    this.controls.update();

    this.scene.add(new THREE.HemisphereLight(0xb8d4ff, 0x161b26, 0.85));
    const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
    key.position.set(16, 26, 18);
    if (!this.isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.left = -24;
      key.shadow.camera.right = 24;
      key.shadow.camera.top = 24;
      key.shadow.camera.bottom = -24;
    }
    this.scene.add(key);

    // Arena floor & perimeter walls
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_HALF_SIZE * 2, ARENA_HALF_SIZE * 2),
      new THREE.MeshStandardMaterial({
        map: createArenaFloorTexture(this.renderer.capabilities.getMaxAnisotropy()),
        roughness: 0.88,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.65, metalness: 0.25 });
    const wallSpecs: [number, number, number, number][] = [
      [0, -ARENA_HALF_SIZE, ARENA_HALF_SIZE * 2 + 1, 1],
      [0, ARENA_HALF_SIZE, ARENA_HALF_SIZE * 2 + 1, 1],
      [-ARENA_HALF_SIZE, 0, 1, ARENA_HALF_SIZE * 2],
      [ARENA_HALF_SIZE, 0, 1, ARENA_HALF_SIZE * 2],
    ];
    for (const [x, z, ww, wd] of wallSpecs) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, 2.0, wd), wallMat);
      wall.position.set(x, 1.0, z);
      wall.receiveShadow = true;
      wall.castShadow = true;
      this.scene.add(wall);
      this.wallColliders.push(wall);
    }

    this.buildRoverMesh();
    this.scene.add(this.rover);
    this.scene.add(this.obstacleGroup);
    this.rebuildObstacles();

    // Sonar beam line
    const beamGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 1.65, -2.0),
      new THREE.Vector3(0, 1.65, -10.0),
    ]);
    this.beamLine = new THREE.Line(
      beamGeo,
      new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.85 })
    );
    this.scene.add(this.beamLine);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
    this.tick();
  }

  private buildRoverMesh() {
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 });
    const blueDeck = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.5, roughness: 0.32 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.9 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.25 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.36, 3.6), deckMat);
    chassis.position.y = 0.82;
    chassis.castShadow = true;
    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 2.7), blueDeck);
    upperDeck.position.set(0, 1.48, 0.1);
    upperDeck.castShadow = true;
    const battery = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.42, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 })
    );
    battery.position.set(0, 1.12, 0.85);
    const unoBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.12, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x0e5d6b, roughness: 0.45 })
    );
    unoBoard.position.set(0, 1.64, 0.25);

    // 4 wheels
    const wheelGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.48, 20);
    const rimGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.52, 12);
    const wheelOffsets: [number, number][] = [
      [-1.52, -1.1],
      [1.52, -1.1],
      [-1.52, 1.1],
      [1.52, 1.1],
    ];
    for (const [wx, wz] of wheelOffsets) {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.68, wz);
      wheel.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wheel.add(rim);
      this.rover.add(wheel);
      this.wheels.push(wheel);
    }

    // Headlights facing -Z (front)
    const lightMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x93c5fd,
      emissiveIntensity: 1.5,
    });
    for (const lx of [-0.85, 0.85]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.12), lightMat);
      lamp.position.set(lx, 0.92, -1.82);
      this.rover.add(lamp);
    }

    // Front servo + HC-SR04 twin ultrasonic head
    this.sonarPivot.position.set(0, 1.72, -1.35);
    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.52, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.45 })
    );
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.22 });
    const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.34, 16), eyeMat);
    eyeL.rotation.x = Math.PI / 2;
    eyeL.position.set(-0.32, 0, -0.18);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.32;
    this.sonarPivot.add(pcb, eyeL, eyeR);

    this.rover.add(chassis, upperDeck, battery, unoBoard, this.sonarPivot);
  }

  private rebuildObstacles() {
    while (this.obstacleGroup.children.length > 0) {
      const child = this.obstacleGroup.children[0];
      this.obstacleGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) child.material.dispose();
      }
    }
    for (const o of this.obstacles) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(o.w, o.h, o.d),
        new THREE.MeshStandardMaterial({ color: o.color, roughness: 0.45, metalness: 0.12 })
      );
      mesh.position.set(o.x, o.h / 2, o.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.obstacleGroup.add(mesh);
    }
  }

  public updateState(obstacles: ArenaObstacle[], settings: RoverSettings) {
    const changed = JSON.stringify(obstacles) !== JSON.stringify(this.obstacles);
    this.obstacles = [...obstacles];
    this.settings = { ...settings };
    if (changed) this.rebuildObstacles();
  }

  public setManualInput(input: ManualDriveInput) {
    this.manualInput = input;
  }

  public resetRover() {
    this.posX = 0;
    this.posZ = 0;
    this.heading = 0;
    this.speed = 0;
    this.turnTimer = 0;
  }

  public resetCamera() {
    this.camResetActive = true;
  }

  private handleResize() {
    if (this.disposed) return;
    const w = Math.max(this.container.clientWidth, 1);
    const h = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);

    if (this.camResetActive) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, DEFAULT_CAM_POS.x, 7, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, DEFAULT_CAM_POS.y, 7, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, DEFAULT_CAM_POS.z, 7, dt);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, DEFAULT_TARGET.x, 7, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, DEFAULT_TARGET.y, 7, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, DEFAULT_TARGET.z, 7, dt);
      if (this.camera.position.distanceTo(DEFAULT_CAM_POS) < 0.1) this.camResetActive = false;
    }

    // Raycast forward from HC-SR04 head
    this.sonarPivot.rotation.y = Math.sin(this.sweepTime * 2.1) * 0.25;
    this.rayOrigin.set(
      this.posX - Math.sin(this.heading) * 1.65,
      1.65,
      this.posZ - Math.cos(this.heading) * 1.65
    );
    const totalYaw = this.heading + (this.settings.mode === 'auto' ? this.sonarPivot.rotation.y : 0);
    this.rayDir.set(-Math.sin(totalYaw), 0, -Math.cos(totalYaw)).normalize();
    this.raycaster.set(this.rayOrigin, this.rayDir);
    const hits = this.raycaster.intersectObjects(
      [...this.wallColliders, ...this.obstacleGroup.children],
      false
    );
    const hitDist = hits.length > 0 ? Math.min(hits[0].distance, 14) : 14;
    const distanceCm = hitDist * 10;
    const thresholdUnits = this.settings.avoidDistCm / 10;

    let stateLabel = 'Paused';
    if (this.settings.running) {
      this.sweepTime += dt;
      if (this.settings.mode === 'auto') {
        if (this.turnTimer > 0) {
          this.turnTimer -= dt;
          this.heading += this.turnDir * dt * 2.2;
          this.speed = THREE.MathUtils.damp(this.speed, 0.5, 6, dt);
          stateLabel = 'Turning Away';
        } else if (hitDist < thresholdUnits) {
          this.turnTimer = 0.65;
          this.turnDir = Math.sin(this.sweepTime) >= 0 ? 1 : -1;
          this.speed = 0;
          stateLabel = 'Obstacle Detected';
        } else {
          this.speed = THREE.MathUtils.damp(this.speed, this.settings.maxSpeed, 4, dt);
          stateLabel = 'Cruising Clear';
        }
      } else {
        this.heading += this.manualInput.turn * dt * 2.2;
        const targetV = this.manualInput.forward * this.settings.maxSpeed;
        this.speed = THREE.MathUtils.damp(this.speed, targetV, 6, dt);
        stateLabel = Math.abs(this.speed) > 0.2 ? 'Manual Driving' : 'Idle';
      }

      const nextX = this.posX - Math.sin(this.heading) * this.speed * dt;
      const nextZ = this.posZ - Math.cos(this.heading) * this.speed * dt;
      const bound = ARENA_HALF_SIZE - 2.3;
      this.posX = Math.max(-bound, Math.min(bound, nextX));
      this.posZ = Math.max(-bound, Math.min(bound, nextZ));

      for (const wh of this.wheels) {
        wh.rotation.x -= this.speed * dt * 1.4;
      }
    }

    this.rover.position.set(this.posX, 0, this.posZ);
    this.rover.rotation.y = this.heading;

    // Update live sonar beam visual
    const beamEnd = this.rayOrigin.clone().addScaledVector(this.rayDir, hitDist);
    const posAttr = this.beamLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    posAttr.setXYZ(0, this.rayOrigin.x, this.rayOrigin.y, this.rayOrigin.z);
    posAttr.setXYZ(1, beamEnd.x, beamEnd.y, beamEnd.z);
    posAttr.needsUpdate = true;
    (this.beamLine.material as THREE.LineBasicMaterial).color.setHex(
      hitDist < thresholdUnits ? 0xef4444 : 0x10b981
    );

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    const now = performance.now();
    if (now - this.lastTelem > 120) {
      this.lastTelem = now;
      this.onTelemetry({
        distanceCm,
        speedMs: Math.abs(this.speed) * 0.22,
        headingDeg: ((this.heading * 180) / Math.PI + 360) % 360,
        stateLabel,
        posX: this.posX,
        posZ: this.posZ,
      });
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = window.requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m instanceof THREE.MeshStandardMaterial) m.map?.dispose();
          m.dispose();
        });
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
