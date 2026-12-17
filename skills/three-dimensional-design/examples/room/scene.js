import { Vector } from 'mathutils';

const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.device = 'CPU';
scene.cycles.samples = 18;
scene.cycles.max_bounces = 5;
scene.cycles.use_denoising = true;
scene.view_settings.look = 'AgX - Medium High Contrast';
scene.world = D.worlds.new('Blue hour');
scene.world.color = [.04, .06, .13];

function paint(name, rgb, glow = 0) {
  const mat = D.materials.new(name);
  mat.use_nodes = true;
  mat.diffuse_color = [...rgb, 1];
  const inputs = mat.node_tree.nodes.get('Principled BSDF').inputs;
  inputs.get('Base Color').default_value = mat.diffuse_color;
  inputs.get('Roughness').default_value = .58;
  if (glow) {
    inputs.get('Emission Color').default_value = mat.diffuse_color;
    inputs.get('Emission Strength').default_value = glow;
  }
  return mat;
}
const night = paint('Midnight', [.048,.058,.13],.27);
const teal = paint('Petrol plaster', [.047,.21,.25]);
const ink = paint('Prussian blue', [.008,.032,.065]);
const sash = paint('Sea green', [.14,.39,.39]);
const maple = paint('Maple', [.67,.34,.14]);
const oak = paint('Oiled oak', [.35,.14,.063]);
const walnut = paint('Walnut', [.14,.052,.027]);
const brass = paint('Ochre', [.91,.47,.068]);
const red = paint('Vermilion', [.84,.067,.026]);
const coral = paint('Persimmon', [1,.23,.07]);
const ivory = paint('Rag paper', [.96,.84,.63]);
const linen = paint('Linen', [.65,.5,.29]);
const rug = paint('Indigo wool', [.035,.11,.17]);
const sky = paint('Dusk', [.064,.28,.74], 1.8);
const moon = paint('Moon', [.63,.88,1], 4);
const windows = paint('Apartment lights', [1,.61,.17], 5);
const bulb = paint('Diffuser', [1,.61,.17], 9);
const pi = Math.PI;

function place(name, data, at) {
  const ob = D.objects.new(name, data);
  scene.collection.objects.link(ob);
  ob.location = at;
  return ob;
}
function solid(name, mat, at, verts, faces, bevel) {
  const mesh = D.meshes.new(name);
  mesh.from_pydata(verts, [], faces);
  mesh.update();
  mesh.materials.append(mat);
  const ob = place(name, mesh, at);
  if (bevel) {
    const edge = ob.modifiers.new('Soft edges', 'BEVEL');
    edge.width = bevel;
    edge.segments = 3;
    edge.harden_normals = true;
  }
  return ob;
}
function box(name, mat, at, size, bevel = .012, angle = 0) {
  const [x,y,z] = size.map(v => v / 2);
  const verts = [-z,z].flatMap(h => [[-x,-y,h],[x,-y,h],[x,y,h],[-x,y,h]]);
  const ob = solid(name, mat, at, verts, [[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]], bevel);
  ob.rotation_euler.z = angle;
  return ob;
}
function round(name, mat, at, r, h, top = r, bevel = .004) {
  const ring = Array.from({length:40}, (_,i) => i);
  const verts = [r,top].flatMap((a,j) => ring.map(i => [a*Math.cos(i*pi/20),a*Math.sin(i*pi/20),(j-.5)*h]));
  const sides = ring.map(i => [i,(i+1)%40,(i+1)%40+40,i+40]);
  return solid(name, mat, at, verts, [[...ring].reverse(),ring.map(i => i+40),...sides], bevel);
}
function rod(name, mat, a, b, r) {
  const d = Vector(b).sub(Vector(a));
  const ob = round(name, mat, a.map((v,i) => (v+b[i])/2),r,d.length);
  ob.rotation_euler = d.to_track_quat('Z','Y').to_euler();
  return ob;
}
function aim(ob, target) {
  ob.rotation_euler = Vector(target).sub(ob.location).to_track_quat('-Z','Y').to_euler();
}
function light(name, at, target, size, watts, color) {
  const data = D.lights.new(name,'AREA');
  data.shape = 'DISK';
  data.size = size;
  data.energy = watts;
  data.color = color;
  aim(place(name, data, at),target);
  return data;
}
const camera = place('Cutaway',D.cameras.new('Cutaway'),[5.8,-10,6.86]);
camera.data.type = 'ORTHO';
camera.data.ortho_scale = 8.04;
aim(camera,[0,0,1.38]);
scene.camera = camera;

