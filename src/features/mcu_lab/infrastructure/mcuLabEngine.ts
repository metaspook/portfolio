import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BB_DECK_Y,
  BB_ORIGIN,
  BOARD_ORIGIN,
  computeTelemetry,
  getBoardPins,
  type CircuitDocument,
  type ComponentKind,
  type MeterMode,
  type MultimeterState,
  type PlacedComponent,
  type SimulationParams,
  type TelemetrySnapshot,
} from '../domain/circuitSchema';
import {
  buildArduinoUno,
  buildBreadboard,
  buildDht22Module,
  buildEsp32DevKit,
  buildJumperWire,
  buildLedWithResistor,
  buildMultimeter,
  buildOledModule,
  buildPiezoBuzzer,
  buildPotentiometer,
  buildPushButton,
  buildSg90Servo,
  buildUltrasonicSensor,
  getComponentTerminalLocal,
  type ButtonModel,
  type BuzzerModel,
  type LedRig,
  type PotModel,
  type ServoModel,
  type UltrasonicModel,
} from './hardwareModels';
import {
  createContactShadowTexture,
  createMultimeterLcdCanvas,
  createOledDisplayCanvas,
  createWorkMatTexture,
} from './textures';

export interface McuLabEngineCallbacks {
  onTelemetry: (snap: TelemetrySnapshot) => void;
  onWebglError: (msg: string) => void;
  onSelectComponent: (id: string | null) => void;
  onMoveComponent: (id: string, x: number, z: number) => void;
}

interface DynamicComponentEntry {
  id: string;
  kind: ComponentKind;
  group: THREE.Group;
  color?: string;
  ledRig?: LedRig;
  servo?: ServoModel;
  ultrasonic?: UltrasonicModel;
  pot?: PotModel;
  button?: ButtonModel;
  buzzer?: BuzzerModel;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0.4, 11.4, 16.8);
const DEFAULT_TARGET = new THREE.Vector3(0.2, 0.55, 1.0);
const METER_POS = new THREE.Vector3(-4.2, 0, 5.3);
const METER_ROT_Y = 0.14;

const DIAL_ANGLES: Record<MeterMode, number> = {
  DCV: Math.PI / 4,
  mA: -Math.PI / 4,
  OHM: (3 * Math.PI) / 4,
  CONT: -(3 * Math.PI) / 4,
};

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

function disposeSubtree(root: THREE.Object3D, keepTextures: Set<THREE.Texture>) {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshPhysicalMaterial) {
        if (m.map && !keepTextures.has(m.map)) m.map.dispose();
        if (m.emissiveMap && !keepTextures.has(m.emissiveMap)) m.emissiveMap.dispose();
      }
      m.dispose();
    });
  });
}

function clampDesk(x: number, z: number): { x: number; z: number } {
  return {
    x: Math.max(-1.0, Math.min(8.2, x)),
    z: Math.max(-3.5, Math.min(4.5, z)),
  };
}

/** Persistent Three.js workbench supporting ray-plane drag/drop, dynamic wires, and a 3D DMM. */
export class McuLabEngine {
  private readonly container: HTMLElement;
  private readonly isSoftwareGl: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly clock = new THREE.Clock();
  private readonly maxAniso: number;

  private readonly oledHandle = createOledDisplayCanvas();
  private readonly meterLcd = createMultimeterLcdCanvas();
  private readonly sharedTextures: Set<THREE.Texture>;

  private readonly wireGroup = new THREE.Group();
  private readonly probeGroup = new THREE.Group();
  private readonly selectionRing: THREE.Mesh;
  private readonly arduino;
  private readonly esp32;
  private readonly breadboard;
  private readonly multimeter;

