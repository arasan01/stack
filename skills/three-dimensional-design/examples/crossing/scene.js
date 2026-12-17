import { Vector } from 'mathutils';

const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.samples = 16;
scene.cycles.use_denoising = true;
scene.cycles.max_bounces = 2;
scene.render.resolution_x = 1280;
scene.render.resolution_y = 720;
scene.view_settings.view_transform = 'Standard';
const camera = D.cameras.new('Reservoir');
camera.lens = 41;
camera.clip_end = 500;
scene.camera = link(camera, [0, 0, 2.5]);
scene.camera.rotation_euler = Vector([0, 1, 0.024]).to_track_quat('-Z', 'Y').to_euler();
let seed = 42;
function rand() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}
function link(data, at) {
  const o = D.objects.new(data.name, data);
  scene.collection.objects.link(o);
  o.location = at;
  return o;
}
function mesh(name, at, mat, vertices, faces) {
  const data = D.meshes.new(name);
  data.from_pydata(vertices, [], faces);
  data.update();
  data.materials.append(mat);
  return link(data, at);
}
function block(name, at, mat, w, d, h) {
  const v = [];
  for (const z of [-h/2,h/2]) for (const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]) v.push([w*x/2,d*y/2,z]);
  return mesh(name, at, mat, v, [[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]);
}
function wire(name, pts, mat, radius) {
  const curve = D.curves.new(name, 'CURVE');
  curve.dimensions = '3D';
  curve.bevel_depth = radius;
  curve.bevel_resolution = 1;
  const line = curve.splines.new('POLY');
  line.points.add(pts.length-1);
  pts.forEach((v,i) => { line.points[i].co = [...v,1]; });
  curve.materials.append(mat);
  return link(curve,[0,0,0]);
}
const fog = params.haze ?? (params.study ? 0.002 : 0.019);
const air = [0.29,0.525,0.57];
function ink(name, rgb, range = 0) {
  const m = D.materials.new(name);
  m.use_nodes = true;
  const {nodes,links} = m.node_tree;
  const glow = nodes.new('ShaderNodeEmission');
  const t = Math.exp(-fog * range);
  glow.inputs.get('Color').default_value = [...rgb.map((c,i) => t*c+(1-t)*air[i]),1];
  links.new(glow.outputs[0],nodes.get('Material Output').inputs[0]);
  return m;
}
function wash(name, y, stops) {
  const mat = ink(name,air);
  const {nodes,links} = mat.node_tree;
  const ramp = nodes.new('ShaderNodeValToRGB');
  const elements = ramp.color_ramp.elements;
  stops.forEach(([z,color],i) => {
    const e = i < 2 ? elements[i] : elements.new(z);
    e.position = z * 70 / 80;
    e.color = [...color,1];
  });
  const xyz = nodes.new('ShaderNodeSeparateXYZ');
  links.new(nodes.new('ShaderNodeTexCoord').outputs.get('Generated'),xyz.inputs[0]);
  links.new(xyz.outputs[2],ramp.inputs[0]);
  links.new(ramp.outputs[0],nodes.get('Emission').inputs[0]);
  block(name,[0,y,39],mat,200,0.1,80);
}
wash('Low cloud',180,[[0,air],[1,[0.008,0.026,0.059]],[0.28,[1,0.6,0.32]],[0.72,[0.058,0.16,0.28]]]);
const sun = Array.from({length:96},(_,i) => [6*Math.cos(i*Math.PI/48),0,6*Math.sin(i*Math.PI/48)]);
mesh('Daybreak',[35,152,26],ink('Opal',[1.7,1,0.63]),sun,[sun.map((_,i)=>i)]);
const dark = [0.004,0.017,0.029];
for (const [y,base,slope] of [[135,20,-23],[101,11,20],[76,6,-25],[34,-7,22]]) {
  const mat = ink('Ridge '+y,dark,y);
  const {nodes,links} = mat.node_tree;
  const mix = nodes.new('ShaderNodeMixRGB');
  const xyz = nodes.new('ShaderNodeSeparateXYZ');
  const fall = nodes.new('ShaderNodeMapRange');
  fall.inputs[1].default_value = 0;
  fall.inputs[2].default_value = y*0.18;
  fall.inputs[3].default_value = 1-Math.exp(-fog*y*1.6);
  fall.inputs[4].default_value = 1-Math.exp(-fog*y*0.43);
  mix.inputs[1].default_value = [...dark,1];
  mix.inputs[2].default_value = [...air,1];
  links.new(nodes.new('ShaderNodeNewGeometry').outputs[0],xyz.inputs[0]);
  links.new(xyz.outputs[2],fall.inputs[0]);
  links.new(fall.outputs[0],mix.inputs[0]);
  links.new(mix.outputs[0],nodes.get('Emission').inputs[0]);
  const v = [], f = [];
  let last;
  for (let i=0;i<=520;i++) {
    const t = i/520-0.5;
    const x = y*t;
    const z = base+t*slope+y*(0.027*Math.sin(13*t+y)+0.012*Math.sin(36*t+y)+0.006*Math.cos(68*t)+rand()*0.003);
    const edge = v.length;
    v.push([x,0,-22],[x,0,z]);
    if(i) f.push([last,edge,edge+1,last+1]);
    last = edge;
    if(z<0) continue;
    const h = (0.16+rand()**3*1.9)*(y<50?1.5:1);
    const top = v.length;
    v.push([x,0,z+h]);
    for(let k=0;k<8;k++) {
      const a = k*Math.PI/4;
      v.push([x+h*0.17*Math.cos(a),0.17*h*Math.sin(a),z-0.5]);
      f.push([top,top+k+1,top+1+(k+1)%8]);
    }
  }
  mesh('Pines '+y,[0,y,0],mat,v,f);
}
const bridge = ink('Wet stone',dark,39);
block('Rail',[0,48,6.3],bridge,54,0.06,0.044);
for (let x=-23;x<=23;x+=0.44) block('Baluster',[x,48,6.18],bridge,0.032,0.05,0.29);
block('Viaduct',[0,49,5.8],bridge,54,2,0.65);
for(let x=-22.35;x<=24;x+=6) {
  block('Pier',[x,49,2.5],bridge,0.72,1.2,6);
  block('Capital',[x,49,5.15],bridge,1.55,1.4,0.65);
  for (const [r,phase] of [[0.75,0],[1.13,1.7],[1.56,3]]) {
    const arc = Array.from({length:45},(_,j) => {
      const a = j/15 - 1.5;
      return [x+r*Math.sin(a),49-r*Math.cos(a),0.015+0.022*Math.sin(7*a+phase+x)];
    });
    wire('Eddy',arc,bridge,0.014);
  }
}
const body = ink('Night service',[0.018,0.038,0.06],19);
const lit = ink('Passengers',[2.5,0.78,0.23]);
for(let i=0;i<3;i++) {
  const car = block('Coach',[3+4.6*i,49,6.87],body,4.48,1.1,1.46);
  const roof = block('Roof',[0,0,0.77],body,4.25,0.98,0.13);
  roof.parent = car;
  const vent = block('Vent',[-1,0,0.88],body,0.84,0.6,0.16);
  vent.parent = car;
  const trim = block('Trim',[0,-0.58,-0.3],bridge,4.44,0.02,0.064);
  trim.parent = car;
  if (i===0) {
    const cab = block('Headlight',[-2.12,-0.58,-0.13],lit,0.12,0.04,0.17);
    cab.parent = car;
  }
  for(let j=-3;j<=3;j++) {
    if (i===1 && j===1) continue;
    const window = block('Compartment',[j*0.57,-0.56,0.09],lit,0.42,0.035,0.48);
    window.parent = car;
  }
}
const tideLine = ink('Tide',[0.048,0.129,0.154]);
const poles = [[-8,-2,7],[-2.55,14,5.1],[-0.54,24,3.45],[1.93,35,1.8],[4.7,45,0.55]];
for(let i=1;i<poles.length;i++) {
  const [x,y,z] = poles[i];
  const mat = ink('Tar '+i,dark,(i-1)*5);
  block('Mast',[x,y,z/2],mat,0.16,0.16,z+0.4);
  if(i===1) {
    for (const h of [1.05,1.13,1.21]) block('Band',[x,y,h],tideLine,0.17,0.17,0.039);
    for(const r of [0.25,0.43,0.76]) {
      const arc = Array.from({length:64},(_,j) => [x+r*Math.sin(j*0.08),y-r*Math.cos(j*0.08),0.006]);
      wire('Wake',arc,tideLine,0.006);
    }
  }
  for(const dz of [0,0.56]) {
    block('Spar',[x,y,z-dz],mat,1.72,0.13,0.09);
    for(const dx of [-0.7,0.7]) {
      block('Ceramic',[x+dx,y,z-dz+0.12],mat,0.095,0.1,0.19);
      const [a,b,c] = poles[i-1];
      const pts = [];
      for(let j=0;j<=32;j++) {
        const t = j/32;
        const drift = i === 1 ? 7*t*(1-t) : 0;
        pts.push([a+t*(x-a)+dx-drift,b+t*(y-b),c+t*(z-c)-dz+0.16-3*t*(1-t)]);
      }
      wire('Sag',pts,mat,0.013);
    }
  }
}
const red = ink('Paper',[0.87,0.051,0.014]);
const rust = ink('Fold',[0.57,0.015,0.008]);
const kite = mesh('Snag',[-1.59,13.61,4.84],red,[[0,0,0.65],[-0.52,0,0.1],[0,0,-0.8],[0.52,0,0.1],[0,-0.12,0.1]],[[0,1,4],[1,2,4],[2,3,4],[3,0,4]]);
wire('Knot',[[-1.85,14,4.7],[-1.59,13.61,4.84]],rust,0.012);
kite.data.materials.append(rust);
kite.data.polygons[1].material_index = 1;
kite.data.polygons[3].material_index = 1;
kite.rotation_euler.y = params.tilt ?? -0.43;
const thread = Array.from({length:65},(_,i) => {
  const t = i/64;
  return [0.8*t-0.13*Math.sin(t*10),0,-0.8-1.18*t];
});
const tail = wire('Tail',thread,red,0.012);
tail.parent = kite;
for (const i of [14,32,54]) {
  const bow = mesh('Bow',thread[i],red,[[-0.12,0,0.02],[-0.074,0,-0.12],[0,0,0],[0.078,0,0.13],[0.13,0,-0.014]],[[0,1,2],[2,4,3]]);
  bow.parent = kite;
}
const lake = D.materials.new('Wind');
lake.use_nodes = true;
const {nodes,links} = lake.node_tree;
const bsdf = nodes.get('Principled BSDF');
bsdf.inputs.get('Metallic').default_value = 1;
bsdf.inputs.get('Base Color').default_value = [0.39,0.62,0.74,1];
bsdf.inputs.get('Roughness').default_value = 0.055;
const noise = nodes.new('ShaderNodeTexNoise');
const stretch = nodes.new('ShaderNodeVectorMath');
stretch.operation = 'MULTIPLY';
stretch.inputs[1].default_value = [0.6,4,1];
links.new(nodes.new('ShaderNodeNewGeometry').outputs[0],stretch.inputs[0]);
links.new(stretch.outputs[0],noise.inputs[0]);
const bump = nodes.new('ShaderNodeBump');
bump.inputs.get('Distance').default_value = 0.003;
links.new(noise.outputs[0],bump.inputs.get('Height'));
links.new(bump.outputs[0],bsdf.inputs.get('Normal'));
block('High water',[0,80,-0.1],lake,200,162,0.2);
