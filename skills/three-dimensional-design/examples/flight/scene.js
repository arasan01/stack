import { Vector } from 'mathutils';

const {cos, sin, PI, pow, hypot} = Math;
const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.device = 'CPU';
scene.cycles.samples = 40;
scene.cycles.max_bounces = 2;
scene.cycles.use_denoising = false;
scene.view_settings.view_transform = 'Standard';
scene.world = D.worlds.new('Bounce');
scene.world.color = [0.75, 0.75, 0.75];

function place(data, location) {
  const obj = D.objects.new(data.name, data);
  scene.collection.objects.link(obj);
  obj.location = location;
  return obj;
}
const camera = D.cameras.new('Broadside');
camera.type = 'ORTHO';
camera.ortho_scale = 12;
scene.camera = place(camera, [6.32, 4.5, 30]);
const key = D.lights.new('Paper window', 'AREA');
key.energy = 1520;
key.size = 10;
const window = place(key, [5, 12, 16]);
window.rotation_euler = Vector([6,4.5,0]).sub(window.location).to_track_quat('-Z','Y').to_euler();

const inks = [];
function ink(name, hex) {
  const color = (params.clay ? 'bcbcbc' : hex).match(/../g).map(c => pow(parseInt(c,16)/255, 2.2));
  const m = D.materials.new(name);
  m.diffuse_color = [...color,1];
  m.use_nodes = true;
  const tree = m.node_tree;
  tree.nodes.remove(tree.nodes.get('Principled BSDF'));
  const shader = tree.nodes.new(params.study || params.clay ? 'ShaderNodeBsdfDiffuse' : 'ShaderNodeEmission');
  const grain = tree.nodes.new('ShaderNodeTexNoise');
  grain.location = [-810,380];
  grain.inputs.get('Scale').default_value = 60;
  grain.inputs.get('Detail').default_value = 1.6;
  const coords = tree.nodes.new('ShaderNodeTexCoord');
  coords.location = [-1040,380];
  tree.links.new(coords.outputs.get('Object'),grain.inputs.get('Vector'));
  const ramp = tree.nodes.new('ShaderNodeValToRGB');
  ramp.location = [-510,380];
  const [dark,light] = [ramp.color_ramp.elements[0],ramp.color_ramp.elements[1]];
  dark.position = 0.24;
  dark.color = [...color.map(c=>c*0.67),1];
  light.position = 0.72;
  light.color = [...color.map(c=>c*1.19+0.009),1];
  tree.links.new(grain.outputs.get('Fac'),ramp.inputs.get('Fac'));
  tree.links.new(ramp.outputs.get('Color'),shader.inputs.get('Color'));
  shader.location = [0,380];
  tree.links.new(shader.outputs[0], tree.nodes.get('Material Output').inputs.get('Surface'));
  return inks.push(m)-1;
}
const N = ink('Night','180e38'), B = ink('Ultramarine','2837c9'), V = ink('Iris','7750f3');
const R = ink('Vermilion','fc3929'), P = ink('Carmine','ad123e'), F = ink('Guava','ff8397');
const Y = ink('Marigold','ffba19'), W = ink('Rice','fff2d1'), T = ink('Glacier','40dfcf');
function relief(name, origin, draw) {
  const vertices = [], faces = [], colors = [];
  function surface(n, m, point, pigment, radial=false) {
    const base = vertices.length;
    const stride = radial ? m : m+1;
    for (let i=0;i<=n;i++) for (let j=0;j<stride;j++) {
      if (radial && !i && j) continue;
      const [x,y,z] = point(i/n,j/m);
      vertices.push([x-origin[0],y-origin[1],z-origin[2]]);
      if (!i || j===m) continue;
      const row = vertices.length-1-j;
      const k = (j+1)%stride;
      faces.push(radial && i===1 ? [base,row+j,row+k] :
        [row-stride+j,row+j,row+k,row-stride+k]);
      colors.push(pigment((i-1)/n,j));
    }
  }
  draw(surface);
  const mesh = D.meshes.new(name);
  mesh.from_pydata(vertices,[],faces);
  for (const m of inks) mesh.materials.append(m);
  mesh.polygons.foreach_set('material_index',colors);
  mesh.update();
  return place(mesh, origin);
}
function dome(name,x,y,z,rx,ry,h,color) {
  relief(name,[x,y,z],s => s(12,144,(u,v)=>{
    const a=u*0.5*PI;
    return [x+rx*sin(a)*cos(2*PI*v),y+ry*sin(a)*sin(2*PI*v),z+h*cos(a)];
  },()=>color,true));
}

