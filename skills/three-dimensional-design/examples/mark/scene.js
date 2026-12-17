import { Vector } from 'mathutils';

const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.device = 'CPU';
scene.cycles.samples = 16;
scene.cycles.use_denoising = true;
scene.view_settings.view_transform = 'AgX';
scene.view_settings.look = 'AgX - Medium High Contrast';
scene.world = D.worlds.new('Plum');
scene.world.use_nodes = true;
scene.world.node_tree.nodes.get('Background').inputs.get('Color').default_value = [0.021, 0.006, 0.038, 1];

function place(data, location) {
  const object = D.objects.new(data.name, data);
  scene.collection.objects.link(object);
  object.location = location;
  return object;
}

const halfWidth = params.study ? 0.76 : 0.52;
const halfDepth = 0.135;
const bevel = 0.095;
const profile = [];
for (let corner = 0; corner < 4; corner++) {
  const u = (corner === 0 || corner === 3 ? 1 : -1) * (halfWidth - bevel);
  const v = (corner < 2 ? 1 : -1) * (halfDepth - bevel);
  for (let step = 0; step <= 8; step++) {
    const a = (corner + step / 8) * Math.PI / 2;
    profile.push([u + bevel * Math.cos(a), v + bevel * Math.sin(a)]);
  }
}

const vertices = [];
const faces = [];
const sections = 360;
const n = profile.length;
for (let i = 0; i < sections; i++) {
  const t = i * 2 * Math.PI / sections;
  const x = 1.15 * Math.sin(t) - 2 * Math.sin(2 * t);
  const y = 1.15 * Math.cos(t) + 2 * Math.cos(2 * t);
  const z = 1.2 * Math.sin(3 * t);
  const dx = 1.15 * Math.cos(t) - 4 * Math.cos(2 * t);
  const dy = -1.15 * Math.sin(t) - 4 * Math.sin(2 * t);
  const length = Math.hypot(dx, dy);
  for (const [u, v] of profile) {
    vertices.push([x - u * dy / length, y + u * dx / length, z + v]);
  }
  const row = i * n;
  const next = ((i + 1) % sections) * n;
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n;
    faces.push([row + j, row + k, next + k, next + j]);
  }
}
const knot = D.meshes.new('Three returns');
knot.from_pydata(vertices, [], faces);
knot.update();
for (const face of knot.polygons) face.use_smooth = true;
place(knot, [0, 0, 0]);

const enamel = D.materials.new('Persimmon lacquer');
enamel.use_nodes = true;
const paint = enamel.node_tree.nodes.get('Principled BSDF').inputs;
paint.get('Base Color').default_value = [0.95, 0.067, 0.009, 1];
paint.get('Metallic').default_value = 0.46;
paint.get('Roughness').default_value = 0.27;
paint.get('Coat Weight').default_value = 0.3;
paint.get('Coat Roughness').default_value = 0.2;
knot.materials.append(enamel);

function softbox(name, location, size, height, color, energy) {
  const light = D.lights.new(name, 'AREA');
  light.shape = 'RECTANGLE';
  light.size = size;
  light.size_y = height;
  light.color = color;
  light.energy = energy;
  const box = place(light, location);
  box.rotation_euler = Vector([0, 0, 0]).sub(box.location).to_track_quat('-Z', 'Y').to_euler();
}
softbox('Silk', [-4, 5, 6], 5, 4, [1, 0.81, 0.68], 1100);
softbox('Edge', [5, 1, 2], 1, 7, [1, 0.49, 0.23], 780);
softbox('Violet bounce', [-2, -5, 1], 5, 1, [0.44, 0.27, 1], 520);
const camera = D.cameras.new('Seal');
camera.type = 'ORTHO';
camera.ortho_scale = 10.8;
scene.camera = place(camera, [0, 0.37, 12]);
