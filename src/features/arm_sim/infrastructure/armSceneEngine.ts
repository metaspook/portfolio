import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { solveArmIk, type ArmConfig, type ArmTarget } from '../domain/armKinematics';

const DEFAULT_CAM_POS = new THREE.Vector3(24, 21, 30);
const DEFAULT_TARGET = new THREE.Vector3(4, 9, 0);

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

function createFloorGridTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0e131e';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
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
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

/** Interactive Three.js 3-DOF articulated robotic arm engine with damped joints and smooth IK. */
export class ArmSceneEngine {
  private readonly container: HTMLElement;
  private readonly isSoftwareGl: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly clock = new THREE.Clock();

  private readonly basePivot = new THREE.Group();
  private readonly shoulderPivot = new THREE.Group();
  private readonly elbowPivot = new THREE.Group();
  private readonly wristPivot = new THREE.Group();
  private readonly link1Mesh: THREE.Mesh;
  private readonly link2Mesh: THREE.Mesh;
  private readonly jawLeft: THREE.Mesh;
  private readonly jawRight: THREE.Mesh;
  private readonly targetOrb: THREE.Mesh;
  private readonly cargoCube: THREE.Mesh;
  private readonly workspaceDome: THREE.Mesh;

  private target: ArmTarget;
  private config: ArmConfig;
  private gripperOpen: number;
  private curBase = 0;
  private curShoulder = Math.PI / 4;
  private curElbow = -Math.PI / 3;
  private curGripper = 1;
  private carryingCargo = false;
  private camResetActive = false;