box('Stage', night,[0,0,-.35],[100,100,.1]);
box('Plinth', ink,[0,0,-.18],[4.84,3.84,.24],.065);
box('Edge binding', maple,[0,0,-.085],[4.83,3.83,.045]);
for (let i=0;i<16;i++) {
  box('Floorboard', [oak,walnut,oak,oak][i%4],[0,(i-7.5)*.235,-.034],[4.77,.232,.068],.006);
}
box('Print wall', teal,[0,1.8,1.55],[4.8,.16,3.1]);
box('Window wall', teal,[-2.32,0,1.55],[.16,3.6,3.1]);
for (const z of [.105,.86,3.1]) {
  const mat = z === .86 ? sash : ink;
  const h = z === .105 ? .21 : .086;
  box('Back trim',mat,[0,1.79,z],[4.86,.225,h]);
  box('Side trim',mat,[-2.31,-.099,z],[.225,3.582,h]);
}
for (const [x,y] of [[-2.31,-1.8],[-2.3,1.78],[2.32,1.78]]) {
  box('Corner post',ink,[x,y,1.55],[.21,.22,3.1]);
}
box('Blue glass',sky,[-2.23,-.18,1.88],[.04,2.16,1.66]);
rod('Moon',moon,[-2.21,-.058,2.266],[-2.197,-.058,2.266],.155);
for (let i=0;i<16;i++) {
  const y = -1.18+i*.131;
  const h = .18+.21*Math.sin(i*7)**2 + (i%4)*.067;
  box('Rooftop',rug,[-2.195,y,1.05+h/2],[.02,.134,h],0);
  if (i%3) box('Lit window',windows,[-2.18,y,1+h],[.01,.043,.06],0);
}
for (const y of [-1.26,-.54,.18,.9]) box('Mullion', ink,[-2.14,y,1.88],[.1,.058,1.72]);
for (const z of [1.05,1.95,2.71]) box('Crossbar', ink,[-2.14,-.18,z],[.1,2.23,.062]);
box('Window ledge', maple,[-2.08,-.18,1.02],[.34,2.38,.095]);
for (let i=0;i<3;i++) box('Blind', oak,[-2.06,-.18,2.8-i*.065],[.14,2.36,.046]);

const leaf = paint('Jade', [.087,.41,.18]);
const lime = paint('New growth', [.32,.61,.17]);
round('Clay pot',coral,[-2.02,.606,1.206],.107,.274,.16);
round('Lip',red,[-2.02,.606,1.317],.17,.057);
round('Soil',walnut,[-2.02,.606,1.35],.142,.01);
for (let i=0;i<13;i++) {
  const a = i*2.4;
  const w = .09+.18*(i%5)/4;
  const dx = .1+w*Math.cos(a), dy = w*Math.sin(a);
  const dz = .16+.31*(1-i/13);
  const stem = [-2.02,.606,1.34];
  const tip = [stem[0]+dx,stem[1]+dy,stem[2]+dz];
  rod('Stem',leaf,stem,tip,.008);
  const verts = [[0,0,-.18],[-.072,0,0],[0,.039,.18],[.072,0,0],[0,-.038,0],[0,.016,0]];
  const blade = solid('Leaf',i%3 ? leaf : lime,tip,verts,[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[1,0,5],[2,1,5],[3,2,5],[0,3,5]],.009);
  blade.rotation_euler = Vector([dx,dy,dz*.48]).to_track_quat('Z','Y').to_euler();
}

box('Runner',rug,[.02,-.45,.018],[2.83,2.05,.036],.016);
for (const side of [-1,1]) {
  for (const d of [1.12,1.21,1.27]) box('Woven stripe',d===1.12 ? coral : linen,[.02+side*d,-.45,.037],[d===1.12 ? .085 : .032,2.04,.004],0);
  for (let i=0;i<24;i++) box('Fringe',linen,[.02+side*1.45,-1.43+i*.085,.013],[.1,.023,.013],.004);
}
box('Worktop',maple,[.39,1.08,.94],[3.5,1.11,.115],.035);
for (const x of [-1.14,1.9]) {
  for (const y of [.66,1.47]) box('Leg',walnut,[x,y,.44],[.118,.118,.88]);
  box('Stretcher',oak,[x,1.07,.22],[.09,.84,.11]);
}
box('Apron',oak,[.39,.67,.815],[3.09,.1,.14]);
box('Flat files',walnut,[1.36,1.08,.427],[.91,.88,.814],.03);
for(let i=0;i<5;i++) {
  const z = .13+i*.15;
  box('Drawer',oak,[1.36,.61,z],[.856,.07,.135]);
  box('Drawer pull',brass,[1.36,.55,z],[.2,.06,.035]);
}

