import { Vector } from 'mathutils';

const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.device = 'CPU';
scene.cycles.samples = 12;
scene.cycles.use_denoising = true;
scene.cycles.max_bounces = 4;
scene.view_settings.view_transform = 'Standard';
scene.world = D.worlds.new('Soft fill');
scene.world.color = [0.48, 0.54, 0.61];

const {PI, cos, sin, tan, acos} = Math;
const tilt = PI / 6;
const camera = D.cameras.new('Drawing projection');
camera.type = 'ORTHO';
camera.ortho_scale = 9.25;
function place(name, data, xyz, material) {
  const ob = D.objects.new(name, data);
  scene.collection.objects.link(ob);
  ob.location = xyz;
  if (material) data.materials.append(material);
  return ob;
}
scene.camera = place('Plate', camera, [0, -16*sin(tilt), 16*cos(tilt)]);
scene.camera.rotation_euler = [tilt, 0, 0];
function softbox(name, location, size, energy) {
  const light = D.lights.new(name, 'AREA');
  light.energy = energy;
  light.shape = 'DISK';
  light.size = size;
  const ob = place(name, light, location);
  ob.rotation_euler = Vector([0,0,0]).sub(ob.location).to_track_quat('-Z','Y').to_euler();
}
softbox('Window', [-5,-3,8], 5, 740);
softbox('Edge', [5,3,6], 4, 400);

function finish(name, rgb, metal, roughness) {
  const mat = D.materials.new(name);
  mat.diffuse_color = [...rgb, 1];
  mat.use_nodes = true;
  const tree = mat.node_tree;
  if (metal === undefined) {
    const ink = tree.nodes.new('ShaderNodeEmission');
    ink.inputs['Color'].default_value = [...rgb,1];
    tree.links.new(ink.outputs[0],tree.nodes.get('Material Output').inputs['Surface']);
  } else {
    const bsdf = tree.nodes.get('Principled BSDF');
    bsdf.inputs['Base Color'].default_value = [...rgb,1];
    bsdf.inputs['Metallic'].default_value = metal;
    bsdf.inputs['Roughness'].default_value = roughness;
  }
  return mat;
}
const paper = finish('Porcelain', [0.68,0.65,0.59], 0, 0.68);
const petrol = finish('Deep sea enamel', [0.019,0.135,0.17], 0.4, 0.31);
const orange = finish('Vermilion enamel', [0.83,0.105,0.02], 0.35, 0.31);
const nickel = finish('Turned nickel', [0.6,0.63,0.64], 0.82, 0.27);
const carbon = finish('Blackened steel', [0.028,0.044,0.055], 0.67, 0.34);
const dark = finish('Ink', [0.008,0.042,0.059]);
const warm = finish('Input ink', [0.59,0.048,0.008]);
const cold = finish('Output ink', [0.006,0.125,0.17]);

