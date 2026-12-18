import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { MotionValue } from 'framer-motion';

export function buildAssembly(host: HTMLElement, progress: MotionValue<number>) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.transmissionResolutionScale = .5;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  scene.background = new T.Color('#101114');
  const env = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const reflection = env.fromScene(room, .035);
  scene.environment = reflection.texture;
  room.dispose();
  env.dispose();

  const camera = new T.OrthographicCamera(-4, 4, 4, -4, .1, 50);
  camera.position.set(0, 0, 12);
  const model = new T.Group();
  scene.add(model);
  const layers = Array.from({ length: 4 }, () => new T.Group());
  model.add(...layers);
  const metal = new T.MeshStandardMaterial({ color: '#c6c8cc', roughness: .24, metalness: .93 });
  const graphite = new T.MeshStandardMaterial({ color: '#282b30', roughness: .33, metalness: .65 });
  const cobalt = new T.MeshStandardMaterial({ color: '#2457d6', roughness: .32 });
  const porcelain = new T.MeshStandardMaterial({ color: '#f5f5f2', roughness: .34 });
  const glass = new T.MeshPhysicalMaterial({ color: 'white', transmission: 1, thickness: .42, roughness: .08, ior: 1.45, clearcoat: 1 });
  function plate(parent: T.Group, width: number, height: number, depth: number, material: T.Material, x = 0, y = 0, z = 0, radius = .1) {
    const mesh = new T.Mesh(new RoundedBoxGeometry(width, height, depth, 3, radius), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  plate(layers[0], 4, 2.8, .28, metal);
  plate(layers[1], 3.78, 2.58, .14, graphite);
  for (let i = 0; i < 8; i++) {
    plate(layers[1], .14, 1.72, .08, metal, -1.5 + i * .18, 0, .09);
  }
  plate(layers[1], .96, .96, .15, cobalt, .9, 0, .13);
  plate(layers[2], 3.88, 2.67, .13, cobalt);
  // Raised signal bars give the curved glass a distinct moving pattern to refract.
  const signal = new T.InstancedMesh(new T.BoxGeometry(.052, 1, .04), porcelain, 35);
  layers[2].add(signal);
  const bar = new T.Object3D();
  for (let i = 0; i < signal.count; i++) {
    bar.scale.y = .13 + 1.55 * Math.abs(Math.sin(i * .19) * Math.cos(i * .11));
    bar.position.set((i - 17) * .094, 0, .09);
    bar.updateMatrix();
    signal.setMatrixAt(i, bar.matrix);
  }
  plate(layers[3], 4, 2.8, .37, glass, 0, 0, 0, .18);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const transparency = matchMedia('(prefers-reduced-transparency: reduce)');
  let visible = false;
  let frame = 0;
  let previousFrame = 0;
  let slowFrames = 0;
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || renderer.getContext().isContextLost()) return;
    const interval = now - previousFrame;
    previousFrame = now;
    slowFrames = interval > 27 && interval < 180 ? slowFrames + 1 : 0;
    if (slowFrames >= 5 && renderer.getPixelRatio() > .55) {
      renderer.setPixelRatio(Math.max(.55, renderer.getPixelRatio() * .75));
      slowFrames = 0;
    }
    const p = motion.matches ? .5 : progress.get();
    const open = Math.sin(Math.PI * p);
    model.rotation.set(-.48 - open * .35, -.42 + p * .94, -.16 + p * .2);
    layers.forEach((layer, i) => { layer.position.z = (i - 1.5) * (.24 + open * .97); });
    signal.rotation.z = .17 * Math.sin(2 * Math.PI * p);
    layers[3].visible = !transparency.matches;
    renderer.render(scene, camera);
    renderer.domElement.style.visibility = 'visible';
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  function resize() {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    const halfHeight = Math.max(2.65, 2.7 * h / w);
    Object.assign(camera, { top: halfHeight, bottom: -halfHeight, left: -halfHeight*w/h, right: halfHeight*w/h });
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    schedule();
  }
  const canvas = renderer.domElement;
  canvas.style.visibility = 'hidden';
  host.append(canvas);
  const lost = () => { canvas.style.visibility = 'hidden'; };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', schedule);
  const size = new ResizeObserver(resize);
  size.observe(host);
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); });
  observer.observe(host);
  const unsubscribe = progress.on('change', schedule);
  for (const pref of [motion, transparency]) pref.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  return () => {
    unsubscribe(); observer.disconnect(); size.disconnect(); cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange', schedule);
    for (const pref of [motion, transparency]) pref.removeEventListener('change', schedule);
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', schedule);
    model.traverse(object => { if (object instanceof T.Mesh) object.geometry.dispose(); });
    for (const material of [metal, graphite, cobalt, porcelain, glass]) material.dispose();
    signal.dispose(); reflection.dispose(); renderer.dispose(); canvas.remove();
  };
}
