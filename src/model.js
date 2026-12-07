import * as THREE from 'three';

/** An original courtyard-house maquette, modelled in code. No generated or paid assets. */
export function initArchitecture() {
  const canvas = document.querySelector('#architecture');
  const container = document.querySelector('#model-wrap');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-12, 12, 9, -9, 0.1, 150);
  camera.position.set(19, 14, 23);
  camera.lookAt(0, 1.3, 0);
  scene.add(new THREE.HemisphereLight(0xf2f5ee, 0x8f8b75, 2.6));
  const sun = new THREE.DirectionalLight(0xfff2da, 4.2);
  sun.position.set(-8, 18, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 55 });
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0002;
  sun.shadow.radius = 4;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xdce8ec, 1.2); fill.position.set(10, 8, -10); scene.add(fill);
  const house = new THREE.Group(); scene.add(house);
  const naturalMaterials = [];
  const mat = (color, extra = {}) => {
    const material = new THREE.MeshStandardMaterial({ color, roughness: .82, ...extra });
    naturalMaterials.push({ material, color: material.color.clone(), metalness: material.metalness, roughness: material.roughness, opacity: material.opacity, emissiveIntensity: material.emissiveIntensity });
    return material;
  };
  const stone = mat(0xd3c7b1);
  const plaster = mat(0xe9e1cf);
  const concrete = mat(0xc8bfae);
  const paving = mat(0xe6dfd0);
  const wood = mat(0x9f7951);
  const frame = mat(0x233a3e, { roughness: .4, metalness: .35 });
  const glass = mat(0x78918f, { metalness: .48, roughness: .12, transparent: true, opacity: .72 });
  const warmInterior = mat(0xba9670, { emissive: 0x91623b, emissiveIntensity: .12 });
  const pool = mat(0x527b79, { metalness: .45, roughness: .15 });
  const soil = mat(0x786e56);
  const bark = mat(0x74634a);
  const leaf1 = mat(0x737b4c), leaf2 = mat(0x90916b), leaf3 = mat(0x5e6e49);
  const furniture = mat(0xe3d7bb);
  function box(w, h, d, x, y, z, material, parent = house) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  // A floating site plinth and softly shaded ground keep the model readable as a maquette.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .11 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.25; ground.receiveShadow = true; scene.add(ground);
  box(17, .45, 12.4, 0, 0, 0, concrete);
  box(16.8, .08, 12.2, 0, .27, 0, paving);
  box(12, .15, 8, -.6, .4, -.8, stone);
  // Rear upper volume, open ground-floor pavilion and shaded front terrace.
  box(10.4, .32, 5.8, -1.4, 3.65, -2.1, plaster);
  box(.32, 3.1, 5.6, -6.45, 2, -2.1, stone);
  box(10.4, 3.05, .28, -1.4, 2, -4.8, stone);
  box(6.4, .25, 4.3, -2.5, 6.65, -2.7, plaster);
  box(.26, 2.8, 4.2, -5.6, 5.13, -2.7, plaster);
  box(6.4, 2.8, .26, -2.5, 5.13, -4.7, stone);
  box(2.5, 2.8, 4.2, 1.8, 5.13, -2.7, stone);
  box(8.4, .32, 4.1, 2.6, 3.55, 1.85, plaster);
  box(.35, 3.0, 4.1, 6.6, 1.97, 1.85, plaster);
  box(.23, 3, .23, -1.45, 1.97, 3.73, plaster);
  // Continuous glazing is recessed from the stone portal.
  box(8.2, 2.78, .07, -1.9, 1.98, -.1, glass);
  box(6.2, 2.68, .07, 2.75, 1.95, 2.65, glass);
  box(.07, 2.68, 2.7, 5.8, 1.95, 1.32, glass);
  box(4.5, 2.6, .07, -3.25, 5.12, -.75, glass);
  for (const x of [-5.9, -3.8, -1.7, .4, 2.2]) box(.055, 2.9, .11, x, 2, -.03, frame);
  for (const x of [-.25, 1.8, 3.85, 5.82]) box(.045, 2.75, .1, x, 1.98, 2.7, frame);
  for (const x of [-5.38, -3.2, -1.1]) box(.05, 2.7, .1, x, 5.14, -.7, frame);
  // Vertical timber screen catches the sun and casts a precise rhythmic shadow.
  for (let i = 0; i < 19; i++) box(.065, 2.92, .22, -1.1 + i * .16, 5.14, -.44, wood);
  box(4.8, 2.7, .12, -3.8, 1.9, -4.4, warmInterior);
  for (let i = 0; i < 36; i++) box(.035, 2.7, .055, -6.05 + i * .13, 1.9, -4.28, wood);
  box(5.6, 2.65, .16, 2.4, 1.9, -.34, warmInterior);
  // Furniture behind the glass adds scale without distracting from the architecture.
  box(2.5, .45, .9, -3, .8, -1.7, furniture);
  box(2.5, .5, .2, -3, 1.1, -2.1, furniture);
  box(1.4, .12, .7, -2.9, .77, -.75, wood);
  box(2, .12, .95, 2, 1.3, 1, wood);
  for (const x of [1.2, 2.8]) for (const z of [.65, 1.35]) box(.05, .8, .05, x, .85, z, frame);
  for (const x of [.6, 3.4]) box(.6, .45, .6, x, .75, 1, furniture);
  // Entry steps, paving joints and a narrow reflecting pool.
  for (let i = 0; i < 4; i++) box(8.2 + i * .42, .12, .52, 1.5, .65 - i * .11, 3.7 + i * .5, paving);
  box(5.0, .12, 8.7, -5.55, .36, 1.2, stone);
  box(4.4, .035, 7.9, -5.55, .44, 1.2, pool);
  for (let i = 0; i < 13; i++) {
    const ripple = box(3.6, .005, .012, -5.55, .465, -2.3 + i * .59, paving); ripple.material = new THREE.MeshStandardMaterial({ color: 0xc2d1bf, transparent: true, opacity: .23 });
  }
  for (let i = 0; i < 10; i++) box(.018, .006, 3, -1.5 + i * .83, .49, 1.55, concrete);
  // Deterministic planting: slender olive trunks and clusters of small leaf volumes.
  let seed = 23;
  function random() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  const leafGeometry = new THREE.IcosahedronGeometry(1, 1);
  function tree(x, z, scale = 1) {
    const group = new THREE.Group(); group.position.set(x, .38, z); group.scale.setScalar(scale); house.add(group);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.045, .09, 2.6, 7), bark); trunk.position.y = 1.3; trunk.castShadow = true; group.add(trunk);
    for (let j = 0; j < 7; j++) {
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(.017, .035, 1.1, 5), bark);
      branch.position.set((random() - .5) * .8, 2 + random() * .7, (random() - .5) * .8);
      branch.rotation.set((random() - .5) * 1.5, 0, (random() - .5) * 1.5); group.add(branch);
    }
    for (let j = 0; j < 65; j++) {
      const angle = random() * Math.PI * 2; const radius = Math.sqrt(random()) * 1.25;
      const leaf = new THREE.Mesh(leafGeometry, [leaf1, leaf2, leaf3][j % 3]);
      leaf.position.set(Math.cos(angle) * radius, 2.5 + random() * 1.25, Math.sin(angle) * radius);
      leaf.scale.set(.23 + random() * .3, .16 + random() * .24, .22 + random() * .3); leaf.castShadow = true; leaf.receiveShadow = true; group.add(leaf);
    }
  }
  box(2.6, .13, 2.7, 5, .45, -3.4, soil); tree(5, -3.4, 1.18);
  box(2.1, .14, 2, 4.9, .4, 4.4, soil); tree(4.9, 4.4, .72);
  tree(-7.3, -4.1, .82);
  for (let j = 0; j < 38; j++) {
    const x = j < 22 ? -7.3 + random() * 14.5 : 7.45;
    const z = j < 22 ? -5.45 : -5 + random() * 10;
    const shrub = new THREE.Mesh(leafGeometry, j % 2 ? leaf1 : leaf3); shrub.scale.set(.23 + random() * .2, .2 + random() * .35, .25 + random() * .2); shrub.position.set(x, .5, z); shrub.castShadow = true; house.add(shrub);
  }
  // A light architectural edge pass, rather than triangle wireframes.
  // Edge geometry is generated once and stays attached during model rotation.
  const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x243c47, transparent: true, opacity: .13 });
  const architecturalMeshes = [];
  house.traverse(object => {
    if (object.isMesh && object.geometry.type === 'BoxGeometry') architecturalMeshes.push(object);
  });
  for (const mesh of architecturalMeshes) {
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 30), edgeMaterial);
    mesh.add(outline);
  }
  // Unnumbered extension lines describe the plinth without inventing dimensions.
  const guidePoints = [
    [-8.5, .05, 7.0], [8.5, .05, 7.0],
    [-8.5, .05, 6.5], [-8.5, .05, 7.5],
    [8.5, .05, 6.5], [8.5, .05, 7.5],
    [9.2, .05, -6.2], [9.2, .05, 6.2],
    [8.7, .05, -6.2], [9.7, .05, -6.2],
    [8.7, .05, 6.2], [9.7, .05, 6.2]
  ].map(point => new THREE.Vector3(...point));
  house.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(guidePoints), new THREE.LineBasicMaterial({ color: 0x66766e, transparent: true, opacity: .32 })));
  house.rotation.y = reduce.matches ? -.14 : -.32;
  let targetRotation = -.14;
  let active = true, dirty = true, frameId = 0, lastFrame = 0;
  let viewportWidth = 0, viewportHeight = 0;
  function resize() {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height || (width === viewportWidth && height === viewportHeight)) return;
    viewportWidth = width;
    viewportHeight = height;
    renderer.setSize(width, height, false);
    const span = width < 600 ? 8.8 : 8.1;
    const aspect = width / height;
    camera.left = -span * aspect; camera.right = span * aspect; camera.top = span; camera.bottom = -span;
    camera.updateProjectionMatrix();
    if (active && !renderer.getContext().isContextLost()) renderer.render(scene, camera);
    else dirty = true;
  }
  function render(time) {
    frameId = 0;
    if (!active || document.hidden) return;
    const diff = targetRotation - house.rotation.y;
    if (reduce.matches) house.rotation.y = targetRotation;
    else if (Math.abs(diff) > .0005) { house.rotation.y += diff * .12; dirty = true; }
    updateMaterials(time);
    if (dirty && time - lastFrame > 20) { renderer.render(scene, camera); lastFrame = time; dirty = false; }
    if (Math.abs(targetRotation - house.rotation.y) > .0005 || dirty) requestRender();
  }
  function requestRender() { if (!frameId) frameId = requestAnimationFrame(render); }
  function rotate(amount) { stopTour(); targetRotation += amount; dirty = true; requestRender(); }
  document.querySelector('#rotate-left').addEventListener('click', () => rotate(-.28));
  document.querySelector('#rotate-right').addEventListener('click', () => rotate(.28));
  canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); rotate(e.key === 'ArrowLeft' ? -.2 : .2); } });
  let down = null;
  canvas.addEventListener('pointerdown', e => { if (e.button !== 0) return; stopTour(); down = { x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (e.pointerType === 'touch' && Math.abs(e.clientY - down.y) > Math.abs(dx)) { down = null; return; }
    rotate(dx * .008); down = { x: e.clientX, y: e.clientY };
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, () => { down = null; });
  const modeButtons = document.querySelectorAll('[data-material]');
  const clayColor = new THREE.Color(0xd5ccba);
  const drawingColor = new THREE.Color(0xeeeade);
  let materialTransition;
  function updateMaterials(time) {
    if (!materialTransition) return;
    const { start, edges, nextEdges, surfaces } = materialTransition;
    const progress = reduce.matches ? 1 : Math.min(1, Math.max(0, (time - start) / 360));
    const eased = 1 - (1 - progress) ** 3;
    edgeMaterial.opacity = THREE.MathUtils.lerp(edges, nextEdges, eased);
    for (const { material, from, to } of surfaces) {
      material.color.lerpColors(from.color, to.color, eased);
      material.opacity = THREE.MathUtils.lerp(from.opacity, to.opacity, eased);
      material.emissiveIntensity = THREE.MathUtils.lerp(from.emissiveIntensity, to.emissiveIntensity, eased);
      material.roughness = THREE.MathUtils.lerp(from.roughness, to.roughness, eased);
      material.metalness = THREE.MathUtils.lerp(from.metalness, to.metalness, eased);
    }
    if (progress === 1) materialTransition = undefined;
    dirty = true;
  }
  function showMode(mode) {
    modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.material === mode)));
    const clay = mode === 'clay';
    const drawing = mode === 'drawing';
    container.classList.toggle('drawing-view', drawing);
    canvas.dataset.presentation = mode;
    materialTransition = {
      start: performance.now(),
      edges: edgeMaterial.opacity,
      nextEdges: drawing ? .62 : .13,
      surfaces: naturalMaterials.map(({ material, color, metalness, roughness, opacity, emissiveIntensity }) => ({
        material,
        from: {
          color: material.color.clone(),
          opacity: material.opacity,
          emissiveIntensity: material.emissiveIntensity,
          roughness: material.roughness,
          metalness: material.metalness
        },
        to: {
          color: drawing ? drawingColor : clay ? clayColor : color,
          opacity: drawing && material === glass ? .16 : opacity,
          emissiveIntensity: drawing ? 0 : emissiveIntensity,
          roughness: clay || drawing ? .95 : roughness,
          metalness: clay || drawing ? 0 : metalness
        }
      }))
    };
    dirty = true; requestRender();
  }
  modeButtons.forEach(button => button.addEventListener('click', () => {
    stopTour();
    showMode(button.dataset.material);
  }));

  const tour = container.querySelector('.model-tour');
  const tourText = tour.querySelector('span');
  const tourIcon = tour.querySelector('use');
  const tourStops = [['drawing', .32], ['clay', -.62], ['natural', -.14]];
  let tourTimer;
  function stopTour() {
    if (tourTimer === undefined) return;
    clearTimeout(tourTimer);
    tourTimer = undefined;
    targetRotation = house.rotation.y;
    tourText.textContent = 'Play model tour';
    tourIcon.setAttribute('href', '#tour-play');
  }
  function playStop(index) {
    if (index === tourStops.length) {
      stopTour();
      return;
    }
    const [mode, angle] = tourStops[index];
    targetRotation = house.rotation.y + Math.atan2(Math.sin(angle - house.rotation.y), Math.cos(angle - house.rotation.y));
    showMode(mode);
    tourTimer = setTimeout(() => playStop(index + 1), 2400);
  }
  tour.addEventListener('click', () => {
    if (tourTimer !== undefined) {
      stopTour();
      return;
    }
    if (reduce.matches || !active) return;
    tourText.textContent = 'Stop model tour';
    tourIcon.setAttribute('href', '#tour-stop');
    playStop(0);
  });
  new ResizeObserver(resize).observe(container);
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (active) { dirty = true; requestRender(); }
    else stopTour();
  }, { rootMargin: '100px' }).observe(container);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTour();
    else { dirty = true; requestRender(); }
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) stopTour();
    tour.hidden = reduce.matches || tour.disabled;
    dirty = true;
    requestRender();
  });
  function setModelAvailable(available) {
    container.classList.toggle('ready', available);
    canvas.tabIndex = available ? 0 : -1;
    canvas.setAttribute('aria-hidden', String(!available));
    document.querySelectorAll('.scene-controls button').forEach(button => { button.disabled = !available; });
    tour.disabled = !available;
    tour.hidden = !available || reduce.matches;
    if (!available) stopTour();
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); setModelAvailable(false); });
  canvas.addEventListener('webglcontextrestored', () => { dirty = true; requestRender(); setModelAvailable(true); });
  resize();
  requestRender();
  setModelAvailable(true);
  canvas.dataset.ready = 'true';
}
