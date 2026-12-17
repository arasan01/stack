import { Vector } from 'mathutils';

const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.device = 'CPU';
scene.cycles.samples = 24;
scene.cycles.use_denoising = true;
scene.view_settings.look = 'AgX - Medium High Contrast';
scene.world = D.worlds.new('Open colonnade');
scene.world.color = [0.32, 0.39, 0.48];
const {abs, min, max, sin, cos, sqrt, PI} = Math;
function place(data, location) {
  const obj = D.objects.new(data.name, data);
  scene.collection.objects.link(obj);
  obj.location = location;
  return obj;
}
function finish(name, rgb, rough, metal) {
  const m = D.materials.new(name);
  m.use_nodes = true;
  const p = m.node_tree.nodes.get('Principled BSDF').inputs;
  p['Base Color'].default_value = [...rgb, 1];
  p['Roughness'].default_value = rough;
  p['Metallic'].default_value = metal;
  return m;
}
const stone = finish('Verdigris', [0.025,0.136,0.138], 0.34, 0.51);
const {nodes,links} = stone.node_tree;
const attr = nodes.new('ShaderNodeAttribute');
attr.attribute_name = 'Recess';
const mask = nodes.new('ShaderNodeMapRange');
mask.inputs[1].default_value = -0.006;
mask.inputs[2].default_value = 0.073;
links.new(attr.outputs.get('Fac'),mask.inputs[0]);
const mix = nodes.new('ShaderNodeMixRGB');
mix.inputs[1].default_value = [0.72,0.31,0.058,1];
mix.inputs[2].default_value = [0.013,0.108,0.104,1];
const bsdf = nodes.get('Principled BSDF').inputs;
links.new(mask.outputs[0],mix.inputs[0]);
links.new(mix.outputs[0],bsdf['Base Color']);
const relief = nodes.new('ShaderNodeTexNoise');
relief.inputs['Scale'].default_value = 112;
const bump = nodes.new('ShaderNodeBump');
bump.inputs['Distance'].default_value = 0.006;
bump.inputs['Strength'].default_value = 0.32;
links.new(relief.outputs[0],bump.inputs['Height']);
links.new(bump.outputs[0],bsdf['Normal']);
const floor = finish('Chalk', [0.56,0.47,0.37], 0.77, 0);
const base = finish('Basalt', [0.039,0.043,0.049], 0.46, 0.19);
const angle = params.study ? 0 : (params.angle ?? PI/2);
const c = cos(angle), s = sin(angle);
function fuse(a,b,r) {
  const h = max(0,r-abs(a-b));
  return min(a,b)-0.25*h*h/r;
}
function passage(x,y,z) {
  const u = c*x+s*y, v = c*y-s*x;
  const low = sqrt(((x-0.12*z+0.12)/0.79)**2+((z+0.85-0.08*y)/0.65)**2)-1-0.13*y*y;
  const high = sqrt(((u+0.06*z-0.16)/0.68)**2+((z-1.08+0.055*v)/0.64)**2)-1-0.12*v*v;
  return fuse(low,high,0.2);
}
function field(x,y,z) {
  const a = (x-0.31*sin(1.85*z))/1.57;
  const b = (y+0.21*cos(2.1*z))/1.31;
  const outline = sqrt(a*a+b*b+(z/2.51)**2)-1+0.074*sin(z*2.74+0.6*x-0.2*y);
  const body = -fuse(-outline,passage(x,y,z),0.24);
  return -fuse(-body,z+2.06,0.055);
}

