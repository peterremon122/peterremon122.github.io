import * as THREE from 'three';
import { gsap } from '../motion/motion';

const COLORS = {
  cyan: 0x78def5,
  ice: 0xd8f7ff,
  blue: 0x1c7898,
  steel: 0x78909c,
  red: 0xd75a45,
};

function createMaterials() {
  return {
    steel: new THREE.MeshStandardMaterial({
      color: COLORS.steel,
      metalness: 0.82,
      roughness: 0.28,
      emissive: 0x102d38,
      emissiveIntensity: 0.34,
    }),
    deep: new THREE.MeshStandardMaterial({
      color: 0x1b2b33,
      metalness: 0.74,
      roughness: 0.3,
      emissive: 0x08212b,
      emissiveIntensity: 0.42,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x8ce8fb,
      metalness: 0.12,
      roughness: 0.15,
      transmission: 0.42,
      thickness: 0.45,
      transparent: true,
      opacity: 0.66,
      emissive: 0x0a4b60,
      emissiveIntensity: 0.3,
    }),
    blue: new THREE.MeshStandardMaterial({
      color: COLORS.cyan,
      metalness: 0.44,
      roughness: 0.22,
      emissive: 0x08799b,
      emissiveIntensity: 0.7,
    }),
    red: new THREE.MeshStandardMaterial({
      color: COLORS.red,
      metalness: 0.55,
      roughness: 0.24,
      emissive: 0x8e3023,
      emissiveIntensity: 0.7,
    }),
    ice: new THREE.MeshStandardMaterial({
      color: COLORS.ice,
      metalness: 0.28,
      roughness: 0.18,
      emissive: 0x54bbd6,
      emissiveIntensity: 0.75,
    }),
  };
}

function addTargetCloud(targets, center, spread, count = 8) {
  for (let index = 0; index < count; index += 1) {
    const ratio = index / Math.max(1, count - 1);
    targets.push([
      center[0] + Math.sin(index * 2.17) * spread[0] * ratio,
      center[1] + Math.cos(index * 1.73) * spread[1] * ratio,
      center[2] + Math.sin(index * 1.31) * spread[2] * ratio,
    ]);
  }
}

function createAssembly(root, assemblies, position, delay, scatter = 1.8) {
  const group = new THREE.Group();
  const destination = new THREE.Vector3(...position);
  group.position.set(
    position[0] + Math.sin(delay * 6.7 + position[0]) * scatter,
    position[1] + scatter * (0.35 + (delay % 0.5)),
    position[2] + Math.cos(delay * 5.3 + position[2]) * scatter,
  );
  group.scale.setScalar(0.001);
  root.add(group);
  assemblies.push({ group, destination, delay, startPosition: group.position.clone() });
  return group;
}

function addBox(group, targets, modulePosition, dimensions, position, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...dimensions), material);
  mesh.position.set(...position);
  group.add(mesh);
  addTargetCloud(
    targets,
    [
      modulePosition[0] + position[0],
      modulePosition[1] + position[1],
      modulePosition[2] + position[2],
    ],
    [dimensions[0] * 0.5, dimensions[1] * 0.5, dimensions[2] * 0.5],
    5,
  );
  return mesh;
}

function addTube(root, curve, color, radius, trails, targets, opacity = 0.48) {
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 56, radius, 7, false),
    material,
  );
  root.add(mesh);
  trails.push({ material, opacity });
  curve.getPoints(20).forEach((point) => targets.push([point.x, point.y, point.z]));
  return mesh;
}

function addFlow(root, curve, material, flows, reverse = false) {
  material.transparent = true;
  material.opacity = 0;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 12), material);
  mesh.position.copy(curve.getPointAt(reverse ? 1 : 0));
  root.add(mesh);

  const flow = {
    mesh,
    curve,
    reverse,
    progress: { value: 0 },
    opacity: { value: 0 },
  };
  flows.push(flow);
  return flow;
}

