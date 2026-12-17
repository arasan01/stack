import bpy from 'bpy';
import { Vector } from 'mathutils';

const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.device = 'CPU';
scene.cycles.samples = 64;
scene.unit_settings.system = 'METRIC';
scene.unit_settings.scale_length = 0.025;
scene.cycles.use_denoising = true;
scene.cycles.transmission_bounces = 8;
scene.cycles.max_bounces = 12;
scene.view_settings.look = 'AgX - Medium High Contrast';
scene.world = D.worlds.new('Blue hour');
scene.world.color = [0.08, 0.12, 0.19];
const tau = 2 * Math.PI;
const radial = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];

function finish(name, rgb, roughness, metal = 0, emission = 0) {
  const mat = D.materials.new(name);
  mat.diffuse_color = [...rgb, 1];
  mat.use_nodes = true;
  const inputs = mat.node_tree.nodes.get('Principled BSDF').inputs;
  inputs['Base Color'].default_value = [...rgb, 1];
  inputs['Metallic'].default_value = metal;
  inputs['Roughness'].default_value = roughness;
  inputs['Emission Color'].default_value = [...rgb, 1];
  inputs['Emission Strength'].default_value = emission;
  return mat;
}

const resin = finish('Lagoon | cast lid', [0.94, 1, 1], params.study ? 0.36 : 0.075);
const tree = resin.node_tree;
const skin = tree.nodes.get('Principled BSDF');
skin.inputs['Transmission Weight'].default_value = 1;
skin.inputs['IOR'].default_value = 1.49;
const dye = tree.nodes.new('ShaderNodeVolumeAbsorption');
dye.location = [-180, -620];
dye.inputs['Color'].default_value = [0.03, 0.92, 0.85, 1];
dye.inputs['Density'].default_value = 3.4;
tree.links.new(dye.outputs[0], tree.nodes.get('Material Output').inputs['Volume']);
const rubber = finish('Graphite silicone', [0.008, 0.014, 0.02], 0.54);
const pcb = finish('Petrol solder mask', [0.008, 0.055, 0.064], 0.35, 0.28);
const nickel = finish('Nickel', [0.58, 0.66, 0.69], 0.24, 0.87);
const copper = finish('Enamel copper', [1, 0.228, 0.045], 0.26, 0.72);
const ivory = finish('Porcelain', [0.85, 0.81, 0.7], 0.32);
const led = finish('Ice diode', [0.01, 1, 0.68], 0.23, 0, 3);
const guide = finish('Light guide', [0.005, 0.9, 0.65], 0.23, 0, 1.3);
const ink = finish('Screen print', [0.88, 0.97, 0.93], 0.42);

function link(name, data, location, mat) {
  const obj = D.objects.new(name, data);
  scene.collection.objects.link(obj);
  obj.location = location;
  if (mat) data.materials.append(mat);
  return obj;
}

function spin(name, profile, mat, cap = false, n = 144) {
  const verts = [], faces = [];
  for (const [r, z] of profile) {
    for (let i = 0; i < n; i++) verts.push(radial(r, tau * i / n, z));
  }
  const last = verts.length - n;
  for (let j = 0; j < (cap ? last : verts.length); j += n) {
    const next = (j + n) % verts.length;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      faces.push([j + i, j + k, next + k, next + i]);
    }
  }
  if (cap) {
    faces.push(Array.from({length: n}, (_, i) => n - 1 - i));
    faces.push(Array.from({length: n}, (_, i) => last + i));
  }
  const mesh = D.meshes.new(name);
  mesh.from_pydata(verts, [], faces);
  mesh.shade_smooth();
  return link(name, mesh, [0, 0, 0], mat);
}

function box(name, position, size, mat, angle = 0) {
  bpy.ops.mesh.primitive_cube_add({size: 1, location: position});
  const obj = C.object;
  obj.name = name;
  obj.scale = size;
  obj.rotation_euler.z = angle;
  obj.data.materials.append(mat);
}

function tube(name, path, radius, mat) {
  const curve = D.curves.new(name, 'CURVE');
  curve.dimensions = '3D';
  curve.bevel_depth = radius;
  curve.bevel_resolution = 3;
  curve.use_fill_caps = true;
  const spline = curve.splines.new('POLY');
  spline.points.add(path.length - 1);
  spline.points.foreach_set('co', path.flatMap(p => [...p, 1]));
  return link(name, curve, [0, 0, 0], mat);
}

spin('Non-slip foot', [[1.74, 0], [1.81, 0.035], [1.81, 0.08], [1.69, 0.08]], rubber, true);
spin('Lower tray', [[1.77, 0.08], [1.88, 0.08], [1.95, 0.115], [1.99, 0.17], [2, 0.23], [2, 0.26], [1.95, 0.26]], pcb, true);
spin('Seal', [[1.94, 0.26], [1.975, 0.265], [1.975, 0.279], [1.96, 0.285], [1.75, 0.285], [1.73, 0.29]], rubber, true);
spin('Board', [[1.62, 0.29], [1.66, 0.305], [1.66, 0.395], [1.64, 0.405], [1.6, 0.405]], pcb, true);
spin('Edge light', [[1.66, 0.3], [1.72, 0.3], [1.73, 0.35], [1.71, 0.38], [1.66, 0.38]], guide);
spin('Underside light', [[1.82, 0.045], [1.865, 0.045], [1.88, 0.075], [1.82, 0.08]], led);
spin('Cast shell', [
  [1.59, 0.68], [1.64, 0.68], [1.69, 0.67], [1.735, 0.63], [1.75, 0.57], [1.75, 0.32], [1.77, 0.285],
  [1.96, 0.285], [1.99, 0.3], [2, 0.33], [2, 0.58], [1.994, 0.635], [1.975, 0.69], [1.94, 0.735],
  [1.895, 0.766], [1.84, 0.787], [1.785, 0.79], [1.72, 0.79]
], resin, true);