  private readonly entries = new Map<string, DynamicComponentEntry>();
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private readonly dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -BB_DECK_Y);
  private readonly hitPoint = new THREE.Vector3();
  private readonly dragOffset = new THREE.Vector3();

  private doc: CircuitDocument;
  private params: SimulationParams;
  private meter: MultimeterState;
  private selectedId: string | null = null;
  private draggingId: string | null = null;
  private callbacks: McuLabEngineCallbacks;

  private frameId = 0;
  private disposed = false;
  private elapsedSim = 0;
  private lastTelemetryAt = 0;
  private currentExplode = 0;
  private camResetActive = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly onContextLost: (e: Event) => void;
  private readonly onContextRestored: () => void;
  private readonly onPointerDownBound: (e: PointerEvent) => void;
  private readonly onPointerMoveBound: (e: PointerEvent) => void;
  private readonly onPointerUpBound: () => void;

  constructor(
    container: HTMLElement,
    initialDoc: CircuitDocument,
    initialParams: SimulationParams,
    initialMeter: MultimeterState,
    callbacks: McuLabEngineCallbacks
  ) {
    this.container = container;
    this.doc = initialDoc;
    this.params = { ...initialParams };
    this.meter = { ...initialMeter };
    this.callbacks = callbacks;
    this.sharedTextures = new Set([this.oledHandle.texture, this.meterLcd.texture]);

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

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c1018);
    this.scene.fog = new THREE.FogExp2(0x0c1018, 0.018);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 140);
    this.camera.position.copy(DEFAULT_CAM_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.08;
    this.controls.minDistance = 5.0;
    this.controls.maxDistance = 32;
    this.controls.addEventListener('start', () => {
      this.camResetActive = false;
    });
    this.controls.update();

    this.maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.setupLighting();
    this.setupDesk();

    this.arduino = buildArduinoUno(this.maxAniso);
    this.arduino.group.position.set(...BOARD_ORIGIN);
    this.scene.add(this.arduino.group);

    this.esp32 = buildEsp32DevKit(this.maxAniso);
    this.esp32.group.position.set(...BOARD_ORIGIN);
    this.scene.add(this.esp32.group);

    this.breadboard = buildBreadboard(this.maxAniso);
    this.breadboard.position.set(...BB_ORIGIN);
    this.scene.add(this.breadboard);

    this.multimeter = buildMultimeter(this.meterLcd.texture, this.maxAniso);
    this.multimeter.group.position.copy(METER_POS);
    this.multimeter.group.rotation.y = METER_ROT_Y;
    this.scene.add(this.multimeter.group);

    this.selectionRing = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 0.9, 32),
      new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    this.selectionRing.rotation.x = -Math.PI / 2;
    this.selectionRing.visible = false;
    this.scene.add(this.selectionRing);

    this.scene.add(this.wireGroup, this.probeGroup);

    this.syncSceneFromDoc();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.onContextLost = (e: Event) => {
      e.preventDefault();
      this.callbacks.onWebglError('WebGL context lost. Try resetting the simulator.');
    };
    this.onContextRestored = () => this.callbacks.onWebglError('');
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);

    this.onPointerDownBound = (e) => this.handlePointerDown(e);
    this.onPointerMoveBound = (e) => this.handlePointerMove(e);
    this.onPointerUpBound = () => this.handlePointerUp();
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.tick();
  }

  private setupLighting() {
    this.scene.add(new THREE.HemisphereLight(0xb8d4ff, 0x1e2430, 0.82));

    const key = new THREE.DirectionalLight(0xfff3de, 2.35);
    key.position.set(10, 15, 9);
    if (!this.isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.left = -14;
      key.shadow.camera.right = 14;
      key.shadow.camera.top = 12;
      key.shadow.camera.bottom = -12;
      key.shadow.camera.near = 2;
      key.shadow.camera.far = 40;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x60a5fa, 0.95);
    rim.position.set(-11, 7, -10);
    this.scene.add(rim);
  }

  private setupDesk() {
    const desk = new THREE.Mesh(
      new THREE.PlaneGeometry(58, 46),
      new THREE.MeshStandardMaterial({
        map: createWorkMatTexture(this.maxAniso),
        roughness: 0.86,
        metalness: 0.06,
      })
    );
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -0.02;
    desk.receiveShadow = true;
    this.scene.add(desk);

    const shadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    const addShadow = (x: number, z: number, w: number, d: number) => {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), shadowMat);
      s.rotation.x = -Math.PI / 2;
      s.position.set(x, 0, z);
      this.scene.add(s);
    };
    addShadow(BOARD_ORIGIN[0], BOARD_ORIGIN[2], 8.8, 6.8);
    addShadow(BB_ORIGIN[0], BB_ORIGIN[2], 10.6, 5.8);
    addShadow(METER_POS.x, METER_POS.z, 4.1, 5.6);
  }

  private spawnComponent(comp: PlacedComponent): DynamicComponentEntry {
    let entry: DynamicComponentEntry;
    switch (comp.kind) {
      case 'led': {
        const res = buildLedWithResistor(this.isSoftwareGl, comp.props.color ?? '#3b82f6');
        entry = { id: comp.id, kind: comp.kind, group: res.group, color: comp.props.color, ledRig: res.rig };
        break;
      }
      case 'servo': {
        const res = buildSg90Servo(this.isSoftwareGl);
        entry = { id: comp.id, kind: comp.kind, group: res.group, servo: res };
        break;
      }
      case 'ultrasonic': {
        const res = buildUltrasonicSensor();
        entry = { id: comp.id, kind: comp.kind, group: res.group, ultrasonic: res };
        break;
      }
      case 'oled': {
        const group = buildOledModule(this.oledHandle.texture);
        entry = { id: comp.id, kind: comp.kind, group };
        break;
      }
      case 'dht22': {
        const group = buildDht22Module();
        entry = { id: comp.id, kind: comp.kind, group };
        break;
      }
      case 'pot': {
        const res = buildPotentiometer();
        entry = { id: comp.id, kind: comp.kind, group: res.group, pot: res };
        break;
      }
      case 'button': {
        const res = buildPushButton();
        entry = { id: comp.id, kind: comp.kind, group: res.group, button: res };
        break;
      }
      case 'buzzer': {
        const res = buildPiezoBuzzer();
        entry = { id: comp.id, kind: comp.kind, group: res.group, buzzer: res };
        break;
      }
    }

    entry.group.userData.componentId = comp.id;
    entry.group.traverse((child) => {
      child.userData.componentId = comp.id;
    });
    entry.group.position.set(comp.position.x, BB_DECK_Y, comp.position.z);
    entry.group.rotation.y = comp.rotationY;
    this.scene.add(entry.group);
    return entry;
  }

  private syncSceneFromDoc() {
    this.arduino.group.visible = this.doc.board === 'arduino-uno';
    this.esp32.group.visible = this.doc.board === 'esp32-devkit';
    this.multimeter.group.visible = this.meter.enabled;

    const nextIds = new Set(this.doc.components.map((c) => c.id));
    for (const [id, entry] of this.entries) {
      if (!nextIds.has(id)) {
        this.scene.remove(entry.group);
        disposeSubtree(entry.group, this.sharedTextures);
        this.entries.delete(id);
      }
    }

    for (const comp of this.doc.components) {
      const existing = this.entries.get(comp.id);
      if (existing && (existing.kind !== comp.kind || existing.color !== comp.props.color)) {
        this.scene.remove(existing.group);
        disposeSubtree(existing.group, this.sharedTextures);
        this.entries.delete(comp.id);
      }
      let entry = this.entries.get(comp.id);
      if (!entry) {
        entry = this.spawnComponent(comp);
        this.entries.set(comp.id, entry);
      }
      if (this.draggingId !== comp.id) {
        entry.group.position.x = comp.position.x;
        entry.group.position.z = comp.position.z;
      }
      entry.group.rotation.y = comp.rotationY;
    }

    this.rebuildWires();
    this.rebuildProbes();
  }

  private clearGroupMeshes(group: THREE.Group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      disposeSubtree(child, this.sharedTextures);
    }
  }

  private getPinWorld(pinId: string): THREE.Vector3 | null {
    const pins = getBoardPins(this.doc.board);
    const pin = pins.find((p) => p.id === pinId);
    if (!pin) return null;
    return new THREE.Vector3(
      BOARD_ORIGIN[0] + pin.local[0],
      BOARD_ORIGIN[1] + pin.local[1],
      BOARD_ORIGIN[2] + pin.local[2]
    );
  }

  private rebuildWires() {
    this.clearGroupMeshes(this.wireGroup);
    const liftY = this.currentExplode * 2.2;

    for (const wire of this.doc.wires) {
      const start = this.getPinWorld(wire.fromPin);
      const entry = this.entries.get(wire.toComponentId);
      if (!start || !entry) continue;

      const local = getComponentTerminalLocal(entry.kind, wire.toTerminal);
      const end = new THREE.Vector3(...local).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        entry.group.rotation.y
      );
      end.x += entry.group.position.x;
      end.y += BB_DECK_Y + liftY;
      end.z += entry.group.position.z;

      const dist = start.distanceTo(end);
      const arc = Math.min(2.6, Math.max(1.0, dist * 0.22));
      this.wireGroup.add(buildJumperWire(start, end, wire.color, arc));
    }
  }

  private rebuildProbes() {
    this.clearGroupMeshes(this.probeGroup);
    if (!this.meter.enabled) return;

    const addProbe = (jackOffset: THREE.Vector3, pinId: string, hexColor: string) => {
      const target = this.getPinWorld(pinId);
      if (!target) return;

      const start = jackOffset
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), METER_ROT_Y)
        .add(METER_POS);

      const probeTipEnd = target.clone().add(new THREE.Vector3(0, 0.26, 0));
      this.probeGroup.add(buildJumperWire(start, probeTipEnd, hexColor, 1.35, 0.042));

      // Metallic needle tip touching the pin collar
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.055, 0.34, 12),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.2 })
      );
      tip.rotation.x = Math.PI;
      tip.position.copy(target).add(new THREE.Vector3(0, 0.17, 0));
      this.probeGroup.add(tip);

      // Colored probe grip collar
      const grip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.07, 0.45, 12),
        new THREE.MeshStandardMaterial({ color: hexColor, roughness: 0.45 })
      );
      grip.position.copy(target).add(new THREE.Vector3(0, 0.54, 0));
      this.probeGroup.add(grip);
    };

    addProbe(this.multimeter.redJackWorldOffset, this.meter.redProbe, '#ef4444');
    addProbe(this.multimeter.blackJackWorldOffset, this.meter.blackProbe, '#1e293b');
  }

  private updatePointerNdc(clientX: number, clientY: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
  }

  /** Projects a browser drop coordinate onto the 3D breadboard/desk plane. */
  public projectClientToWorld(clientX: number, clientY: number): { x: number; z: number } {
    this.updatePointerNdc(clientX, clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    if (this.raycaster.ray.intersectPlane(this.dragPlane, this.hitPoint)) {
      return clampDesk(this.hitPoint.x, this.hitPoint.z);
    }
    return { x: 3.6, z: 0.3 };
  }

  private handlePointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    this.updatePointerNdc(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const targets = Array.from(this.entries.values()).map((entry) => entry.group);
    const hits = this.raycaster.intersectObjects(targets, true);
    if (hits.length === 0) return;

    const compId = hits[0].object.userData.componentId as string | undefined;
    if (!compId) return;

    const entry = this.entries.get(compId);
    if (!entry) return;

    this.draggingId = compId;
    this.selectedId = compId;
    this.callbacks.onSelectComponent(compId);
    this.controls.enabled = false;
    this.renderer.domElement.style.cursor = 'grabbing';

    if (this.raycaster.ray.intersectPlane(this.dragPlane, this.hitPoint)) {
      this.dragOffset.set(
        entry.group.position.x - this.hitPoint.x,
        0,
        entry.group.position.z - this.hitPoint.z
      );
    } else {
      this.dragOffset.set(0, 0, 0);
    }
  }

  private handlePointerMove(e: PointerEvent) {
    if (!this.draggingId) return;
    const entry = this.entries.get(this.draggingId);
    if (!entry) return;

    this.updatePointerNdc(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    if (!this.raycaster.ray.intersectPlane(this.dragPlane, this.hitPoint)) return;

    const clamped = clampDesk(
      this.hitPoint.x + this.dragOffset.x,
      this.hitPoint.z + this.dragOffset.z
    );
    entry.group.position.x = clamped.x;
    entry.group.position.z = clamped.z;
    this.rebuildWires();
  }

  private handlePointerUp() {
    if (!this.draggingId) return;
    const id = this.draggingId;
    const entry = this.entries.get(id);
    this.draggingId = null;
    this.controls.enabled = true;
    this.renderer.domElement.style.cursor = '';

    if (entry) {
      this.callbacks.onMoveComponent(id, entry.group.position.x, entry.group.position.z);
    }
  }

  public updateState(
    doc: CircuitDocument,
    params: SimulationParams,
    meter: MultimeterState,
    selectedId: string | null
  ) {
    const prevBoard = this.doc.board;
    const prevMeterKey = `${this.meter.enabled}|${this.meter.redProbe}|${this.meter.blackProbe}`;
    this.doc = doc;
    this.params = { ...params };
    this.meter = { ...meter };
    this.selectedId = selectedId;

    this.syncSceneFromDoc();
    const nextMeterKey = `${meter.enabled}|${meter.redProbe}|${meter.blackProbe}`;
    if (prevBoard !== doc.board || prevMeterKey !== nextMeterKey) {
      this.rebuildProbes();
    }
  }

  public resetCamera() {
    this.camResetActive = true;
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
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
    if (this.params.running) {
      this.elapsedSim += dt;
    }

    if (this.camResetActive) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, DEFAULT_CAM_POS.x, 7, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, DEFAULT_CAM_POS.y, 7, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, DEFAULT_CAM_POS.z, 7, dt);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, DEFAULT_TARGET.x, 7, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, DEFAULT_TARGET.y, 7, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, DEFAULT_TARGET.z, 7, dt);
      if (this.camera.position.distanceTo(DEFAULT_CAM_POS) < 0.05) {
        this.camResetActive = false;
      }
    }

    const prevExplode = this.currentExplode;
    this.currentExplode = THREE.MathUtils.damp(
      this.currentExplode,
      this.params.explodedAmount,
      8,
      dt
    );
    const liftY = BB_DECK_Y + this.currentExplode * 2.2;
    if (Math.abs(prevExplode - this.currentExplode) > 0.002) {
      this.rebuildWires();
    }

    const snap = computeTelemetry(this.doc, this.params, this.meter, this.elapsedSim);

    // Onboard MCU status LEDs
    this.arduino.pin13LedMat.emissiveIntensity = snap.ledOn ? 2.4 : 0.08;
    this.esp32.gpio2LedMat.emissiveIntensity = snap.ledOn ? 2.4 : 0.08;

    // Update each placed component
    const hornRad = ((snap.servoAngleDeg - 90) * Math.PI) / 180;
    for (const entry of this.entries.values()) {
      entry.group.position.y = liftY;

      if (entry.ledRig) {
        entry.ledRig.coreMat.emissiveIntensity = snap.ledOn ? 2.8 : 0.1;
        entry.ledRig.domeMat.emissiveIntensity = snap.ledOn ? 1.15 : 0.05;
        if (entry.ledRig.halo) {
          entry.ledRig.halo.intensity = snap.ledOn ? 2.2 : 0;
        }
      }
      if (entry.servo) {
        entry.servo.hornPivot.rotation.y = -hornRad;
      }
      if (entry.pot) {
        entry.pot.knobPivot.rotation.y = -hornRad * 1.3;
      }
      if (entry.ultrasonic) {
        const targetZ = 1.2 + (this.params.obstacleCm / 120) * 3.8;
        entry.ultrasonic.targetBlock.position.z = targetZ;
        entry.ultrasonic.waveRings.forEach((ring, i) => {
          const phase = (this.elapsedSim * 1.4 + i / 3) % 1;
          ring.position.z = 0.8 + phase * Math.max(0.5, targetZ - 0.9);
          const s = 0.7 + phase * 0.95;
          ring.scale.set(s, s, 1);
          if (ring.material instanceof THREE.MeshBasicMaterial) {
            ring.material.opacity = (1 - phase) * 0.58;
          }
        });
      }
      if (entry.button) {
        entry.button.plunger.position.y = this.params.buttonPressed ? 0.38 : 0.46;
      }
      if (entry.buzzer) {
        const mat = entry.buzzer.ring.material;
        if (mat instanceof THREE.MeshBasicMaterial) {
          if (snap.buzzerOn) {
            const p = (this.elapsedSim * 3.2) % 1;
            const s = 0.85 + p * 0.9;
            entry.buzzer.ring.scale.set(s, s, 1);
            mat.opacity = (1 - p) * 0.85;
          } else {
            mat.opacity = 0;
          }
        }
      }
    }

    // Selection highlight ring beneath selected component
    const selectedEntry = this.selectedId ? this.entries.get(this.selectedId) : undefined;
    if (selectedEntry) {
      this.selectionRing.visible = true;
      this.selectionRing.position.set(
        selectedEntry.group.position.x,
        liftY + 0.025,
        selectedEntry.group.position.z
      );
    } else {
      this.selectionRing.visible = false;
    }

    // Dynamic OLED & 3D Multimeter LCD + rotary dial damping
    if (snap.oledLines.length > 0) {
      this.oledHandle.drawLines(snap.oledLines);
    }
    if (this.meter.enabled) {
      this.meterLcd.draw(
        this.meter.mode,
        snap.meter.display,
        snap.meter.unit,
        snap.meter.label
      );
      this.multimeter.dialPivot.rotation.y = THREE.MathUtils.damp(
        this.multimeter.dialPivot.rotation.y,
        DIAL_ANGLES[this.meter.mode],
        10,
        dt
      );
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    const now = performance.now();
    if (now - this.lastTelemetryAt > 95) {
      this.lastTelemetryAt = now;
      this.callbacks.onTelemetry(snap);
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
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    this.controls.dispose();

    this.oledHandle.texture.dispose();
    this.meterLcd.texture.dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshPhysicalMaterial) {
            m.map?.dispose();
            m.emissiveMap?.dispose();
          }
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