function createCommerce(root, materials) {
  const assemblies = [];
  const trails = [];
  const targets = [];
  const flows = [];

  const framePosition = [0, 0, 0];
  const frame = createAssembly(root, assemblies, framePosition, 0.25, 2.1);
  [-1.6, -0.45, 0.7].forEach((y) => {
    addBox(frame, targets, framePosition, [3.7, 0.075, 1.8], [0, y, 0], materials.deep);
    addBox(frame, targets, framePosition, [0.075, 2.45, 1.8], [-1.88, 0, 0], materials.steel);
    addBox(frame, targets, framePosition, [0.075, 2.45, 1.8], [1.88, 0, 0], materials.steel);
  });
  addBox(frame, targets, framePosition, [3.5, 0.82, 0.12], [0, 1.13, 0.78], materials.glass);
  addBox(frame, targets, framePosition, [2.85, 0.04, 0.08], [0, 1.12, 0.9], materials.ice);
  addBox(frame, targets, framePosition, [1.4, 0.045, 0.08], [-0.65, 0.8, 0.9], materials.blue);

  const productPositions = [
    [-1.22, -0.1, 0.24],
    [-0.42, -0.1, 0.24],
    [0.38, -0.1, 0.24],
    [1.18, -0.1, 0.24],
  ];
  productPositions.forEach((position, index) => {
    const modulePosition = [position[0], position[1], position[2]];
    const product = createAssembly(root, assemblies, modulePosition, 0.55 + index * 0.13, 1.25);
    const height = 0.72 + (index % 2) * 0.16;
    addBox(product, targets, modulePosition, [0.44, height, 0.18], [0, 0, 0], index === 2 ? materials.glass : materials.steel);
    addBox(product, targets, modulePosition, [0.48, 0.045, 0.205], [0, -height * 0.3, 0.01], materials.blue);
  });

  const route = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.6, -1.92, 0.9),
    new THREE.Vector3(-1.7, -1.35, 1.1),
    new THREE.Vector3(0.1, -1.36, 1.2),
    new THREE.Vector3(1.65, -1.48, 0.75),
    new THREE.Vector3(2.65, -1.92, 0.35),
  ]);
  addTube(root, route, COLORS.cyan, 0.018, trails, targets, 0.78);

  const parcel = new THREE.Group();
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.steel,
    metalness: 0.54,
    roughness: 0.25,
    transparent: true,
    opacity: 0,
    emissive: 0x0a5063,
    emissiveIntensity: 0.7,
  });
  const ribbonMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.red,
    metalness: 0.45,
    roughness: 0.25,
    transparent: true,
    opacity: 0,
    emissive: 0x70271e,
    emissiveIntensity: 0.7,
  });
  parcel.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.34), bodyMaterial));
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.36, 0.35), ribbonMaterial);
  ribbon.position.x = 0.02;
  parcel.add(ribbon);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.055, 0.36), ribbonMaterial);
  band.position.y = 0.04;
  parcel.add(band);
  parcel.position.copy(route.getPointAt(0));
  root.add(parcel);
  flows.push({
    mesh: parcel,
    curve: route,
    reverse: false,
    progress: { value: 0 },
    opacity: { value: 0 },
    materials: [bodyMaterial, ribbonMaterial],
  });

  return { assemblies, trails, targets, flows, stations: [] };
}