// A folded sheet follows a quadratic spine. Each band ends at its signed distance from the ridge.
function plume(name, start, bend, tip, width, bands, arch=0.24, flare=0.65, embellish) {
  const [x,y,z] = start;
  const [a,b] = bend, [p,q,r] = tip;
  function at(t,d,lift=0) {
    const k=1-t;
    const dx=k*(a-x)+t*(p-a), dy=k*(b-y)+t*(q-b);
    const scale=pow(Math.max(0.001,sin(PI*t)),flare);
    const w=d*width*scale/hypot(dx,dy);
    return [k*k*x+2*t*k*a+t*t*p-w*dy,k*k*y+2*t*k*b+t*t*q+w*dx,
      k*z+t*r+arch*scale*(1-Math.abs(d))+lift];
  }
  return relief(name,start,s => {
    const edges=[-1,...bands.map(b=>b[0])];
    s(64,bands.length,(t,v)=>at(t,edges[Math.round(v*bands.length)]), (t,j)=>bands[j][1]);
    if (!embellish) return;
    function stamp(t,d,length,radius,pigment,lift=0.018,slope=0) {
      s(1,32,(u,v)=>{
        const a=v*2*PI;
        return at(t+u*(length*cos(a)+slope*sin(a)),d+u*radius*sin(a),lift);
      },()=>pigment,true);
    }
    embellish(stamp);
  });
}
relief('Midnight',[0,0,-5],s=>s(1,1,(u,v)=>[40*u-14,40*v-15,-5],()=>N));
dome('Sun',9.6,6.65,-4,3.52,3.52,0.45,Y);
relief('Sun screen',[9.6,6.65,-3.5],s=>{
  for(let row=0;row<22;row++) for(let col=0;col<50;col++) {
    const x=6.5+0.125*(col+0.5*(row%2)), y=8.98-0.11*row;
    if (hypot(x-9.6,y-6.65)>3.45) continue;
    const radius=0.059*(1-row/22);
    s(1,12,(u,v)=>[x+u*radius*cos(2*PI*v),y+u*radius*sin(2*PI*v),-3.49],()=>R,true);
  }
});
function flare(x,y,r,color) {
  relief('Flare',[x,y,-2],s=>s(1,72,(u,v)=>{
    const a=2*PI*v;
    return [x+u*r*pow(cos(a),3),y+1.48*u*r*pow(sin(a),3),-2];
  },()=>color,true));
}
flare(0.93,8.18,0.33,W);
flare(1.59,8.55,0.125,Y);
flare(0.60,7.48,0.085,T);
const calm = params.calm;
for (let i=0;i<10;i++) {
  const t=i/9;
  const z=-3.35+0.265*i;
  plume('Far wing '+i,[5.4,3.4,z], [8.8+1.8*t,4.3-4.5*t],
    calm ? [10.5-4*t,2-3*t,z] : [14-6*t*t,4.65-7.2*t,z],
    0.68, [[-0.86,N],[0,B],[0.11,T],[0.89,i%3===1?N:V],[1,N]],0.21,0.65,stamp=>{
      for(let j=0;j<7;j++) stamp(0.43+j*0.028,0.47,0.008,0.23,N,0.018,0.023);
    });
}
plume('Throat',[2,-2,-0.8],[6.8,1.9],[7.6,6.25,-0.8],1.48,[[-0.94,N],[-0.72,P],[0,R],[0.36,F],[1,P]],0.8);
plume('Breast',[2.7,-1.3,0],[7.35,2.8],[7.45,5.95,0.1],0.93,[[-0.93,N],[-0.81,Y],[0,W],[0.35,Y],[1,R]],0.48);
plume('Bill keel',[6.6,5.48,0.5],[9.7,5.05],[11.68,6.62,0.55],0.36,[[-0.76,N],[0,P],[1,N]],0.2);
plume('Bill',[6.4,5.57,0.81],[9.2,6.43],[11.68,6.62,0.81],0.47,[[-0.87,N],[0,N],[0.61,R],[0.78,W],[1,N]],0.25,0.82);
dome('Crown',6.88,5.43,1.09,1.44,1.20,0.4,N);
plume('Nostril',[8.52,6,1.1],[8.63,6.09],[9.09,6.17,1.1],0.055,[[0,N],[1,N]]);
for (let i=0;i<4;i++) {
  const z=1.55+i*0.22;
  plume('Topknot '+i,[7.23,5.92-i*0.075,z],[6-i*0.43,7.5-i*0.21],
    calm ? [3.3,6.5-i*0.32,z] : [6.43-i*0.91,10.4-i*0.55,z],
    0.44, [[-0.9,N],[0,i%2?R:P],[0.77,i%2?F:R],[1,N]],0.19);
}
plume('Mask',[4.52,6.38,2.7],[6.9,6.47],[8.32,5.6,2.7],0.72,[[-0.68,N],[0,N],[0.78,B],[1,T]],0.24,0.65,stamp=>{
  for(let j=0;j<6;j++) stamp(0.16+0.063*j,0.36,0.029,0.12+0.02*j,T,0.018,0.025);
});
plume('Cheek',[4.55,3.1,3.02],[6.15,4.98],[7.34,5.69,3.02],0.48,[[-0.85,P],[0,R],[0.67,F],[1,W]]);
dome('Socket',7.15,5.69,3.3,0.62,0.62,0.16,N);
dome('Rim',7.15,5.69,3.47,0.52,0.52,0.07,Y);
dome('Iris',7.15,5.69,3.55,0.44,0.44,0.11,W);
dome('Pupil',7.25,5.71,3.67,0.29,0.29,0.09,N);
dome('Spark',7.34,5.82,3.77,0.072,0.072,0.02,W);
for (let i=0;i<11;i++) {
  const t=i/10;
  const z=3.4+0.35*i;
  plume('Near wing '+i,[5.76-t,3.36-t*1.6,z], [2.5-3*t,calm?4.55-3*t:4.9-4.8*t],
    calm ? [-1,5.4-t*5,z] : [4.4-12.4*t+5*t*t,10.5-10.9*t,z],
    0.66,[[-0.93,N],[-0.71,i%3?T:W],[0,i%3?B:R],[0.065,N],[0.85,i%3?N:P],[1,N]],0.28,0.65,stamp=>{
      const hub=0.63+0.06*cos(0.8*i);
      stamp(hub,-0.39,0.112,0.28,N);
      stamp(hub+0.025,-0.39,0.072,0.22,i%3?T:Y,0.036);
      stamp(hub+0.044,-0.39,0.041,0.146,N,0.055);
      for(let j=0;j<5;j++) stamp(hub-0.144-j*0.032,-0.38,0.009,0.18-0.025*j,i%3?T:Y,0.018,0.02);
    });
}
for (let i=0;i<8;i++) {
  const t=i/7, z=7+i*0.27;
  plume('Shoulder '+i,[6.4-0.8*t,3.25-1.66*t,z],[4.71-0.8*t,3.25-2.2*t],
    [4.73-4.32*t,5.68-6.18*t,z],0.44,[[-0.9,N],[-0.68,Y],[0,R],[0.71,P],[1,N]],0.21,0.79);
}
