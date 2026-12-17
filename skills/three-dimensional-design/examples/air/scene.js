import {Vector} from 'mathutils';

const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.device = 'CPU';
scene.cycles.samples = 160;
scene.cycles.adaptive_threshold = 0.014;
scene.cycles.use_denoising = true;
scene.cycles.max_bounces = params.depth ?? 6;
scene.cycles.diffuse_bounces = params.diffuse ?? 4;
scene.cycles.glossy_bounces = params.glossy ?? 4;
scene.cycles.volume_bounces = params.volume ?? 2;
scene.view_settings.view_transform = 'AgX';
scene.view_settings.look = 'AgX - Medium High Contrast';
scene.view_settings.exposure = params.exposure ?? 0.85;
const pi = Math.PI;
function put(data,at) {
  const o = D.objects.new(data.name,data);
  scene.collection.objects.link(o);
  o.location = at;
  return o;
}
function mesh(name,at,mat,v,f,edge=0) {
  const data = D.meshes.new(name);
  data.from_pydata(v,[],f);
  data.update();
  data.materials.append(mat);
  const o = put(data,at);
  if (edge) {
    const b = o.modifiers.new('Worn edge','BEVEL');
    b.width=edge;
    b.segments=3;
  }
  return o;
}
function slab(name,at,mat,w,d,h,edge=0) {
  const v = [];
  for(const z of [-h/2,h/2]) for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]) v.push([x*w/2,y*d/2,z]);
  return mesh(name,at,mat,v,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],edge);
}
function surface(name,rgb,rough,metal=0,relief=0) {
  const m = D.materials.new(name);
  m.use_nodes=true;
  const {nodes,links}=m.node_tree;
  const bsdf=nodes.get('Principled BSDF');
  bsdf.inputs.get('Base Color').default_value=[...rgb,1];
  bsdf.inputs.get('Metallic').default_value=metal;
  bsdf.inputs.get('Roughness').default_value=rough;
  if(relief) {
    const noise=nodes.new('ShaderNodeTexNoise');
    noise.inputs.get('Scale').default_value=metal ? 1.6 : 8;
    const bump=nodes.new('ShaderNodeBump');
    bump.inputs.get('Distance').default_value=relief;
    const position=nodes.new('ShaderNodeNewGeometry').outputs[0];
    if (metal) {
      const stretch=nodes.new('ShaderNodeVectorMath');
      stretch.operation='MULTIPLY';
      stretch.inputs[1].default_value=[0.4,2.5,1];
      links.new(position,stretch.inputs[0]);
      links.new(stretch.outputs[0],noise.inputs[0]);
    } else links.new(position,noise.inputs[0]);
    links.new(noise.outputs[0],bump.inputs.get('Height'));
    links.new(bump.outputs[0],bsdf.inputs.get('Normal'));
  }
  return m;
}
const camera=D.cameras.new('Waterline');
camera.lens=29;
scene.camera=put(camera,[1,-11,2.04]);
scene.camera.rotation_euler=Vector([-1.4,15,1.1]).to_track_quat('-Z','Y').to_euler();
const world=D.worlds.new('Winter sky');
world.use_nodes=true;
world.node_tree.nodes.get('Background').inputs[0].default_value=[0.32,0.65,1.2,1];
scene.world=world;
const sun=D.lights.new('Last sun','SUN');
sun.energy=42;
sun.color=[1,0.56,0.23];
sun.angle=0.038;
put(sun,[-12,5,11]).rotation_euler=Vector([1,-0.6,-0.69]).to_track_quat('-Z','Y').to_euler();
const air=D.materials.new('Salt mist');
air.use_nodes=true;
const {nodes,links}=air.node_tree;
nodes.remove(nodes.get('Principled BSDF'));
const scatter=nodes.new('ShaderNodeVolumeScatter');
const density = params.density ?? (params.study ? 0 : 0.022);
const xyz = nodes.new('ShaderNodeSeparateXYZ');
const depth = nodes.new('ShaderNodeMapRange');
depth.inputs[1].default_value = -7;
depth.inputs[2].default_value = 1.65;
depth.inputs[3].default_value = density * (params.foreground ?? 0.21);
depth.inputs[4].default_value = density;
links.new(nodes.new('ShaderNodeNewGeometry').outputs.get('Position'),xyz.inputs[0]);
links.new(xyz.outputs[1],depth.inputs[0]);
links.new(depth.outputs[0],scatter.inputs.get('Density'));
scatter.inputs.get('Anisotropy').default_value=0.36;
links.new(scatter.outputs[0],nodes.get('Material Output').inputs.get('Volume'));
slab('Air of the hall',[0,-2,4.5],air,12.2,20.4,9.4);
const wall=surface('Blue lime',[0.135,0.25,0.27],0.78,0,0.012);
const chalk=surface('Chalk',params.dark ? [0.025,0.025,0.025] : [0.71,0.54,0.4],0.52,0,0.006);
const gold=surface('Electrum',[0.94,0.57,0.19],0.17,0.89);
const pool=surface('Still basin',[0.41,0.69,0.75],0.045,1,0.009);
slab('Pool',[0,-2,-0.1],pool,12,20,0.2);
slab('Roof',[0,-2,9.25],wall,13,21,0.5);
slab('Skylight baffle',[0,6.92,8.65],wall,12,0.16,0.7);
const sky=D.lights.new('North skylight','AREA');
sky.shape='RECTANGLE';
sky.size=11;
sky.size_y=0.92;
sky.color=[0.22,0.59,1];
sky.energy=params.sky ?? 115;
put(sky,[0,7.5,8.95]);
slab('Apse wall',[0,8.25,4.5],wall,13,0.5,9);
for(let i=0;i<30;i++) {
  const v=[],f=[];
  for(let j=0;j<=16;j++) {
    const a=j*pi/16;
    for(const z of [2.196,8.92]) v.push([-0.2*Math.cos(a),-0.13*Math.sin(a),z]);
    const n=j*2;
    if(j) f.push([n-2,n,n+1,n-1]);
  }
  mesh('Fluted apse',[-5.8+i*0.4,8,0],wall,v,f);
}
slab('Behind viewer',[0,-12.25,4.5],wall,13,0.5,9);
slab('East',[6.25,-2,4.5],wall,0.5,20,9);
slab('West sill',[-6.25,-2,2.2],wall,0.5,20,4.4);
slab('West return',[-6.25,-6.5,6.7],wall,0.5,11,4.6);
for(let i=0;i<3;i++) {
  const y=0.5+i*3;
  for(const side of [-1,1]) slab('Reveal',[-6.25,y+side*1.08,6.7],wall,0.5,0.84,4.6);
  for(const z of [4.78,4.92,6.94]) slab('Crossbar',[-6.08,y,z],gold,0.06,1.32,0.048);
  slab('Mullion',[-6.08,y,5.965],gold,0.06,0.036,3.13);
  const v=[],f=[];
  for(let j=0;j<=32;j++) {
    const a=j*pi/32;
    const yz=[0.66*Math.cos(a),6.95+0.66*Math.sin(a)];
    for(const x of [-0.25,0.25]) v.push([x,...yz],[x,yz[0],9]);
    const n=4*j;
    if(j) for(const [s,t] of [[0,1],[1,3],[3,2],[2,0]]) f.push([n+s,n+t,n+t-4,n+s-4]);
  }
  mesh('Clerestory',[-6.25,y,0],wall,v,f);
}
for(let i=0;i<12;i++) {
  const h=(i+1)*0.183;
  slab('Limestone tread '+(i+1),[0,1.6+i*0.45,h/2],chalk,12,0.45,h,0.014);
}
slab('Landing',[0,7.3875,1.098],chalk,12,1.225,2.196,0.013);
function ring(name,at,r,width,depth) {
  const v=[],f=[];
  for(let j=0;j<192;j++) {
    const a=j*pi/96;
    for(const [u,y] of [[r,-depth],[r+width,-depth],[r+width,depth],[r,depth]]) v.push([u*Math.cos(a),y,u*Math.sin(a)]);
    const n=j*4,m=(n+4)%768;
    for(let k=0;k<4;k++) f.push([n+k,n+(k+1)%4,m+(k+1)%4,m+k]);
  }
  return mesh(name,at,gold,v,f,0.013);
}
const halo=ring('Sun wheel',[1.05,1.65,3.11],1.98,0.13,0.26);
halo.rotation_euler.z=params.turn ?? -0.54;
for(const side of [-1,1]) ring('Rolled lip',[0,side*0.23,0],1.95,0.19,0.028).parent=halo;
for(const x of [-0.37,0.37]) {
  const cable=slab('Suspension',[x,0,3.955],gold,0.014,0.014,3.87);
  cable.parent=halo;
}
