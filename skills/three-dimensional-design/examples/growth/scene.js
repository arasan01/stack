import {Vector} from 'mathutils';
const scene=C.scene;
scene.render.engine='CYCLES'; scene.cycles.device='CPU'; scene.cycles.samples=params.samples||24;
scene.cycles.use_denoising=true; scene.cycles.max_bounces=4;
scene.unit_settings.system='METRIC'; scene.unit_settings.scale_length=.05;
scene.view_settings.look='AgX - Medium High Contrast';
scene.world=D.worlds.new('Rainforest skylight'); scene.world.color=[.13,.2,.24];
const {sin,cos,PI,pow,sqrt,min,max,exp}=Math, tau=2*PI;
const add=(a,b)=>a.map((x,i)=>x+b[i]), mul=(a,s)=>a.map(x=>x*s), sub=(a,b)=>add(a,mul(b,-1));
const unit=a=>mul(a,1/Math.hypot(...a)), cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const polar=(a,r,z=0)=>[cos(a)*r,sin(a)*r,z];
function link(name,data){const o=D.objects.new(name,data); scene.collection.objects.link(o); return o;}
function pigment(name,low,high,scale=8,rough=.46,glow=0){
  const m=D.materials.new(name);m.use_nodes=true;m.diffuse_color=[...high,1];
  const tree=m.node_tree, p=tree.nodes.get('Principled BSDF');
  const node=(type,x,y)=>{const n=tree.nodes.new('ShaderNode'+type);n.location=[x,y];return n;};
  const coord=node('TexCoord',-900,70), noise=node('TexNoise',-680,70), ramp=node('ValToRGB',-450,65), bump=node('Bump',-200,-230);
  noise.inputs['Scale'].default_value=scale; noise.inputs['Detail'].default_value=4;
  const stops=ramp.color_ramp.elements;
  stops[0].position=.31;stops[0].color=[...low,1]; stops[1].position=.72; stops[1].color=[...high,1];
  const wire=(a,b)=>tree.links.new(a,b);
  wire(coord.outputs['Object'],noise.inputs[0]);wire(noise.outputs[0],ramp.inputs[0]);wire(ramp.outputs[0],p.inputs['Base Color']);
  bump.inputs['Strength'].default_value=.22; bump.inputs['Distance'].default_value=.009;
  wire(noise.outputs[0],bump.inputs['Height']); wire(bump.outputs[0],p.inputs['Normal']);
  p.inputs['Roughness'].default_value=rough;
  if(glow){wire(ramp.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=glow;}
  return m;
}
const leaf=pigment('Peacock wax',[.003,.028,.018],[.033,.207,.12]), fresh=pigment('Lime buds',[.055,.157,.016],[.39,.57,.086]);
const bark=pigment('Climbing root',[.026,.013,.01],[.23,.105,.032]), cane=pigment('Cambium',[.012,.053,.025],[.172,.29,.05]);
const rim=pigment('Flaxen sutures',[.41,.145,.012],[.98,.67,.11],15), red=pigment('Opening pericarp',[.29,.006,.011],[.95,.09,.013],13,.36), orange=pigment('Thin husk',[.79,.042,.003],[1,.38,.012],18,.38,.15);
const kernel=pigment('Honeyed pulp',[1,.28,.006],[1,.85,.15],18,.24,.48), dark=pigment('Umber beaks',[.037,.007,.005],[.27,.025,.012]);
const stone=pigment('Basalt',[.005,.009,.01],[.075,.063,.049],4,.84), moss=pigment('Lichen',[.017,.04,.004],[.22,.31,.024],16,.82);
const clay=params.clay?pigment('Clay',[.54,.48,.37],[.54,.48,.37]):null;
let attachment;
function patch(name,mat,n,m,point,closed=false,thickness=0){
  const v=[],f=[],w=closed?m:m+1;
  for(let i=0;i<=n;i++)for(let j=0;j<w;j++){
    const position=point(i/n,j/m);
    v.push(attachment?sub(position,attachment.origin):position);
    if(i&&j<m){const k=i*w+j,l=i*w+(j+1)%w;f.push([k-w,l-w,l,k]);}
  }
  if(closed){f.push(Array.from({length:w},(_,j)=>w-1-j),Array.from({length:w},(_,j)=>n*w+j));}
  const d=D.meshes.new(name);
  d.from_pydata(v,[],f);
  d.materials.append(clay||mat);
  d.polygons.foreach_set('use_smooth',new Array(f.length).fill(true));d.update();
  const o=link(name,d);if(thickness)o.modifiers.new('Blade thickness','SOLIDIFY').thickness=thickness;
  if(attachment)o.parent=attachment.object;
  return o;
}
function tendon(name,mat,path,r,n=32,m=9){
  let side,axis,p,t0;
  patch(name,mat,n,m,(t,u)=>{
    if(t!==t0){t0=t;p=path(t);const dir=unit(sub(path(min(1,t+.001)),path(max(0,t-.001))));
      side=unit(cross(axis||[0,1,0],dir));axis=cross(dir,side);}
    return add(p,mul(add(mul(side,cos(tau*u)),mul(axis,sin(tau*u))),r(t)));
  },true);
}
function blade(name,o,a,len,width,lift,fall,mat,twist){
  const at=(t,s)=>{
    const b=a+twist*t, w=width*pow(.0001+sin(PI*t),.72)*(1.26-.54*t), q=t+.035*sin(tau*t);
    const z=lift*sin(1.69*q)-fall*q*q+w*(.38*s*s+.065*cos(5*PI*s)+.17*s*sin(8*t+a));
    return add(add(o,polar(a+twist*.48*t,len*q,z)),polar(b+PI*.5,w*s));
  };
  patch(name,mat,30,24,(t,u)=>at(t,u*2-1),false,.006);
  tendon(name+' • midrib',mat===leaf?cane:fresh,t=>at(t,0),t=>.007+.057*width*(1-t));
  for(const s of [-1,1])tendon(name+' • edge',mat===leaf?cane:rim,t=>at(t,s),t=>.005,28,5);
}
const foot=[-1.17,.07,.21];
const trunk=t=>add(foot,[-.53*sin(PI*t)+.62*t*t,.18*sin(tau*t),3.15*t+.47*sin(t*PI)]);
for(let i=0;i<11;i++){
  const a=i*2.4;
  tendon('Aerial buttress '+i,i%3?bark:cane,t=>add(trunk((1-t)**2*(.39+.17*sin(i))),polar(a+.38*sin(4*t),.41*sin(1.89*t)+t*t*(.44+.8*(.5+.5*cos(a))),.25*sin(PI*t)-.49*t**5)),t=>.012+.149*(1-t)*(1-(1-t)**10),32,12);
  if(i<8)blade('Shield '+i,trunk(.053+.048*i),a+.61,1.44+.47*cos(i*3),.16+.11*(1+sin(i)),.75+.4*cos(i),.97+.29*sin(i),leaf,.64*sin(i));
}
const crown=trunk(1);
const count=8, age=i=>1-i/count, size=i=>(.16+.84*age(i)**.71)*(i>=4?(params.tipScale??1):1);
const load=params.study?0:(params.load??1);
const nodes=[crown];let slope=.62;
for(let j=0;j<160;j++){
  const t=j/160;
  let moment=0;
  for(let i=0;i<count;i++)moment+=max(0,(i+.6)/count-t)*size(i)**3;
  slope-=(1.07+load*1.61*moment/(1-.75*t)**3+20*max(0,t-.78))/160;
  nodes.push(add(nodes[j],[.031*cos(slope),.011*cos(6*t+.24),.031*sin(slope)]));
}
const arch=t=>{const x=t*160,j=min(159,Math.floor(x));return add(nodes[j],mul(sub(nodes[j+1],nodes[j]),x-j));};
tendon('Rhizome to rachis',cane,t=>t<.5?trunk(2*t):arch(2*t-1),t=>t<.5?.128+.23*(1-2*t)**3:.02+.108*(2-2*t)**.82,224,24);
function fruit(i,o,s,a){
  const name='Capsule '+(i+1), w=.404*s, h=1.21*s;
  const opening=max(0,(age(i)-.36)/.64);
  const neck=t=>add(o,polar(a,.8*s*sin(1.67*t),-(.72+.185*cos(PI*i)*(1-i/count))*s*t**1.72));
  tendon(name+' • pedicel',cane,neck,t=>s*(.039+.055*(1-t)**5+.053*t**7));
  const at=(t,b,r)=>add(add(neck(1),polar(a,-.13*s*t*t,-h*t)),polar(b,r));
  const rad=t=>w*pow(.0001+sin(PI*t),.69)*(.69+.57*t);
  patch(name+' • flesh',i<5?kernel:fresh,38,36,(t,u)=>at(t,-tau*u,rad(t)*.87),true);
  for(let k=0;k<5;k++){
    const valve=(t,v)=>{
      const spread=opening*(1+.55*cos(k*tau/5+i));
      const b=a+tau*k/5-t*.78+PI/5*v*(1-.56*opening*sin(PI*t))*(1-opening*t**6);
      const radius=rad(t)*(1.14-.2*v*v)+s*(.022*(1-t**6)+.48*spread*t**6);
      return add(at(t,b,radius),[0,0,-s*(.14+opening*(.18+.1*sin(k*3+i))-.19*spread**2)*t**6]);
    };
    patch(name+' • valve '+k,i>4?fresh:i>2?orange:red,30,12,(t,u)=>valve(t,2*u-1),false,.009*s);
    tendon(name+' • keel',i>4?cane:orange,t=>valve(t,0),t=>s*(.007+.011*(1-t)),30,6);
    for(const v of [-1,1])tendon(name+' • seam',rim,t=>valve(t,v),t=>s*.006,24,5);
    if(!opening)continue;
    const style=t=>at(.988+(.34+.14*opening+.086*cos(k*2))*t,a+k*tau/5+.7*t,s*(.013+.13*t*t));
    tendon(name+' • style',dark,style,t=>s*(.011-.005*t),16,6);
    tendon(name+' • pollen',rim,t=>style(.93+.09*t),t=>s*(.006+.018*sin(PI*t)),8,7);
  }
}
for(let i=0;i<count;i++){
  const t=(i+.6)/count,o=arch(t),a=(i%2?1:-1)*1.54+.12*sin(i)-(i===7?1.34:0),s=size(i);
  const object=link('Hang '+(i+1),null);
  object.location=o;
  object.empty_display_size=.1;
  attachment={object,origin:o};
  fruit(i,o,s,a);
  attachment=null;
  blade('Crown sail '+i,o,a-.84+.22*sin(i*5),1.17*s,.255*s,(1.7+.4*sin(i*4))*s,.79*s,i<4?leaf:fresh,.62);
}
function bud(name,o,a,s){
  const coil=t=>{
    const v=max(0,t-.48)*14,r=.36- .31*v/7.28;
    return add(o,polar(a,s*(1.93*min(t,.48)+.36-r*cos(v)),s*(2.5*min(t,.48)+r*sin(v))));
  };
  tendon(name,cane,coil,t=>s*(.082-.056*t),74);
  for(let i=0;i<9;i++)blade(name+' • pinna',coil(.16+.043*i),a+(i%2?1:-1)*1.22,s*(.55-.046*i),s*(.092-.007*i),s*(.62-.047*i),s*(.28-.016*i),i<5?leaf:fresh,.23);
}
bud('Daughter',trunk(.3),3.19,1.18);bud('Spur',trunk(.157),1.42,1.55);
patch('Volcanic shelf',stone,50,112,(t,u)=>{
  const b=tau*u,r=2.13*sin(PI*t)**.71*(1+.06*sin(5*b+3*t)+.045*cos(11*b-5*t));
  return add(foot,polar(b,r,-1.17-1.29*cos(PI*t)+.058*sin(r*7+b*4)*r));
},true);
for(let i=0;i<52;i++){
  const b=2.4*i,r=.23+1.44*sqrt(i/52),z=-1.17+1.29*sqrt(1-(r/2.13)**2.82)+.058*sin(r*7+b*4)*r;
  const center=add(foot,polar(b,r,z-.1)),size=.21+.123*(1+sin(i*4));
  patch('Moss cushion '+i,moss,14,26,(t,u)=>add(center,polar(tau*u,size*sin(PI*t)*(.92+.16*sin(37*u+i)),-size*(.46+.07*sin(54*t+tau*u*5))*cos(PI*t))),true);
  const v=[],f=[];
  for(let k=0;k<180;k++){
    const a=2.399*k, rho=sqrt(k/180), len=.03+.078*(1+sin(a*28+i));
    const base=add(center,polar(a,size*rho,size*(.4-.42*rho*rho)));
    const idx=v.length;
    v.push(add(base,polar(a-.78,.019)),add(base,polar(a+.78,.019)),add(base,polar(a,.038,len)));
    f.push([idx,idx+1,idx+2]);
  }
  const d=D.meshes.new('Moss pile');d.from_pydata(v,[],f);d.materials.append(clay||moss);d.update();link('Moss pile '+i,d);
}
if(!params.clay&&!params.isolate){
  const mist=pigment('Distant gorge',[.003,.013,.021],[.041,.155,.13],.24,.9,.52);
  const haze=pigment('Sunlit understorey',[.002,.018,.012],[.087,.179,.037],1.2,.9,.25);
  const sun=pigment('Breaks in foliage',[.028,.112,.092],[.58,.72,.23],1,.9,.72);
  patch('Mountain',mist,24,24,(t,u)=>[(u-.5)*60,17+2*sin(8*u+4*t),40*t-20]);
  for(let i=0;i<21;i++){
    const origin=[(i%7-3)*3.2+sin(i*4),7+4*(i%3),-6];
    const axis=t=>add(origin,[t*(3*sin(6*i)+1)+.73*sin(6*t+i),.53*cos(i+3*t),17*t]);
    tendon('Tree '+i,i%3?mist:stone,axis,t=>(.21+.24*(1+cos(i)))*(1-t*.57),16,9);
    for(let j=0;j<7;j++){
      const start=axis(.24+.064*j+.15*cos(i*6.54+j*32)),a=i*1.7+j*2.4,span=.91+.94*(1+cos(7*i+j));
      patch('Canopy',j%3?haze:mist,7,10,(t,u)=>add(add(start,polar(a,span*t,t*(1.9+1.62*sin(i*7+j)-t))),polar(a+PI/2,.59*sin(t*PI)*cos(u*tau),.69*sin(t*PI)*sin(u*tau))),true);
      if(i%3&&j>3)for(let k=0;k<4;k++){
        const p=add(start,polar(k*2.4,1.2+.7*sin(i*9+k),.78*cos(j*3+k*2)));
        const r=.04+.095*(1+cos(i+k*5+j));
        patch('Skylight gap',sun,5,8,(t,u)=>add(p,polar(tau*u,r*sin(PI*t),-r*cos(PI*t))),true);
      }
    }
  }
}
function aim(o,p){o.rotation_euler=Vector(p).sub(o.location).to_track_quat('-Z','Y').to_euler();}
function light(name,loc,energy,size,color){const l=link(name,D.lights.new(name,'AREA'));l.location=loc;l.data.energy=energy;l.data.size=size;l.data.color=color;aim(l,[0,0,2]);}
light('Break in the canopy',[-3,2,7],1320,2.5,[1,.86,.55]);light('East sky',[4,-4,6],610,4,[.72,.9,1]);light('Reflected earth',[-4,-4,2],140,5,[1,.68,.44]);
const camera=link('Understorey',D.cameras.new('Understorey'));
camera.location=params.eye||[1.09,-15,4.48];camera.data.lens=params.lens||64;
aim(camera,params.target||[.31,0,2.58]);scene.camera=camera;
camera.data.dof.use_dof=!params.clay&&!params.isolate;
camera.data.dof.focus_distance=15.02;camera.data.dof.aperture_fstop=.127;