spin('Ferrite', [[0.594, 0.405], [1.245, 0.405], [1.25, 0.44], [1.235, 0.465], [1.2, 0.465], [0.594, 0.465]], rubber);
const winding = [];
for (let i = 0; i <= 1280; i++) winding.push(radial(0.56 + 0.63 * i / 1280, tau * (i / 128 - 0.25), 0.493));
tube('Ten turn spiral', [[0, -0.56, 0.405], ...winding, [0, -1.29, 0.493], [0, -1.29, 0.405]], 0.027, copper);
spin('Core seat', [[0.46, 0.405], [0.5, 0.415], [0.5, 0.5], [0.48, 0.515], [0.46, 0.515]], nickel, true);
spin('Core', [[0.425, 0.515], [0.445, 0.52], [0.445, 0.545], [0.425, 0.555], [0.4, 0.555]], rubber, true);
tube('Power arc', Array.from({length: 81}, (_, i) => radial(0.192, tau * (0.34 + 0.82 * i / 80), 0.561)), 0.018, led);
tube('Power bar', [[0, 0.03, 0.561], [0, 0.25, 0.561]], 0.018, led);
for (let i = 0; i < 48; i++) {
  const a = tau * (i + 0.5) / 48;
  if (i % 12 === 5 || i % 12 === 6) continue;
  box('Contact', radial(1.43, a, 0.418), [0.23, 0.092, 0.026], nickel, a);
  box('SMD', radial(1.43, a, 0.443), [0.14, 0.096, 0.048], i % 4 === 0 ? ivory : rubber, a);
}
for (let i = 0; i < 4; i++) {
  const a = tau * (i + 0.5) / 4;
  const p = radial(1.43, a, 0);
  spin('Stand-off', [[0.124, 0.405], [0.124, 0.55], [0.105, 0.57], [0.09, 0.57]], nickel, true, 40).location = p;
  spin('Hex recess', [[0.057, 0.57], [0.057, 0.572]], rubber, true, 6).location = p;
}
for (let i = 0; i < 96; i++) {
  const a = tau * i / 96;
  box('Printed index', radial(1.686, a, 0.791), [i % 8 === 0 ? 0.102 : 0.035, 0.012, 0.002], ink, a);
}

const exit = 0.39;
function plug(name, section, mat) {
  const part = spin(name, section, mat, true, 64);
  part.rotation_euler = [0, Math.PI / 2, exit];
  part.location.z = 0.16;
}
plug('Cable socket', [[0.07, 1.94], [0.105, 2], [0.105, 2.14], [0.095, 2.16], [0.08, 2.16]], nickel);
plug('Strain relief', [[0.08, 2.16], [0.09, 2.18], [0.09, 2.45], [0.08, 2.51], [0.065, 2.52]], ivory);
for (let i = 0; i < 4; i++) {
  const z = 2.54 + 0.052 * i;
  plug('Flex rib', [[0.058, z], [0.08 - i * 0.004, z + 0.009], [0.078 - i * 0.004, z + 0.035], [0.058, z + 0.04]], ivory);
}
const lead = Array.from({length: 101}, (_, i) => {
  const t = i / 100;
  const [x, y] = radial(2.49 + 4 * t, exit, 0);
  return [x + 2 * t * t, y + 5 * t * t, 0.06 + 0.1 * Math.exp(-18 * t * t)];
});
tube('Lead', lead, 0.06, ivory);
box('Indigo paper', [0, 0, -0.05], [200, 200, 0.1], finish('Indigo', [0.017, 0.026, 0.068], 0.42));

function aim(obj, target) {
  obj.rotation_euler = Vector(target).sub(obj.location).to_track_quat('-Z', 'Y').to_euler();
}
function softbox(name, position, size, power, color) {
  const light = link(name, D.lights.new(name, 'AREA'), position);
  light.data.shape = 'RECTANGLE';
  light.data.size = size[0];
  light.data.size_y = size[1];
  light.data.energy = power;
  light.data.color = color;
  aim(light, [0, 0, 0.4]);
}
softbox('Broad key', [-4, -3, 6], [3, 3], 410, [1, 0.77, 0.63]);
softbox('Cool strip', [-4, 4, 3.3], [3.8, 0.7], 540, [0.32, 0.72, 1]);
softbox('Kicker', [4, 1, 2.8], [1, 3], 180, [0.82, 0.77, 1]);
const camera = link('Bench', D.cameras.new('Bench'), [0, -7.7, 7.3]);
camera.data.lens = 67;
aim(camera, [0.26, -0.1, 0.34]);
scene.camera = camera;