function mesh(name, xyz, verts, faces, material, bevel = 0) {
  const data = D.meshes.new(name);
  data.from_pydata(verts, [], faces);
  data.update();
  const ob = place(name,data,xyz,material);
  if (bevel) {
    const edge = ob.modifiers.new('Edge break','BEVEL');
    edge.width = bevel;
    edge.segments = 3;
    edge.harden_normals = true;
  }
  return ob;
}
mesh('Paper',[0,0,0],[[-20,-20,0],[20,-20,0],[20,20,0],[-20,20,0]],[[0,1,2,3]],paper);
function polar(r,a,z) { return [r*cos(a),r*sin(a),z]; }
function ring(name, center, bore, contour, bottom, top, material, bevel) {
  const verts = [], faces = [];
  for (const [a,r] of contour) {
    const i = verts.length, j = (i+4) % (4*contour.length);
    verts.push(polar(bore,a,bottom),polar(r,a,bottom),polar(r,a,top),polar(bore,a,top));
    for(let k=0;k<4;k++) {
      const next = (k+1)%4;
      faces.push([i+k,j+k,j+next,i+next]);
    }
  }
  return mesh(name,center,verts,faces,material,bevel);
}
function circle(r) { return Array.from({length:128}, (_,i) => [2*PI*i/128,r]); }
function teeth(n,phase) {
  const m = 0.12, pitch = n*m/2, pressure = PI/9;
  const base = pitch*cos(pressure), root = pitch-1.25*m, tip = pitch+m;
  const involute = a => tan(a)-a;
  const half = PI/(2*n) + involute(pressure) - 0.002;
  const flank = [];
  if(root < base) flank.push([half+0.006,root]);
  const start = Math.max(base,root);
  for(let step=0;step<=8;step++) {
    const r = start+(tip-start)*step/8;
    flank.push([half-involute(acos(base/r)),r]);
  }
  const contour = [];
  for(let i=0;i<n;i++) {
    const a = phase+2*PI*i/n;
    for (const [offset,r] of flank) contour.push([a-offset,r]);
    for (let j=flank.length-1;j>=0;j--) contour.push([a+flank[j][0],flank[j][1]]);
    contour.push([a+PI/n,root]);
  }
  return contour;
}
const axisY = 0.10;
const reverse = false;
const driverTeeth = 20, drivenTeeth = 40;
const ratio = drivenTeeth / driverTeeth;
const inputTurn = reverse ? PI : -PI;
const outputTurn = -inputTurn / ratio;
const inputStart = PI - inputTurn/2, outputStart = -outputTurn/2;
function gear(x, n, material, start) {
  const large = n === drivenTeeth;
  const id = large ? 'Driven' : 'Driver';
  const inner = large ? 1.95 : 0.86;
  const rim = ring(id+' rim',[x,axisY,0],inner,teeth(n,large?PI/n:0),0.1,0.55,material,0.002);
  const center = [0,0,0];
  const web = ring(id+' web',center,0.37,circle(inner+0.01),0.16,0.425,material,0);
  web.parent = rim;
  if(large) {
    for(let i=0;i<6;i++) {
      const [u,v] = polar(1.29,i*PI/3,0);
      bpy.ops.mesh.primitive_cylinder_add({vertices:64,radius:0.43,depth:1,location:[u,v,0.3]});
      const tool = C.object;
      tool.parent = rim;
      tool.name = 'Web aperture '+(i+1);
      tool.display_type = 'WIRE';
      tool.hide_render = true;
      tool.hide_set(true);
      const cut = web.modifiers.new(tool.name,'BOOLEAN');
      cut.object = tool;
      cut.operation = 'DIFFERENCE';
    }
    const edge = web.modifiers.new('Radius','BEVEL');
    edge.width = 0.023;
    edge.segments = 3;
    edge.harden_normals = true;
  }
  ring(id+' boss',center,0.32,circle(large?0.72:0.60),0.11,0.62,material,0.03).parent = rim;
  ring(id+' collar',center,0.285,circle(0.455),0.6,0.675,nickel,0.014).parent = rim;
  ring(id+' spindle',center,0.125,circle(0.282),0,0.72,carbon,0.012).parent = rim;
  ring(id+' bushing',center,0.115,circle(0.16),0.71,0.728,nickel,0.007).parent = rim;
  const dot = Array.from({length:32},(_,i) => polar(0.071,2*PI*i/32,0));
  mesh(id+' index',polar(large?2.1:0.96,start,0.551),dot,[dot.map((_,i)=>i)],paper).parent = rim;
  return rim;
}
const driver = gear(-2.4,driverTeeth,orange,inputStart);
const driven = gear(1.2,drivenTeeth,petrol,outputStart);
const rotation = driven.driver_add('rotation_euler',2).driver;
rotation.type = 'SCRIPTED';
const turn = rotation.variables.new();
turn.name = 'turn';
turn.type = 'SINGLE_PROP';
turn.targets[0].id = driver;
turn.targets[0].data_path = 'rotation_euler[2]';
rotation.expression = '-turn/'+ratio;

function sweep(x,r,start,delta,ink) {
  const dir = Math.sign(delta), end = start+delta;
  const path = [];
  const arc = end-dir*0.25/r;
  for(let i=0;i<=80;i++) path.push(polar(r+0.035,start+(arc-start)*i/80,0));
  path.push(polar(r+0.13,arc,0),polar(r,end,0),polar(r-0.13,arc,0));
  for(let i=80;i>=0;i--) path.push(polar(r-0.035,start+(arc-start)*i/80,0));
  if (dir < 0) path.reverse();
  const stroke = mesh('Sweep '+Math.round(delta*180/PI),[x,axisY,0.55],path,[path.map((_,i)=>i)],ink);
  stroke.visible_shadow = false;
  stroke.visible_diffuse = false;
  stroke.visible_glossy = false;
}
if (!params.study) {
  sweep(driver.location.x,1.76,inputStart,inputTurn,warm);
  sweep(driven.location.x,2.95,outputStart,outputTurn,cold);
}
function label(body,x,y,size,material,align='LEFT',space=1) {
  const text = D.curves.new(body,'FONT');
  text.body = body;
  text.size = size;
  text.space_character = space;
  text.align_x = align;
  text.align_y = 'CENTER';
  const ob = place(body,text,[x,y*cos(tilt)-4*sin(tilt),y*sin(tilt)+4*cos(tilt)],material);
  ob.rotation_euler = [tilt,0,0];
  ob.visible_shadow = false;
  ob.visible_diffuse = false;
  ob.visible_glossy = false;
}
label('EXTERNAL SPUR GEARS',-4.06,2.95,0.19,dark,'LEFT',1.24);
label(ratio+':1 reduction',-4.09,2.46,0.56,dark);
for (const [wheel,role,n,angle,ink] of [[driver,'INPUT',driverTeeth,inputTurn,warm],[driven,'OUTPUT',drivenTeeth,outputTurn,cold]]) {
  const x = wheel.location.x;
  label(role+'   /   '+n+' TEETH',x,-2.52,0.21,ink,'CENTER',1.13);
  label(Math.round(Math.abs(angle)*180/PI)+'°',x,-2.95,0.47,dark,'CENTER');
}
