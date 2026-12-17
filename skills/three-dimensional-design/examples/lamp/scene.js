import { Vector } from 'mathutils';

const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.device = 'CPU';
scene.cycles.samples = 18;
scene.cycles.use_denoising = true;
scene.cycles.max_bounces = 5;
scene.world = D.worlds.new('Blue hour');
scene.world.color = [0.028, 0.04, 0.065];
scene.view_settings.look = 'AgX - Medium High Contrast';

function place(name, data, location = [0, 0, 0]) {
  const obj = D.objects.new(name, data);
  scene.collection.objects.link(obj);
  obj.location = location;
  return obj;
}

function finish(name, color, roughness, metallic = 0) {
  const mat = D.materials.new(name);
  mat.use_nodes = true;
  mat.diffuse_color = [...color, 1];
  const bsdf = mat.node_tree.nodes.get('Principled BSDF');
  bsdf.inputs['Base Color'].default_value = [...color, 1];
  bsdf.inputs['Roughness'].default_value = roughness;
  bsdf.inputs['Metallic'].default_value = metallic;
  return mat;
}

function texture(mat, scale, stretch, low, high, relief) {
  const tree = mat.node_tree;
  const shader = tree.nodes.get('Principled BSDF');
  function node(type, x, y) {
    const n = tree.nodes.new('ShaderNode' + type);
    n.location = [x, y];
    return n;
  }
  const coord = node('TexCoord', -1200, 100);
  const mapping = node('Mapping', -1000, 100);
  mapping.inputs['Scale'].default_value = stretch;
  const noise = node('TexNoise', -780, 100);
  noise.inputs['Scale'].default_value = scale;
  noise.inputs['Detail'].default_value = 3;
  const ramp = node('ValToRGB', -530, 200);
  for (const [i, value] of [low, high].entries()) {
    const stop = ramp.color_ramp.elements[i];
    stop.position = i ? 0.67 : 0.32;
    stop.color = [...value, 1];
  }
  const bump = node('Bump', -490, -110);
  bump.inputs['Strength'].default_value = 0.4;
  bump.inputs['Distance'].default_value = relief;
  tree.links.new(coord.outputs['Object'], mapping.inputs['Vector']);
  tree.links.new(mapping.outputs['Vector'], noise.inputs['Vector']);
  tree.links.new(noise.outputs['Fac'], ramp.inputs['Fac']);
  tree.links.new(noise.outputs['Fac'], bump.inputs['Height']);
  tree.links.new(ramp.outputs['Color'], shader.inputs['Base Color']);
  tree.links.new(bump.outputs['Normal'], shader.inputs['Normal']);
}

const ceramic = finish('Juniper stoneware', [0.05, 0.18, 0.15], 0.27);
texture(ceramic, 78, [1, 1, 1], [0.029, 0.115, 0.106], [0.063, 0.181, 0.146], 0.003);
const walnut = finish('Oiled walnut', [0.23, 0.09, 0.04], 0.36);
texture(walnut, 51, [1, 1, 0.065], [0.082, 0.023, 0.009], [0.42, 0.17, 0.052], 0.002);
const brass = finish('Brushed brass', [0.62, 0.34, 0.103], 0.28, 0.85);
const cord = finish('Oxide cotton', [0.23, 0.038, 0.016], 0.68);
const table = finish('Slate', [0.088, 0.105, 0.125], 0.67);
const shade = finish('Rice paper', [0.83, 0.66, 0.39], 0.7);
const paper = shade.node_tree;
const translucent = paper.nodes.new('ShaderNodeBsdfTranslucent');
translucent.location = [-20, 370];
translucent.inputs['Color'].default_value = [1, 0.77, 0.48, 1];
const mix = paper.nodes.new('ShaderNodeMixShader');
mix.location = [240, 280];
mix.inputs[0].default_value = 0.68;
const output = paper.nodes.get('Material Output');
output.location = [500, 280];
paper.links.new(paper.nodes.get('Principled BSDF').outputs[0], mix.inputs[1]);
paper.links.new(translucent.outputs[0], mix.inputs[2]);
paper.links.new(mix.outputs[0], output.inputs['Surface']);

function mesh(name, vertices, faces, mat) {
  const data = D.meshes.new(name);
  data.from_pydata(vertices, [], faces);
  data.materials.append(mat);
  return place(name, data);
}

function turn(name, profile, mat, flutes = 0, pleated = false) {
  const count = pleated ? flutes * 2 : flutes ? flutes * 8 : 128;
  const vertices = [], faces = [];
  for (const [radius, height, relief = 0] of profile) {
    const start = vertices.length;
    for (let i = 0; i < count; i++) {
      const angle = 2 * Math.PI * i / count;
      const r = radius + relief * Math.cos(flutes * angle);
      vertices.push([r * Math.cos(angle), r * Math.sin(angle), height]);
      if (start) {
        const a = start + i, b = start + (i + 1) % count;
        faces.push([a - count, b - count, b, a]);
      }
    }
  }
  if (!pleated) {
    faces.push(Array.from({length: count}, (_, i) => count - 1 - i));
    faces.push(Array.from({length: count}, (_, i) => vertices.length - count + i));
  }
  const object = mesh(name, vertices, faces, mat);
  if (!pleated) object.data.shade_smooth();
  return object;
}