function createEventArchitecture(root, materials) {
  const assemblies = [];
  const trails = [];
  const targets = [];
  const flows = [];
  const portals = [
    { position: [-2.15, 0, 0.15], radius: 0.64, delay: 0.3 },
    { position: [0, 0.1, -0.65], radius: 0.84, delay: 0.68 },
    { position: [2.1, -0.02, 0.1], radius: 0.68, delay: 1.02 },
  ];

  portals.forEach((portal, index) => {
    const [x, y, z] = portal.position;
    const group = createAssembly(root, assemblies, portal.position, portal.delay, 1.6);
    const ringMaterial = index === 1 ? materials.red : materials.blue;
    const outer = new THREE.Mesh(
      new THREE.TorusGeometry(portal.radius, 0.033, 10, 52),
      ringMaterial,
    );
    group.add(outer);
    addTargetCloud(targets, [x, y, z], [portal.radius, portal.radius, 0.08], 18);

    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(portal.radius * 0.74, 0.012, 8, 48),
      materials.ice,
    );
    group.add(inner);

    [-portal.radius * 0.82, portal.radius * 0.82].forEach((side) => {
      addBox(group, targets, portal.position, [0.07, 1.72, 0.18], [side, -0.64, 0], materials.steel);
      addBox(group, targets, portal.position, [0.22, 0.055, 0.6], [side, -1.53, 0], materials.deep);
    });
    addBox(group, targets, portal.position, [portal.radius * 1.7, 0.065, 0.22], [0, -1.48, 0], materials.deep);

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(portal.radius * 1.05, portal.radius * 1.18, 0.08, 32),
      materials.deep,
    );
    plinth.position.y = -1.57;
    group.add(plinth);
    addTargetCloud(targets, [x, y - 1.57, z], [portal.radius, 0.08, portal.radius], 10);
  });

  const paths = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.15, -0.78, 0.28),
      new THREE.Vector3(-1.15, -1.05, 0.85),
      new THREE.Vector3(0, -0.82, 0.55),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.82, 0.55),
      new THREE.Vector3(1.18, -1.1, 0.95),
      new THREE.Vector3(2.1, -0.78, 0.28),
    ]),
  ];
  paths.forEach((path, index) => addTube(
    root,
    path,
    index === 0 ? COLORS.cyan : COLORS.ice,
    0.016,
    trails,
    targets,
    0.62,
  ));
  const fullPath = new THREE.CatmullRomCurve3(paths.flatMap((path, index) => (
    index === 0 ? path.getPoints(12) : path.getPoints(12).slice(1)
  )));
  addFlow(root, fullPath, new THREE.MeshStandardMaterial({
    color: COLORS.ice,
    emissive: COLORS.cyan,
    emissiveIntensity: 1.6,
  }), flows);

  return { assemblies, trails, targets, flows, stations: [] };
}

function createTransitNetwork(root, materials) {
  const assemblies = [];
  const trails = [];
  const targets = [];
  const flows = [];
  const stations = [];
  const positions = [
    [-2.75, 0.65, -0.2],
    [-1.45, 0.02, 0.48],
    [-0.1, 0.72, -0.18],
    [1.25, 0.03, 0.54],
    [2.7, 0.6, -0.22],
  ];
  const primaryPath = new THREE.CatmullRomCurve3(positions.map((point) => new THREE.Vector3(...point)));
  addTube(root, primaryPath, COLORS.cyan, 0.024, trails, targets, 0.72);

  const branchPoints = [
    new THREE.Vector3(-0.1, 0.72, -0.18),
    new THREE.Vector3(-0.15, 1.55, -0.75),
    new THREE.Vector3(0.85, 1.9, -0.92),
  ];
  const branchPath = new THREE.CatmullRomCurve3(branchPoints);
  addTube(root, branchPath, COLORS.blue, 0.014, trails, targets, 0.42);

  positions.forEach((position, index) => {
    const stationGroup = createAssembly(root, assemblies, position, 0.4 + index * 0.17, 1.35);
    const active = index === 2;
    const stationMaterial = active ? materials.red.clone() : materials.ice.clone();
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(active ? 0.18 : 0.14, 1),
      stationMaterial,
    );
    stationGroup.add(core);
    addTargetCloud(targets, position, [0.2, 0.2, 0.2], 8);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(active ? 0.34 : 0.28, 0.014, 8, 32),
      active ? materials.red : materials.blue,
    );
    stationGroup.add(ring);
    ring.rotation.x = Math.PI * 0.5;

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8),
      materials.steel,
    );
    pin.position.y = -0.25;
    stationGroup.add(pin);

    stations.push({ material: stationMaterial, ring });
  });

  const branchStation = createAssembly(root, assemblies, branchPoints[2].toArray(), 1.15, 0.9);
  const branchCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), materials.blue);
  branchStation.add(branchCore);
  addTargetCloud(targets, branchPoints[2].toArray(), [0.17, 0.17, 0.17], 8);

  addFlow(root, primaryPath, new THREE.MeshStandardMaterial({
    color: COLORS.ice,
    emissive: COLORS.cyan,
    emissiveIntensity: 1.8,
  }), flows);

  return { assemblies, trails, targets, flows, stations };
}

