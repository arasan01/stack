import { Vector } from 'mathutils';
const scene = C.scene;
scene.render.engine = 'CYCLES';
scene.cycles.device = 'CPU';
scene.cycles.samples = 20;
scene.cycles.use_denoising = true;
scene.cycles.max_bounces = 4;
scene.unit_settings.system = 'METRIC';
scene.unit_settings.scale_length = 0.05;
scene.view_settings.look = 'AgX - Medium High Contrast';
scene.world = D.worlds.new('Night air');
scene.world.color = [0.19,0.23,0.34];
const {sin,cos,PI,abs,min,floor} = Math;
const link = (name,data) => {
  const o = D.objects.new(name,data);
  scene.collection.objects.link(o);
  return o;
};
function mesh(name,verts,faces,mat,smooth=false) {
  const data = D.meshes.new(name);
  data.from_pydata(verts,[],faces);
  data.materials.append(mat);
  if (smooth) data.polygons.foreach_set('use_smooth',new Array(faces.length).fill(true));
  data.update();
  return link(name,data);
}
function pigment(name,rgb,grain=1) {
  const m = D.materials.new(name);
  m.use_nodes = true;
  const tree=m.node_tree;
  const surface=tree.nodes.get('Principled BSDF');
  surface.inputs['Roughness'].default_value=0.64;
  const node=(type,x,y)=>{
    const n=tree.nodes.new('ShaderNode'+type);
    n.location=[x,y]; return n;
  };
  const wire=(a,b)=>tree.links.new(a,b);
  const coords=node('TexCoord',-1100,110);
  const scale=node('VectorMath',-900,110);
  scale.operation='MULTIPLY';
  scale.inputs[1].default_value=grain===2?[10,7,0.45]:[0.65,6,10];
  wire(coords.outputs['Object'],scale.inputs[0]);
  const noise=node('TexNoise',-690,110);
  noise.inputs['Scale'].default_value=4;
  noise.inputs['Detail'].default_value=3;
  noise.inputs['Distortion'].default_value=0.48;
  wire(scale.outputs[0],noise.inputs[0]);
  const ramp=node('ValToRGB',-450,110);
  const stops=ramp.color_ramp.elements;
  stops[0].position=0.30;
  stops[0].color=[...rgb.map(v=>v*0.52),1];
  stops[1].position=0.69;
  stops[1].color=[...rgb.map(v=>v*1.45),1];
  wire(noise.outputs[0],ramp.inputs[0]);
  wire(ramp.outputs[0],surface.inputs['Base Color']);
  const bump=node('Bump',-330,-185);
  bump.inputs['Strength'].default_value=0.38;
  bump.inputs['Distance'].default_value=0.012;
  wire(noise.outputs[0],bump.inputs['Height']);
  wire(bump.outputs[0],surface.inputs['Normal']);
  return m;
}
const red=pigment('Madder lake',[0.60,0.053,0.019]);
const dark=pigment('Oxblood',[0.24,0.017,0.009]);
const cream=pigment('Chalk',[0.94,0.75,0.45]);
const gold=pigment('Orpiment',[1,0.44,0.046]);
const ink=pigment('Lampblack',[0.009,0.006,0.009]);
const blue=pigment('Midnight blue',[0.014,0.056,0.103],2);
const clay=pigment('Plain limewood',[0.66,0.54,0.39]);
const jade=pigment('Juniper',[0.025,0.235,0.174]);
const mode=params.study?'smooth':params.mode||'cut';
const mix=(a,b,t)=>a+(b-a)*t;
function sample(rows,x) {
  let j=1;
  while(j<rows.length-1 && x>rows[j][0]) j++;
  const a=rows[j-1], b=rows[j];
  const t=(x-a[0])/(b[0]-a[0]);
  return a.map((v,k)=>mix(v,b[k],t));
}
// Each station gives distance along the blank, lower and upper edges, and depth of the ridge.
function blank(name,origin,angle,base,rows,paint,tracks=12,pressure=()=>1) {
  const length=rows[rows.length-1][0], n=Math.ceil(length*20), m=tracks*6;
  const verts=[],faces=[];
  const ca=cos(angle),sa=sin(angle);
  const point=(x,z,d)=>[ca*x-sa*z,-d,sa*x+ca*z];
  for(let i=0;i<=n;i++) {
    const u=i/n,x=length*u;
    const [,lo,hi,rise]=sample(rows,x);
    const bite=.069*pressure(x);
    for(let j=0;j<=m;j++) {
      const v=j/m, a=(v-0.5)*PI;
      let r=1;
      if(mode==='cut') {
        const t=tracks*v+0.62*sin(u*4.4+v*7)+0.28*sin(v*17-u*4)+0.07*sin(u*12+v*29);
        const w=t-floor(t);
        const depth=bite*(0.57+0.43*sin(floor(t)*17+u*14));
        r-=depth*(1-abs(2*w-1)**2)*sin(PI*v);
      } else if(mode==='random') {
        const h=sin(i*14.13+j*32.29)*456.72;
        r-=bite*(h-floor(h))*sin(PI*v);
      }
      verts.push(point(x,mix(lo,hi,(1+r*sin(a))/2),base+rise*r*cos(a)));
      if(i&&j) {
        const k=verts.length-1;
        faces.push([k-m-2,k-1,k,k-m-1]);
      }
    }
  }
  const edge=[];
  for(let i=0;i<n;i++) edge.push(i*(m+1));
  for(let j=0;j<m;j++) edge.push(n*(m+1)+j);
  for(let i=n;i>0;i--) edge.push(i*(m+1)+m);
  for(let j=m;j>0;j--) edge.push(j);
  const back=edge.map(k=>verts.push([verts[k][0],base < .3 ? .015 : -base+.065,verts[k][2]])-1);
  for(let i=0;i<edge.length;i++) {
    const j=(i+1)%edge.length;
    faces.push([edge[i],back[i],back[j],edge[j]]);
  }
  faces.push(back.reverse());
  const o=mesh(name,verts,faces,params.clay?clay:paint,true);
  o.location=[origin[0],0,origin[1]];
  o.data.polygons.foreach_set('use_smooth',faces.map((_,i)=>i<n*m));
  function at(x,v,lift) {
    const i=min(n-1,floor(x*n/length)), j=min(m-1,floor(v*m));
    const a=x*n/length-i,b=v*m-j,k=i*(m+1)+j;
    const p=verts[k].map((_,axis)=>mix(mix(verts[k][axis],verts[k+m+1][axis],a),mix(verts[k+1][axis],verts[k+m+2][axis],a),b));
    p[1]-=lift;
    return p;
  }
  function stroke(label,mat,path,lift=.009) {
    if(params.clay) return;
    const vs=[],fs=[];
    const steps=32, across=12;
    let previous=[];
    for(let i=0;i<=steps;i++) {
      const [,x,v,dx,dv]=sample(path,i/steps);
      const tip=abs(dx)+abs(dv)<1e-7;
      const row=[];
      for(let j=0;j<=across;j++) {
        const f=2*j/across-1;
        row.push(tip&&j ? row[0] : vs.push(at(x+dx*f,v+dv*f,lift))-1);
        if(!i||!j) continue;
        const a=previous[j-1], b=row[j-1], c=row[j], d=previous[j];
        fs.push(a===d ? [a,b,c] : b===c ? [a,b,d] : [a,b,c,d]);
      }
      previous=row;
    }
    const mid=path[floor(path.length/2)];
    const first=path[0], last=path[path.length-1];
    if((last[1]-first[1])*mid[4] < (last[2]-first[2])*mid[3]) {
      for(const f of fs) f.reverse();
    }
    mesh(name+' | '+label,vs,fs,mat,true).parent=o;
  }
  function leaf(label,mat,x,v,dx,dv,w,h,lift=.009) {
    const path=[];
    for(let i=0;i<=20;i++) {
      const t=i/20,f=sin(t*PI)**.68;
      path.push([t,x+t*dx,v+t*dv,f*w,f*h]);
    }
    stroke(label,mat,path,lift);
  }
  function oval(label,mat,x,v,w,h,lift=.009) {
    const path=[];
    for(let i=0;i<=32;i++) {
      const a=PI*i/32;
      path.push([i/32,x-w*cos(a),v,0,h*sin(a)]);
    }
    stroke(label,mat,path,lift);
  }
  return {o,stroke,leaf,oval};
}
const sit=params.sit;
const rabbit=link('Midnight runner',null);
function carve(name,...args) {
  const part=blank(name,...args);
  part.o.parent=rabbit;
  return part;
}
carve('Far foreleg',[1.15,-0.26],sit?-1.4:-0.37,0.12,[[0,-.13,.14,.14],[.6,-.22,.17,.27],[1.17,-.14,.15,.18],[1.62,-.3,.08,.16],[1.92,-.28,-.06,.12],[2,-.21,-.14,.05]],dark,7);
carve('Far hock',[-1.45,-.12],sit?-2.05:-2.54,.11,[[0,-.13,.13,.18],[.52,-.3,.44,.32],[1.18,-.19,.21,.16],[1.5,-.28,.14,.13],[2.12,-.16,.055,.11],[2.19,-.11,-.035,.05]],dark,7);
const scut=carve('Scut',[-1.96,.13],2.63,.16,[[0,-.17,.17,.25],[.47,-.33,.36,.34],[.76,-.25,.27,.25],[1,-.02,.045,.06]],cream,8);
scut.leaf('Tick',gold,.28,.38,.57,.067,0,.028);
scut.leaf('Tick',gold,.29,.49,.4,.095,0,.023);
const ear=[[0,-.12,.1,.1],[.52,-.16,.17,.17],[1.14,-.29,.26,.26],[1.73,-.26,.35,.23],[2.1,-.1,.31,.16],[2.37,.13,.21,.05]];
const farEar=carve('Far ear',[1.61,.78],sit?1.42:2.23,.12,ear,dark,7);
farEar.leaf('Lining',red,.12,.51,2.12,-.053,0,.115);
farEar.leaf('Sliver',gold,.65,.48,1.46,-.05,0,.029,.02);
const body=carve('Arch',[-2.38,0],0,.21,[
  [0,-.31,-.06,.12],[.09,-.59,.26,.32],[.35,-.89,.66,.54],[.69,-1.04,.92,.69],
  [1.14,-1,1.08,.73],[1.74,-.71,1.15,.71],[2.26,-.58,1.12,.67],[2.93,-.63,1,.68],
  [3.36,-.54,.88,.64],[3.81,-.28,.95,.56],[4.11,.02,1.21,.52],[4.39,.14,1.29,.51],
  [4.72,.19,1.21,.46],[5.03,.36,.93,.3],[5.3,.6,.77,.11]
],red,15,x=>min(1,0.06+1.7*Math.max(0,abs(x-2.34)-0.35),.32+1.4*abs(x-4.5)));
const blade=carve('Near ear',[1.86,.88],sit?1.97:2.74,.48,ear,red,7);
const thigh=carve('Near hock',[-.79,.15],sit?-1.98:-2.78,.59,[[0,-.17,.15,.12],[.19,-.55,.49,.34],[.63,-.71,.66,.51],[.99,-.68,.63,.47],[1.36,-.47,.45,.35],[1.73,-.19,.25,.2],[2.02,-.16,.21,.16],[2.32,-.2,.16,.14],[2.74,-.15,.09,.12],[2.83,-.08,.026,.06]],red,12);
const paw=carve('Near foreleg',[.36,-.03],sit?-1.16:-.04,.59,[[0,-.1,.16,.12],[.26,-.38,.36,.32],[.56,-.53,.22,.34],[1.14,-.62,-.14,.23],[1.94,-.43,-.12,.15],[2.39,-.27,.12,.17],[2.66,-.29,.025,.14],[2.78,-.25,-.14,.055]],red,8);
rabbit.rotation_euler[1]=-.12;
blade.leaf('Lining',cream,.21,.51,2.08,-.055,0,.171);
blade.leaf('Inner stroke',dark,.34,.51,1.79,-.06,0,.090,.018);
blade.leaf('Filament',gold,.57,.54,1.36,-.09,0,.024,.027);
body.leaf('Eye surround',cream,4.015,.574,.88,-.053,0,.125,.014);
body.oval('Iris',ink,4.5,.548,.169,.095,.025);
body.oval('Amber',gold,4.5,.548,.117,.069,.035);
body.oval('Pupil',ink,4.526,.55,.083,.048,.045);
body.oval('Catchlight',cream,4.568,.571,.029,.017,.055);
body.leaf('Brow',gold,4.12,.729,.61,-.043,0,.022);
body.stroke('Bib',cream,[[0,3.28,.18,0,.003],[.25,3.82,.195,0,.092],[.52,4.3,.223,0,.113],[.77,4.85,.27,0,.103],[1,5.295,.32,0,.153]],.015);
body.stroke('Nose',ink,[[0,5.124,.702,0,.003],[.52,5.22,.61,0,.181],[1,5.3,.57,0,.34]],.027);
body.leaf('Lip',dark,4.84,.288,.423,.057,0,.023,.029);
for(let i=0;i<3;i++) body.leaf('Whisker',cream,4.14+i*.07,.395-i*.041,.54-i*.085,.018,0,.009,.021);
for(let i=0;i<5;i++) {
  body.oval('Dew',gold,.57+.121*i,.62+.04*i-.003*i*i,.052-.005*i,.019-.001*i);
}
for(const [s,d] of [[1,-.011],[-1,.013]]) {
  body.leaf('Stem',cream,2.38,.54,s*.92,.105+d,0,.012);
  for(let i=0;i<3;i++) {
    const x=2.34+s*(.41+i*.19),v=.59+.019*i;
    body.leaf('Sprig',jade,x,v,s*.13,.105,-s*.082,.01,.019);
    body.leaf('Sprig',jade,x+.05*s,v,s*.28,-.075,s*.044,.025,.019);
    body.oval('Seed',cream,x+s*.23,v+.122,.036,.016);
  }
}
for(let i=0;i<8;i++) {
  const a=i*PI/4+.17;
  body.leaf('Petal',gold,2.34+.09*cos(a),.53+.033*sin(a),.39*cos(a),.148*sin(a),-.118*sin(a),.041*cos(a),.032);
}
body.oval('Flower heart',cream,2.34,.53,.153,.056,.046);
body.oval('Flower center',ink,2.34,.53,.081,.029,.055);
for(const [part,start,len] of [[thigh,.18,1.55],[paw,.14,1.22]]) {
  for(let i=0;i<4;i++) part.leaf('Swift marks',i===0?gold:cream,start+i*.07,.28+i*.105,len-i*.19,.115,0,.032-i*.002,.012);
  for(let i=0;i<3;i++) part.leaf('Toes',dark,2.45,.33+i*.136,.27,.01,0,.024);
}
function medallion(name,x,z,r,mat,points=80) {
  const verts=[[x,-.104,z]],faces=[];
  for(let j=0;j<points;j++) {
    const a=j*2*PI/points, radius=j%2&&points<20?r*.29:r;
    verts.push([x+radius*cos(a),-.031,z+radius*sin(a)]);
    faces.push([0,j+1,1+(j+1)%points]);
  }
  const o=mesh(name,verts,faces,mat);
  o.modifiers.new('Gilt edge','SOLIDIFY').thickness=.052;
}
if(!params.clay) {
  medallion('Harvest moon',-2.45,1.54,.74,gold);
  for(const [x,z,r] of [[-3.72,1.04,.14],[-3.4,2.32,.059],[-1.16,1.81,.103],[-.78,2.45,.055],[1.62,2.4,.09],[3.4,1.69,.14],[2.91,2.24,.062],[-2.6,-2.08,.12],[-1.54,-1.79,.046],[-.4,-1.3,.15],[.51,-1.89,.068],[1.35,-1.12,.113],[3.14,-1.4,.07]]) medallion('Star',x,z,r,cream,8);
}
function slab(name,x1,x2,front,back,mat) {
  const v=[];
  for(const y of [front,back]) for(const [x,z] of [[x1,-6],[x2,-6],[x2,6],[x1,6]]) v.push([x,y,z]);
  const o=mesh(name,v,[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],mat);
  const b=o.modifiers.new('Worn arris','BEVEL'); b.width=.016; b.segments=2;
}
for(let i=-5;i<=5;i++) slab('Shutter '+i,i*1.24-.69,i*1.24+.54,.01*sin(i*16),.24,blue);
slab('Backing',-9,9,.25,.4,ink);
function aim(o,p) {o.rotation_euler=Vector(p).sub(o.location).to_track_quat('-Z','Y').to_euler();}
const light=link('Lantern',D.lights.new('Lantern','AREA'));
light.location=[-3.8,-4.2,6.7]; light.data.energy=1020; light.data.size=1.8;
light.data.color=[1,.8,.58]; aim(light,[0,0,0]);
const fill=link('Snow bounce',D.lights.new('Snow bounce','AREA'));
fill.location=[4,-6,-1.3]; fill.data.energy=128; fill.data.size=5.8;
fill.data.color=[.69,.8,1]; aim(fill,[0,0,0]);
const camera=link('Over the lintel',D.cameras.new('Over the lintel'));
camera.location=[3.2,-14.4,2.9]; camera.data.lens=62;
aim(camera,[-.11,-.34,.26]); scene.camera=camera;