turn('Thrown foot', [[0.48,0], [0.51,0], [0.52,0.012], [0.52,0.06], [0.5,0.074]], ceramic);
turn('Carved belly', [
  [0.49,0.06], [0.55,0.06], [0.61,0.076,0.003], [0.67,0.11,0.009],
  [0.71,0.17,0.014], [0.73,0.24,0.017], [0.735,0.34,0.018],
  [0.72,0.47,0.018], [0.68,0.59,0.017], [0.61,0.69,0.015],
  [0.53,0.77,0.011], [0.44,0.832,0.006], [0.38,0.86,0.002],
  [0.35,0.878], [0.34,0.898], [0.34,0.941], [0.335,0.954], [0.324,0.96], [0.28,0.96]
], ceramic, 32);
const flare = params.study ? 0 : 1;
const shoulder = flare === 0 ? [[0.191,0.96], [0.2,0.96], [0.2,1.26]] : [
  [0.26,0.96], [0.297,0.96], [0.298,0.982], [0.347,0.986], [0.36,0.993],
  [0.367,1.008], [0.367,1.049], [0.358,1.07], [0.338,1.083], [0.308,1.092],
  [0.267,1.108], [0.235,1.134], [0.214,1.166], [0.203,1.207], [0.2,1.26]
].map(([r,z]) => [0.2 + flare * (r - 0.2), z]);
turn('Turned stem', [...shoulder, [0.2,1.6], [0.205,1.642], [0.223,1.67], [0.223,1.693], [0.21,1.7]], walnut);
turn('Socket ferrule', [[0.197,1.7], [0.21,1.704], [0.21,1.746], [0.205,1.753], [0.16,1.753]], brass);
turn('Socket', [[0.133,1.753], [0.133,2.04], [0.119,2.06]], walnut);
const folds = 56;
turn('Folded shade', [[1.46,1.84,0.064], [0.699,2.91,0.031]], shade, folds, true);
turn('Hem', [[1.464,1.835,0.064], [1.447,1.862,0.064]], cord, folds, true);
turn('Crown', [[0.715,2.892,0.031], [0.699,2.915,0.031]], cord, folds, true);

const spider = D.curves.new('Shade support', 'CURVE');
spider.dimensions = '3D';
spider.bevel_depth = 0.011;
spider.bevel_resolution = 3;
spider.materials.append(brass);
function wire(points, loop) {
  const path = spider.splines.new('POLY');
  path.points.add(points.length - 1);
  points.forEach((point, i) => { path.points[i].co = [...point, 1]; });
  path.use_cyclic_u = loop;
}
function radial(r, z, angle) {
  return [r * Math.cos(angle), r * Math.sin(angle), z];
}
for (const [r,z] of [[0.14,1.98], [0.665,2.9]]) {
  wire(Array.from({length: folds * 2}, (_, i) => radial(r, z, i * Math.PI / folds)), true);
}
for (let i = 0; i < 3; i++) {
  const angle = 2 * Math.PI * i / 3;
  wire([radial(0.14,1.98,angle), radial(0.665,2.9,angle)], false);
}
place('Shade support', spider);

const cable = D.curves.new('Lead', 'CURVE');
cable.dimensions = '3D';
cable.bevel_depth = 0.022;
cable.bevel_resolution = 4;
cable.resolution_u = 32;
const path = cable.splines.new('BEZIER');
const points = [[0.53,0.18,0.102],[0.88,0.19,0.022],[1.64,0.48,0.022],[2.06,0.91,0.022],[1.9,1.52,0.022],[2.46,1.96,0.022],[5,2.55,0.022]];
path.bezier_points.add(points.length - 1);
points.forEach((p, i) => {
  const point = path.bezier_points[i];
  point.co = p;
  point.handle_left_type = 'AUTO';
  point.handle_right_type = 'AUTO';
});
cable.materials.append(cord);
place('Cloth lead', cable);
const sweep = [[-20,0], [4,0]];
for (let i = 1; i <= 24; i++) {
  const a = Math.PI * i / 48;
  sweep.push([4 + 3 * Math.sin(a), 3 * (1 - Math.cos(a))]);
}
sweep.push([7,20]);
const backdrop = mesh('Slate sweep', sweep.flatMap(([y,z]) => [[-20,y,z], [20,y,z]]),
  sweep.slice(1).map((_, i) => [2*i, 2*i+1, 2*i+3, 2*i+2]), table);
backdrop.data.shade_smooth();

function aim(obj, target) {
  obj.rotation_euler = Vector(target).sub(obj.location).to_track_quat('-Z', 'Y').to_euler();
}
function light(name, position, color, watts, size, target) {
  const data = D.lights.new(name, target ? 'AREA' : 'POINT');
  data.energy = watts;
  data.color = color;
  const lamp = place(name, data, position);
  if (target) {
    data.size = size;
    aim(lamp, target);
  } else data.shadow_soft_size = size;
}
light('Lantern', [-0.32,0,2.18], [1,0.49,0.16], 195, 0.18);
light('Window', [-3.3,-3.3,4.2], [0.78,0.86,1], 210, 3, [0,0,1]);
light('Edge', [2.6,2.8,3.3], [0.54,0.74,1], 180, 2.4, [0,0,0.65]);
const camera = place('Portrait', D.cameras.new('Portrait'), [2.1,-10.1,2.32]);
camera.data.lens = 77;
aim(camera, [0.1,0,1.49]);
scene.camera = camera;