// All cells use the same body diagonal so adjacent tetrahedra share their cuts.
const step = 0.069;
const nx = 66, ny = 60, nz = 86;
const wedges = [[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
const corner = Array.from({length:8},(_,n) => (n&1)+((n>>1)&1)*nx+(n>>2)*nx*ny);
const samples = new Float64Array(nx*ny*nz);
const crossings = new Map();
const verts = [], faces = [], lining = [];
function grid(i,j,k) {
  return [(i-nx/2)*step,(j-ny/2)*step,(k-nz/2)*step];
}
for (let k=0;k<nz;k++) for (let j=0;j<ny;j++) for (let i=0;i<nx;i++) {
  samples[(k*ny+j)*nx+i] = field(...grid(i,j,k));
}
for (let k=0;k<nz-1;k++) for (let j=0;j<ny-1;j++) for (let i=0;i<nx-1;i++) {
  const p = (k*ny+j)*nx+i;
  let mask = 0;
  for(let n=0;n<8;n++) if(samples[p+corner[n]]<0) mask |= 1<<n;
  if(!mask || mask===255) continue;
  for(const wedge of wedges) {
    const inner = [], outer = [];
    for(const n of wedge) (mask & (1<<n) ? inner : outer).push(n);
    if(!inner.length || !outer.length) continue;
    const face = [];
    for(let m=0;m<inner.length;m++) {
      for(const b of outer) {
        const a = inner[m], q = p+corner[a], r = p+corner[b];
        const key = q*samples.length+r;
        if(!crossings.has(key)) {
          const t = samples[q]/(samples[q]-samples[r]);
          const point = grid(i,j,k).map((x,d)=>x+step*((1-t)*((a>>d)&1)+t*((b>>d)&1)));
          crossings.set(key,verts.length);
          verts.push(point);
          lining.push(passage(...point));
        }
        face.push(crossings.get(key));
      }
    }
    if(face.length===4) [face[2],face[3]] = [face[3],face[2]];
    const [a,b,d] = face;
    const u = verts[b].map((x,n)=>x-verts[a][n]);
    const v = verts[d].map((x,n)=>x-verts[a][n]);
    const normal = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const out = normal.reduce((sum,x,n)=>sum+x*(((outer[0]>>n)&1)-((inner[0]>>n)&1)),0);
    faces.push(out>0 ? face : face.reverse());
  }
}
const shell = D.meshes.new('Soundings');
shell.from_pydata(verts,[],faces);
shell.update();
shell.materials.append(stone);
// Relax the inlay boundary with the shell so it does not trace the grid edges.
const neighbors = verts.map(()=>[]);
for (const face of faces) {
  face.forEach((n,i)=>neighbors[n].push(face[(i+1)%face.length]));
}
let recess = lining;
for (let pass=0;pass<4;pass++) {
  recess = neighbors.map((row,i)=>0.32*recess[i]+0.68*row.reduce((a,j)=>a+recess[j],0)/row.length);
}
shell.attributes.new('Recess','FLOAT','POINT').data.foreach_set('value',recess);
shell.polygons.foreach_set('use_smooth',faces.map(()=>true));
const sculpture = place(shell,[0,0,2.31]);
const smooth = sculpture.modifiers.new('Dress the edges','SMOOTH');
smooth.iterations = 4;
smooth.factor = 0.68;
const polish = sculpture.modifiers.new('Polish','SUBSURF');
polish.levels = 1;
polish.render_levels = 1;
function disc(name,r,h,mat) {
  const v = [], f = [], n = 128;
  for(let i=0;i<n;i++) {
    const a = i*2*PI/n;
    for(const z of [-0.12,h]) v.push([r*cos(a),r*sin(a),z]);
    const j = (i+1)%n;
    f.push([2*i,2*j,2*j+1,2*i+1]);
  }
  f.push(Array.from({length:n},(_,i)=>2*i+1),Array.from({length:n},(_,i)=>2*(n-1-i)));
  const data = D.meshes.new(name);
  data.from_pydata(v,[],f);
  data.update();
  data.materials.append(mat);
  const o = place(data,[0,0,0]);
  const bevel = o.modifiers.new('Honed edge','BEVEL');
  bevel.width = 0.026;
  bevel.segments = 3;
}
const wall = D.meshes.new('Court');
const rings = [[0.01,0],[10,0]];
for(let j=1;j<=24;j++) {
  const t = j*PI/48;
  rings.push([10+7*sin(t),7-7*cos(t)]);
}
rings.push([17,32]);
const points = [], panels = [];
for (const [r,z] of rings) {
  for (let j=0;j<128;j++) {
    const a = 2*PI*j/128;
    const i = points.length, next = j===127 ? i-127 : i+1;
    points.push([r*cos(a),r*sin(a),z]);
    if (i>=128) panels.push([i-128,i,next,next-128]);
  }
}
wall.from_pydata(points,[],panels);
wall.update();
wall.polygons.foreach_set('use_smooth',panels.map(()=>true));
wall.materials.append(floor);
place(wall,[0,0,0]);
disc('Dais',1.65,0.25,base);
function aim(o) {
  o.rotation_euler = Vector([0,0,2.38]).sub(o.location).to_track_quat('-Z','Y').to_euler();
}
for (const [name,at,size,power,color] of [
  ['Sky well',[-5,-3,8],4,1080,[1,0.86,0.68]],
  ['Sea',[3,4,5],3,790,[0.58,0.85,1]],
  ['High wall',[1,-5,4],5,235,[1,0.91,0.8]]
]) {
  const light = D.lights.new(name,'AREA');
  light.size = size;
  light.energy = power;
  light.color = color;
  aim(place(light,at));
}
const cam = D.cameras.new('Walk');
cam.lens = 59;
cam.clip_end = 550;
scene.camera = place(cam,[-6.85,11.86455,5.8]);
aim(scene.camera);