function createApiJourney(root, materials) {
  const assemblies = [];
  const trails = [];
  const targets = [];
  const flows = [];
  const layerPositions = [
    [-2.75, 0.05, 0],
    [-1.25, 0.05, -0.25],
    [0.35, 0.05, 0.18],
    [2.15, 0.05, -0.18],
  ];

  const client = createAssembly(root, assemblies, layerPositions[0], 0.25, 1.8);
  addBox(client, targets, layerPositions[0], [0.9, 0.95, 0.48], [0, 0, 0], materials.glass);
  addBox(client, targets, layerPositions[0], [0.58, 0.045, 0.06], [0, 0.2, 0.27], materials.ice);
  addBox(client, targets, layerPositions[0], [0.35, 0.045, 0.06], [0, -0.08, 0.27], materials.blue);

  const routing = createAssembly(root, assemblies, layerPositions[1], 0.58, 1.6);
  [-0.33, 0, 0.33].forEach((y, index) => {
    addBox(routing, targets, layerPositions[1], [0.62, 0.12, 0.48], [0, y, 0], index === 1 ? materials.blue : materials.steel);
  });
  const routingRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.018, 8, 48),
    materials.ice,
  );
  routingRing.rotation.y = Math.PI * 0.5;
  routing.add(routingRing);
  addTargetCloud(targets, layerPositions[1], [0.45, 0.45, 0.2], 12);

  const logic = createAssembly(root, assemblies, layerPositions[2], 0.88, 1.4);
  const logicCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.48, 1), materials.steel);
  logic.add(logicCore);
  const logicOrbit = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.022, 8, 52),
    materials.blue,
  );
  logicOrbit.rotation.set(0.72, 0.28, 0.3);
  logic.add(logicOrbit);
  addTargetCloud(targets, layerPositions[2], [0.55, 0.55, 0.55], 14);

  const database = createAssembly(root, assemblies, layerPositions[3], 1.16, 1.2);
  [-0.42, 0, 0.42].forEach((y) => {
    const cylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.16, 32, 1, false),
      materials.deep,
    );
    cylinder.position.y = y;
    database.add(cylinder);
    addTargetCloud(targets, [layerPositions[3][0], layerPositions[3][1] + y, layerPositions[3][2]], [0.42, 0.08, 0.42], 8);
  });
  const databaseTop = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.018, 8, 40),
    materials.ice,
  );
  databaseTop.position.y = 0.5;
  database.add(databaseTop);

  const requestCurve = new THREE.CatmullRomCurve3(layerPositions.map((point) => new THREE.Vector3(
    point[0],
    point[1] + 0.78,
    point[2] + 0.45,
  )));
  addTube(root, requestCurve, COLORS.cyan, 0.016, trails, targets, 0.56);

  const requestMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.ice,
    emissive: COLORS.cyan,
    emissiveIntensity: 1.8,
  });
  addFlow(root, requestCurve, requestMaterial, flows);
  const responseMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.red,
    emissive: COLORS.red,
    emissiveIntensity: 1.4,
  });
  addFlow(root, requestCurve, responseMaterial, flows, true);

  return { assemblies, trails, targets, flows, stations: [] };
}

const COMPOSITIONS = {
  ipanel: createCommerce,
  infinity: createEventArchitecture,
  metrosync: createTransitNetwork,
  api: createApiJourney,
};