function impression(x, y, z, color, flat) {
  const at = (u,v,d) => flat ? [x+u,y+v,z+d] : [x+u,y-d,z+v];
  const rect = (name,mat,u,v,w,h,layer) => {
    const depth = layer ? .001 : .006;
    const offset = layer ? .003 + (layer-.5)*depth : 0;
    box(name,mat,at(u,v,offset),flat ? [w,h,depth] : [w,depth,h],0);
  };
  rect('Deckle',ivory,0,0,.58,.74,0);
  rect('First pass',color,0,.02,.474,.574,1);
  rod('Sun',brass,at(.06,.095,.004),at(.06,.095,.005),.125);
  rod('Hill',sash,at(-.075,-.099,.005),at(-.075,-.099,.006),.149);
  rod('Hill',ink,at(.094,-.13,.006),at(.094,-.13,.007),.124);
  rect('Shore',ink,0,-.2,.474,.133,5);
  rect('Reflection',ivory,.05,-.17,.148,.015,6);
  rect('Signature',red,.2,-.313,.044,.04,1);
}
const pegs = [[-1.18,2.58],[-.12,2.42],[.83,2.44],[1.76,2.55]];
let last = [-1.62,1.58,2.66];
for (const [i,[x,z]] of pegs.entries()) {
  const p = [x,1.58,z];
  rod('Drying cord',linen,last,p,.009);
  last = p;
  impression(x,1.566,z-.34,[red,teal,coral,red][i],false);
  box('Clip',maple,[x,1.535,z],[.055,.063,.152]);
}
rod('Drying cord',linen,last,[2.18,1.58,2.66],.009);
for(const x of [-1.62,2.18]) rod('Hook',brass,[x,1.58,2.66],[x,1.73,2.66],.031);
box('Cutting board',teal,[.28,1.028,1.01],[1.33,.923,.025]);
impression(.19,1.04,1.026,red,true);
rod('Roller',ink,[.575,1.15,1.077],[.866,1.15,1.077],.054);
for(const x of [.56,.881]) rod('Yoke',brass,[x,1.15,1.074],[.72,.95,1.055],.014);
const gripEnd = [.72,.69,1.055];
rod('Grip',red,[.72,.95,1.055],gripEnd,.036);
for(let i=0;i<5;i++) box('Paper stack',i%2 ? linen : ivory,[1.62,1.21,1.01+i*.021],[.655,.704,.021],.005,.05*(i%3));
for (const [x,m] of [[1.27,red],[1.58,ink]]) {
  round('Ink pot',m,[x,.679,1.078],.109,.16);
  round('Label',ivory,[x,.679,1.08],.111,.061);
  round('Lid',ink,[x,.679,1.167],.119,.04);
}

round('Base',ink,[-1.03,1.14,1.038],.208,.08);
const joint = [-1.32,1.18,1.77];
rod('Lower arm',ink,[-1.03,1.14,1.06],joint,.037);
rod('Upper arm',ink,joint,[-.52,1.04,2.04],.037);
rod('Pivot',brass,[-1.32,1.116,1.77],[-1.32,1.24,1.77],.064);
round('Socket',ink,[-.52,1.04,1.99],.087,.158);
round('Enamel shade',red,[-.52,1.04,1.801],.265,.258,.124,.018);
round('Rim',coral,[-.52,1.04,1.675],.275,.036);
round('Diffuser',bulb,[-.52,1.04,1.65],.25,.02);

const seat = [.12,-.4];
const stool = place('Stool',null,[...seat,0]);
for (let i=0;i<4;i++) {
  const a = i*pi/2+.32;
  const leg = (r,z) => [r*Math.cos(a),r*Math.sin(a),z];
  rod('Splayed leg',maple,leg(.324,.048),leg(.211,.576),.042).parent = stool;
  if (i<2) rod('Brace',oak,leg(.286,.24),leg(-.286,.24),.026).parent = stool;
}
round('Bentwood',walnut,[0,0,.58],.343,.082).parent = stool;
round('Red stool',red,[0,0,.651],.358,.12,.353,.044).parent = stool;

box('Offcuts bin',oak,[-1.78,-1.227,.29],[.664,.57,.58],.042);
box('Bin mouth',walnut,[-1.78,-1.227,.582],[.604,.52,.016]);
for (const [i,[x,y,h]] of [[-1.97,-1.36,.51],[-1.741,-1.29,.72],[-1.57,-1.09,.38],[-1.91,-1.09,.62]].entries()) {
  round('Paper roll',i===1 ? coral : ivory,[x,y,.58+h/2],.09,h);
  round('Core',walnut,[x,y,.581+h],.056,.004);
}
for(const z of [.12,.48]) box('Bin strap',ink,[-1.78,-1.227,z],[.681,.59,.056]);

light('Cool fill',[2,-3,5],[0,0,1],5,195,[.5,.63,1]);
light('Through the glass',[-2,-.24,2.05],[1,.32,.45],1.8,83,[.22,.55,1]);
const target = params.study ? [...seat,.711] : gripEnd;
light('Task pool',[-.52,1.04,1.624],target,.39,36,[1,.43,.105]).spread = 1;