  private frameId = 0;
  private disposed = false;
  private readonly resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    initialTarget: ArmTarget,
    initialConfig: ArmConfig,
    initialGripper: number
  ) {
    this.container = container;
    this.target = { ...initialTarget };
    this.config = { ...initialConfig };
    this.gripperOpen = initialGripper;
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
    this.scene.fog = new THREE.FogExp2(0x0b1019, 0.014);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 180);
    this.camera.position.copy(DEFAULT_CAM_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 68;
    this.controls.addEventListener('start', () => {
      this.camResetActive = false;
    });
    this.controls.update();

    // Lighting
    this.scene.add(new THREE.HemisphereLight(0xb8d4ff, 0x161b26, 0.85));
    const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
    key.position.set(18, 28, 20);
    if (!this.isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.left = -28;
      key.shadow.camera.right = 28;
      key.shadow.camera.top = 28;
      key.shadow.camera.bottom = -28;
      key.shadow.bias = -0.0005;
    }
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x60a5fa, 0.9);
    rim.position.set(-20, 14, -18);
    this.scene.add(rim);

    // Floor grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshStandardMaterial({
        map: createFloorGridTexture(this.renderer.capabilities.getMaxAnisotropy()),
        roughness: 0.85,
        metalness: 0.05,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Shared PBR materials
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.65, roughness: 0.38 });
    const anodizedBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.72, roughness: 0.28 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.92, roughness: 0.22 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.25 });

    // Grounded weighted pedestal
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.8, 1.4, 32), darkMetal);
    pedestal.position.y = 0.7;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    this.scene.add(pedestal);

    const boltGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.25, 6);
    const bolts = new THREE.InstancedMesh(boltGeo, brassMat, 8);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      m4.makeTranslation(Math.cos(a) * 4.5, 1.42, Math.sin(a) * 4.5);
      bolts.setMatrixAt(i, m4);
    }
    bolts.computeBoundingSphere();
    this.scene.add(bolts);

    // Turret base yaw pivot
    this.basePivot.position.y = 1.4;
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.9, 1.8, 28), steelMat);
    turret.position.y = 0.9;
    turret.castShadow = true;
    const riser = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 3.2), darkMetal);
    riser.position.y = 3.0;
    riser.castShadow = true;
    this.basePivot.add(turret, riser);

    // Shoulder joint housing
    this.shoulderPivot.position.set(0, this.config.baseHeightCm - 1.4, 0);
    const shServo = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 3.9, 24), darkMetal);
    shServo.rotation.x = Math.PI / 2;
    shServo.castShadow = true;
    const shCap = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 4.15, 20), brassMat);
    shCap.rotation.x = Math.PI / 2;
    this.shoulderPivot.add(shServo, shCap);

    // Upper arm link 1
    this.link1Mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1.55, 2.0), anodizedBlue);
    this.link1Mesh.castShadow = true;
    this.shoulderPivot.add(this.link1Mesh);

    // Elbow joint
    const elServo = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.9, 24), darkMetal);
    elServo.rotation.x = Math.PI / 2;
    elServo.castShadow = true;
    const elCap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 3.15, 20), steelMat);
    elCap.rotation.x = Math.PI / 2;
    this.elbowPivot.add(elServo, elCap);

    // Forearm link 2
    this.link2Mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1.15, 1.45), steelMat);
    this.link2Mesh.castShadow = true;
    this.elbowPivot.add(this.link2Mesh);

    // Wrist & parallel jaw gripper
    const wristBody = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.25, 2.2), darkMetal);
    wristBody.position.x = 0.65;
    wristBody.castShadow = true;
    const jawGeo = new THREE.BoxGeometry(2.1, 0.75, 0.38);
    this.jawLeft = new THREE.Mesh(jawGeo, anodizedBlue);
    this.jawRight = new THREE.Mesh(jawGeo, anodizedBlue);
    this.jawLeft.castShadow = true;
    this.jawRight.castShadow = true;
    this.wristPivot.add(wristBody, this.jawLeft, this.jawRight);

    this.elbowPivot.add(this.wristPivot);
    this.shoulderPivot.add(this.elbowPivot);
    this.basePivot.add(this.shoulderPivot);
    this.scene.add(this.basePivot);

    // Target beacon orb
    this.targetOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 20, 16),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      })
    );
    this.scene.add(this.targetOrb);

    // Interactive cargo cube for pick-and-place
    this.cargoCube = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.2, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.38, metalness: 0.15 })
    );
    this.cargoCube.position.set(14, 1.1, 10);
    this.cargoCube.castShadow = true;
    this.cargoCube.receiveShadow = true;
    this.scene.add(this.cargoCube);

    // Subtle reach envelope hemisphere
    this.workspaceDome = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        wireframe: true,
        transparent: true,
        opacity: 0.08,
      })
    );
    this.scene.add(this.workspaceDome);

    this.applyLinkDimensions();
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
    this.tick();
  }

  private applyLinkDimensions() {
    this.shoulderPivot.position.y = this.config.baseHeightCm - 1.4;
    this.link1Mesh.scale.x = this.config.l1Cm;
    this.link1Mesh.position.x = this.config.l1Cm / 2;
    this.elbowPivot.position.x = this.config.l1Cm;
    this.link2Mesh.scale.x = this.config.l2Cm;
    this.link2Mesh.position.x = this.config.l2Cm / 2;
    this.wristPivot.position.x = this.config.l2Cm;

    const maxR = this.config.l1Cm + this.config.l2Cm;
    this.workspaceDome.position.y = this.config.baseHeightCm;
    this.workspaceDome.scale.set(maxR, maxR, maxR);
  }

  public updateState(target: ArmTarget, config: ArmConfig, gripperOpen: number) {
    this.target = { ...target };
    const sizeChanged =
      config.l1Cm !== this.config.l1Cm ||
      config.l2Cm !== this.config.l2Cm ||
      config.baseHeightCm !== this.config.baseHeightCm;
    this.config = { ...config };
    this.gripperOpen = gripperOpen;
    if (sizeChanged) this.applyLinkDimensions();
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

    const ik = solveArmIk(this.target, this.config);
    const goalBase = -(ik.baseDeg * Math.PI) / 180;
    const goalSh = (ik.shoulderDeg * Math.PI) / 180;
    const goalEl = (ik.elbowDeg * Math.PI) / 180;

    this.curBase = THREE.MathUtils.damp(this.curBase, goalBase, 8, dt);
    this.curShoulder = THREE.MathUtils.damp(this.curShoulder, goalSh, 8, dt);
    this.curElbow = THREE.MathUtils.damp(this.curElbow, goalEl, 8, dt);
    this.curGripper = THREE.MathUtils.damp(this.curGripper, this.gripperOpen, 10, dt);

    this.basePivot.rotation.y = this.curBase;
    this.shoulderPivot.rotation.z = this.curShoulder;
    this.elbowPivot.rotation.z = this.curElbow;

    const jawSpread = 0.42 + this.curGripper * 0.95;
    this.jawLeft.position.set(2.05, 0, -jawSpread);
    this.jawRight.position.set(2.05, 0, jawSpread);

    this.targetOrb.position.set(this.target.x, this.target.y, this.target.z);
    const orbMat = this.targetOrb.material as THREE.MeshStandardMaterial;
    orbMat.color.setHex(ik.reachable ? 0x10b981 : 0xf59e0b);
    orbMat.emissive.setHex(ik.reachable ? 0x10b981 : 0xf59e0b);

    // Simple physical pick-and-place latch with the cargo cube
    const tipWorld = new THREE.Vector3(2.2, 0, 0);
    this.wristPivot.localToWorld(tipWorld);
    if (this.curGripper < 0.35 && tipWorld.distanceTo(this.cargoCube.position) < 3.6) {
      this.carryingCargo = true;
    } else if (this.curGripper > 0.65) {
      this.carryingCargo = false;
    }
    if (this.carryingCargo) {
      this.cargoCube.position.copy(tipWorld);
    } else if (this.cargoCube.position.y > 1.1) {
      this.cargoCube.position.y = Math.max(1.1, this.cargoCube.position.y - dt * 16);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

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
      if (obj instanceof THREE.Mesh) {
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