function createParticles(targets, count) {
  const seed = { value: 9187 };
  const random = () => {
    seed.value = (seed.value * 16807) % 2147483647;
    return (seed.value - 1) / 2147483646;
  };
  const starts = new Float32Array(count * 3);
  const destinations = new Float32Array(count * 3);

  for (let index = 0; index < count; index += 1) {
    const target = targets[index % targets.length] || [0, 0, 0];
    starts[index * 3] = (random() - 0.5) * 9;
    starts[index * 3 + 1] = (random() - 0.5) * 6;
    starts[index * 3 + 2] = (random() - 0.5) * 5;
    destinations[index * 3] = target[0] + (random() - 0.5) * 0.16;
    destinations[index * 3 + 1] = target[1] + (random() - 0.5) * 0.16;
    destinations[index * 3 + 2] = target[2] + (random() - 0.5) * 0.16;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(starts), 3));
  const material = new THREE.PointsMaterial({
    color: COLORS.ice,
    size: count < 200 ? 0.045 : 0.032,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    toneMapped: false,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return { points, starts, destinations };
}

function setParticleAssembly(particles, progress) {
  const attribute = particles.points.geometry.attributes.position;
  const values = attribute.array;
  for (let index = 0; index < values.length; index += 1) {
    values[index] = particles.starts[index]
      + (particles.destinations[index] - particles.starts[index]) * progress;
  }
  attribute.needsUpdate = true;
}

function setFlowPosition(flow, progress) {
  const pathProgress = flow.reverse ? 1 - progress : progress;
  flow.mesh.position.copy(flow.curve.getPointAt(pathProgress));
}

function disposeScene(scene, renderer) {
  const geometries = new Set();
  const materials = new Set();
  scene.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    if (Array.isArray(object.material)) object.material.forEach((material) => materials.add(material));
    else if (object.material) materials.add(object.material);
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  renderer.dispose();
}

export function createDigitalMatterScene(canvas, composition, options = {}) {
  const mobile = Boolean(options.mobile);
  let reducedMotion = Boolean(options.reducedMotion);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: !mobile,
    powerPreference: 'low-power',
    depth: true,
    stencil: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.setClearColor(0x070d12, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070d12);
  scene.fog = new THREE.Fog(0x070d12, 9.5, 19);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0.2, 10.8);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xbdeeff, 0x10191d, 1.35));
  scene.add(new THREE.AmbientLight(0x8bbdca, 0.4));
  const key = new THREE.PointLight(0x54d7fb, 58, 18, 2);
  key.position.set(-3.2, 3.1, 4.4);
  scene.add(key);
  const rim = new THREE.PointLight(0x2287a9, 46, 16, 2);
  rim.position.set(3.5, 1.1, -2.8);
  scene.add(rim);
  const accent = new THREE.PointLight(0xb94836, 5, 9, 2);
  accent.position.set(2.8, -1.1, 3.1);
  scene.add(accent);

  const root = new THREE.Group();
  scene.add(root);
  const materials = createMaterials();
  const builder = COMPOSITIONS[composition];
  if (!builder) {
    renderer.dispose();
    throw new Error(`Unknown Digital Matter composition: ${composition}`);
  }
  const structure = builder(root, materials);
  const particleCloud = createParticles(structure.targets, mobile ? 150 : 360);
  root.add(particleCloud.points);

  let disposed = false;
  let active = false;
  let frameId = 0;
  let previousFrame = 0;
  let introTimeline;
  let flowTimeline;
  let assemblyProgress = { value: 0 };
  let contextLost = false;

  const render = () => {
    if (!disposed && !contextLost) renderer.render(scene, camera);
  };

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  };

  const renderLoop = (time) => {
    frameId = 0;
    if (disposed || !active || reducedMotion || document.hidden) return;
    if (time - previousFrame >= 1000 / 30) {
      renderer.render(scene, camera);
      previousFrame = time;
    }
    frameId = window.requestAnimationFrame(renderLoop);
  };

  const startLoop = () => {
    if (!frameId && active && !reducedMotion && !document.hidden) {
      frameId = window.requestAnimationFrame(renderLoop);
    }
  };

  const stopLoop = () => {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
  };

  const setStructureFinal = () => {
    structure.assemblies.forEach(({ group, destination }) => {
      group.position.copy(destination);
      group.scale.setScalar(1);
    });
    structure.trails.forEach(({ material, opacity }) => {
      material.opacity = opacity;
    });
    structure.stations.forEach(({ material, ring }) => {
      material.emissiveIntensity = 1.35;
      ring.scale.setScalar(1.18);
    });
    structure.flows.forEach((flow) => {
      flow.opacity.value = 0;
      flow.mesh.visible = true;
      flow.materials?.forEach((material) => { material.opacity = 0; });
      if (!flow.materials) flow.mesh.material.opacity = 0;
    });
    assemblyProgress.value = 1;
    setParticleAssembly(particleCloud, 1);
  };

  const resetStructure = () => {
    structure.assemblies.forEach(({ group, startPosition }) => {
      group.position.copy(startPosition);
      group.scale.setScalar(0.001);
    });
    structure.trails.forEach(({ material }) => { material.opacity = 0; });
    structure.stations.forEach(({ material, ring }) => {
      material.emissiveIntensity = 0.08;
      ring.scale.setScalar(0.65);
    });
    structure.flows.forEach((flow) => {
      flow.progress.value = 0;
      flow.opacity.value = 0;
      flow.mesh.visible = true;
      flow.materials?.forEach((material) => { material.opacity = 0; });
      if (!flow.materials) flow.mesh.material.opacity = 0;
      setFlowPosition(flow, 0);
    });
    assemblyProgress.value = 0;
    setParticleAssembly(particleCloud, 0);
  };

  const buildTimelines = () => {
    assemblyProgress = { value: 0 };
    introTimeline = gsap.timeline({ paused: true });
    introTimeline.to(assemblyProgress, {
      value: 1,
      duration: 1.65,
      ease: 'power3.out',
      onUpdate: () => setParticleAssembly(particleCloud, assemblyProgress.value),
    }, 0);

    structure.assemblies.forEach(({ group, destination, delay }) => {
      introTimeline.to(group.position, {
        x: destination.x,
        y: destination.y,
        z: destination.z,
        duration: 1.12,
        ease: 'power3.out',
      }, delay);
      introTimeline.to(group.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.92,
        ease: 'back.out(1.45)',
      }, delay);
    });

    structure.trails.forEach(({ material, opacity }, index) => {
      introTimeline.to(material, {
        opacity,
        duration: 0.72,
        ease: 'power2.out',
      }, 0.62 + index * 0.12);
    });
    structure.stations.forEach(({ material, ring }, index) => {
      const start = 1.1 + index * 0.24;
      introTimeline.to(material, {
        emissiveIntensity: 1.35,
        duration: 0.36,
        ease: 'power2.out',
      }, start);
      introTimeline.to(ring.scale, {
        x: 1.18,
        y: 1.18,
        z: 1.18,
        duration: 0.42,
        ease: 'power2.out',
      }, start);
    });

    introTimeline.fromTo(camera.position,
      { z: 11.6, y: 0.38 },
      { z: 10.55, y: 0.2, duration: 2.05, ease: 'power3.out' },
      0
    );

    flowTimeline = gsap.timeline({
      paused: true,
      repeat: -1,
      repeatDelay: 1.35,
    });
    structure.flows.forEach((flow) => {
      const position = flow.reverse ? 1 : 0;
      flow.mesh.position.copy(flow.curve.getPointAt(position));
      flowTimeline.to(flow.opacity, {
        value: 1,
        duration: 0.2,
        onUpdate: () => {
          const opacity = flow.opacity.value;
          flow.materials?.forEach((material) => { material.opacity = opacity; });
          if (!flow.materials) flow.mesh.material.opacity = opacity;
        },
      });
      flowTimeline.to(flow.progress, {
        value: 1,
        duration: composition === 'api' ? 2.35 : 3.1,
        ease: 'none',
        onUpdate: () => setFlowPosition(flow, flow.progress.value),
      });
      flowTimeline.to(flow.opacity, {
        value: 0,
        duration: 0.22,
        onUpdate: () => {
          const opacity = flow.opacity.value;
          flow.materials?.forEach((material) => { material.opacity = opacity; });
          if (!flow.materials) flow.mesh.material.opacity = opacity;
        },
      });
      flowTimeline.set(flow.progress, { value: 0 });
      flowTimeline.set(flow.mesh.position, {
        ...flow.curve.getPointAt(flow.reverse ? 1 : 0),
      });
    });
    introTimeline.call(() => flowTimeline.play(), [], '+=0.16');
  };

  const onContextLost = (event) => {
    event.preventDefault();
    contextLost = true;
    stopLoop();
    options.onContextLost?.();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  const observer = typeof ResizeObserver === 'undefined'
    ? null
    : new ResizeObserver(resize);
  observer?.observe(canvas);
  if (!observer) window.addEventListener('resize', resize);
  resize();

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const handleMotionPreference = (event) => {
    const nextReduced = event.matches;
    if (nextReduced === reducedMotion) return;
    reducedMotion = nextReduced;
    introTimeline?.kill();
    flowTimeline?.kill();
    if (reducedMotion) {
      setStructureFinal();
      stopLoop();
      render();
    } else {
      resetStructure();
      buildTimelines();
      if (active) {
        introTimeline.play(0);
        startLoop();
      }
    }
  };
  reducedQuery.addEventListener?.('change', handleMotionPreference);

  const handleVisibility = () => {
    if (document.hidden) {
      introTimeline?.pause();
      flowTimeline?.pause();
      stopLoop();
    } else if (active) {
      if (reducedMotion) {
        render();
      } else {
        if (introTimeline?.progress() === 1) flowTimeline?.play();
        else introTimeline?.play();
        startLoop();
      }
    }
  };
  document.addEventListener('visibilitychange', handleVisibility);

  const supportsPointer = !mobile && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const quickCameraX = supportsPointer
    ? gsap.quickTo(camera.position, 'x', { duration: 0.8, ease: 'power3.out' })
    : null;
  const quickCameraY = supportsPointer
    ? gsap.quickTo(camera.position, 'y', { duration: 0.8, ease: 'power3.out' })
    : null;
  const pointerMove = (event) => {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    quickCameraX(x * 0.42);
    quickCameraY(0.2 - y * 0.28);
  };
  const pointerLeave = () => {
    quickCameraX(0);
    quickCameraY(0.2);
  };
  if (supportsPointer && !reducedMotion) {
    canvas.addEventListener('pointermove', pointerMove);
    canvas.addEventListener('pointerleave', pointerLeave);
  }

  if (reducedMotion) {
    setStructureFinal();
    render();
  } else {
    resetStructure();
    buildTimelines();
  }

  return {
    resume() {
      if (disposed || contextLost) return;
      active = true;
      if (reducedMotion) {
        render();
        return;
      }
      if (introTimeline.progress() === 1) flowTimeline.play();
      else introTimeline.play();
      startLoop();
    },
    pause() {
      active = false;
      introTimeline?.pause();
      flowTimeline?.pause();
      stopLoop();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      active = false;
      stopLoop();
      introTimeline?.kill();
      flowTimeline?.kill();
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', resize);
      reducedQuery.removeEventListener?.('change', handleMotionPreference);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (supportsPointer) {
        canvas.removeEventListener('pointermove', pointerMove);
        canvas.removeEventListener('pointerleave', pointerLeave);
      }
      disposeScene(scene, renderer);
    },
  };
}
