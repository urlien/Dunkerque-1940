'use strict';
const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI,S=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.3,3850);
const R=new T.WebGLRenderer({antialias:true,alpha:true});document.body.append(R.domElement);
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.outputColorSpace=T.SRGBColorSpace;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const sun=new T.DirectionalLight(0xffe6c6,2.55),sky=new T.HemisphereLight(0xeef6ff,0x5a7380,1.25),rimLight=new T.DirectionalLight(0x9ac6eb,0.72);
S.add(sun,sky,rimLight);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-180,right:180,top:150,bottom:-150,near:1,far:680});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.012;sun.shadow.bias=-.00018;
var ship;let seed=936;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const steel=0x858e91,pale=0xa2abb1,dark=0x374853,black=0x1b2b35,wood=0xc89960,white=0xfff0cc,red=0xad4635,glass=0x203c47,gold=0xd49844;
const cube=new T.BoxGeometry(),round={},stone=new T.DodecahedronGeometry(1),rim=new T.TorusGeometry(1,.102,5,20),hoop=new T.TorusGeometry(.45,.105,6,20),ball=new T.SphereGeometry(1,18,12),tmp=new T.Object3D(),p=V(),col=new T.Color(),groups=new Map();
// Flags share the scene clock in both views. Integrate unit tangents from the
// halyard so each row keeps its fabric length as the folds travel aft.
const windFlags=[];
function flag(A,B,size,type){
 let c=document.createElement('canvas');c.width=384;c.height=288;
 let ctx=c.getContext('2d'),fill=(m,x=0,y=0,w=384,h=288)=>{ctx.fillStyle=m;ctx.fillRect(x,y,w,h)};
 const W='#f2e7d0',Y='#d6af2d',R='#b12b21',N='#18315e';
 fill(W);
 if(type===0){
  ctx.translate(192,144);ctx.scale(.85,.85);ctx.fillStyle='#242123';ctx.strokeStyle='#242123';
  for(let i=0;i<4;i++){ctx.rotate(pi/2);ctx.lineWidth=9;
  let path=new Path2D('M0 16 Q-4 -80 -37 -77 Q-59 -67 -40 -52 Q-85 -41 -71 -86 Q-46 -115 -18 -89 Q-26 -115 0 -151 Q26 -115 18 -89 Q46 -115 71 -86 Q85 -41 40 -52 Q59 -67 37 -77 Q4 -80 0 16Z');ctx.fill(path);
  ctx.beginPath();ctx.moveTo(-44,-36);ctx.lineTo(44,-36);ctx.stroke()}
  fill(W,-12,-110,24,220);fill(W,-110,-12,220,24);fill(N,-6,-110,12,220);fill(N,-110,-6,220,12)}
 if(type===1){fill(Y);ctx.fillStyle='#202326';ctx.beginPath();ctx.arc(192,144,93,0,2*pi);ctx.fill()}
 if(type===2)for(let i=0;i<5;i++)for(let j=0;j<4;j++)if((i+j)%2===0)fill(N,i*77,j*72,77,72);
 if(type===3){fill(N,0,108,384,72);fill(N,116,0,69,288)}
 if(type===4){fill(Y);for(let i=0;i<4;i++)fill(R,0,i*80,384,39)}
 if(type===5){fill(N);fill(W,0,57,384,174);fill(R,0,106,384,73)}
 if(type===6){fill(N);fill(Y,0,0,192,288)}
 if(type===7){ctx.fillStyle=R;ctx.beginPath();ctx.moveTo(0,144);ctx.lineTo(192,0);ctx.lineTo(384,144);ctx.lineTo(192,288);ctx.fill()}
 if(type===8){fill('#233d79',0,0,128,288);fill('#fff0cc',128,0,128,288);fill('#ad4635',256,0,128,288)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const cols=size>2?32:16,rows=size>2?10:5;
 const g=new T.PlaneGeometry(1,1,cols,rows),pos=g.attributes.position;
 pos.setUsage(T.DynamicDrawUsage);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.95}));
 m.name=type===8?'Tricolore':type===0?'Emblem':'Signal';
 m.castShadow=m.receiveShadow=true;S.add(m);
 const phase=A[0]*.093+A[2]*.16+A[1]*.24,dx=size/cols;
 const top=V(A[0],height12(A[1]),A[2]),bottom=V(B[0],height12(B[1]),B[2]);
 const roots=Array.from({length:rows+1},(_,i)=>top.clone().lerp(bottom,i/rows));
 function wave(t){
  const gust=.79+.13*Math.sin(.48*t+phase)+.08*Math.sin(.81*t-.1*A[0]);
  const bend=.12+.15*Math.sin(.57*t-.038*A[0]);
  const flutter=t*(size>2?1.27:1.55)-phase;
  for(let j=0;j<=rows;j++){
   let {x,y,z}=roots[j],v=j/rows,k=j*(cols+1);
   pos.setXYZ(k,x,y,z);
   for(let i=1;i<=cols;i++){
    const u=(i-.5)/cols,f=6.8*u-flutter+v*(.44+.25*u);
    const sideways=bend+gust*((.28+.42*u)*Math.sin(f)+.19*u*Math.sin(2.15*f+.7*t+v));
    const drop=(type===8?.155:.265)+.074*u+.12*u*Math.cos(f-.95)+.048*Math.sin(.83*t+phase);
    const step=dx/Math.sqrt(1+sideways*sideways+drop*drop);
    x+=step;y-=step*drop;z+=step*sideways;
    pos.setXYZ(k+i,x,y,z)
   }
  }
  pos.needsUpdate=true;g.computeVertexNormals()
 }
 wave(0);g.computeBoundingSphere();g.boundingSphere.radius+=size*.7;
 windFlags.push(wave)
}
function height12(y){return y<0?.65*y:y<=10?.55*y:y<=11.94?5.5+(y-10)*2.07/1.94:y<=20?7.57+(y-11.94)*8.53/8.06:y*.96-3.1}
function mapAxis(v,k,m){
 let i=1;while(i<k.length-1&&v>k[i])i++;
 return m[i-1]+(v-k[i-1])*(m[i]-m[i-1])/(k[i]-k[i-1])
}
function fitMount(p){
 const high=trainKey==="shipB",cx=high?-25.179:-53.285;
 p.x=cx+mapAxis(p.x-cx,[-17.53,-8.34,-6.76,0,7.258],[-14.965,-5.95,-4.76,0,8.196]);
 p.y=(high?10.059:6.782)+mapAxis(p.y-(high?13.08:10),[.46,1.19,2.76,4.84,5.287],[-.712,-.434,1.002,2.7,3.101]);
 p.z=Math.sign(p.z)*mapAxis(Math.abs(p.z),[0,3.8,6,8.004],[0,3.8,5.04,6.19])
}
let trainKey="";const mounts=[];
function put(geo,x,y,z,w,h,d,c,rot){
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,0,0);
 if(rot?.isVector3)tmp.quaternion.setFromUnitVectors(V(0,1,0),rot);else if(rot)tmp.rotation.set(...rot);
 tmp.updateMatrix();let key=trainKey||(ship?'ship':'port')+(c==='lit'?'lit':'solid');if(!groups.has(key))groups.set(key,[[],[],[]]);
 let [pos,colors,idx]=groups.get(key),start=pos.length/3,att=geo.attributes.position;
 col.set(key.endsWith('lit')?white:c);
 for(let i=0;i<att.count;i++){p.fromBufferAttribute(att,i).applyMatrix4(tmp.matrix);if(trainKey)fitMount(p);else if(ship)p.y=height12(p.y);pos.push(p.x,p.y,p.z);colors.push(col.r,col.g,col.b)}
 if(geo.index)for(let k of geo.index.array)idx.push(k+start);else for(let i=0;i<att.count;i++)idx.push(start+i)
}
function box(x,y,z,w,h,d,c,r){put(cube,x,y,z,w,h,d,c,r)}
function cyl(x,y,z,r,h,c,n=16,rt=1,rot){let k=n+':'+rt;put(round[k]??=new T.CylinderGeometry(rt,1,1,n),x,y,z,r,h,r,c,rot)}
function line(a,b,r,c){let v=V(...b).sub(V(...a)),m=V(...a).addScaledVector(v,.5),h=v.length();cyl(m.x,m.y,m.z,r,h,c,6,1,v.normalize())}
const sides=[-1,1];
// Deck contours. Negative X points towards the bow.
ship=true;
// Half breadth and sheer with monotone Hermite tangents
// Frame, deck half-beam, sheer datum, breadths at 0,+3,-3,-5,-7,-9 m.
const stations=[
[-107,0.86,12.2,0,0,0,0,0,0],
[-106,1.45,12.17,0,0,0,0,0,0],
[-105,1.81,12.15,0,0.04,0,0,0,0],
[-104,2.1,12.12,0.26,0.52,0,0,0,0],
[-102,2.62,12.05,0.48,0.83,0.38,0.39,0.6,0],
[-100,3.1,11.98,0.7,1.13,0.58,0.6,0.9,0.1],
[-90,4.97,11.28,2.16,2.84,1.88,1.86,1.95,0.52],
[-80,6.95,10.87,4.09,4.95,3.81,3.68,3.3,0.89],
[-70,8.58,10.5,6.23,6.99,6.03,5.77,5,1.55],
[-60,10.11,10.24,8.34,8.94,8.22,7.89,6.88,2.82],
[-50,11.52,10.053,10.4,10.77,10.22,9.85,8.74,4.43],
[-40,12.61,10,12.11,12.34,11.94,11.55,10.49,6.3],
[-30,13.57,10,13.44,13.53,13.36,13.06,12.3,8.47],
[-20,14.34,10,14.34,14.34,14.31,14.14,13.15,8.64],
[-10,14.9,10,14.9,14.9,14.88,14.79,13.8,8.9],
[0,15.22,10,15.22,15.22,15.22,15.14,14.12,9.07],
[10,15.17,10,15.17,15.17,15.16,14.99,13.9,8.47],
[20,14.9,10,14.88,14.89,14.81,14.49,13.36,8.47],
[30,14.33,10,14.3,14.31,14.17,13.58,12,6.5],
[40,13.54,10,13.5,13.52,13.13,12.23,9.74,2.6],
[50,12.59,10,12.43,12.58,11.73,10.42,7.21,0.89],
[60,11.3,10,11.06,11.28,10.01,8.11,4.7,0.56],
[70,9.96,10,9.49,9.95,7.97,5.42,1.66,0.43],
[80,8.47,10,7.62,8.31,5.35,2.37,0.56,0],
[90,6.59,10,4.99,6.34,1.92,0.56,0.22,0],
[95,5.4,10,3.58,5.12,0.31,0.3,0.27,0],
[98,4.51,10,2.36,4.23,0,0,0,0],
[100,3.77,10,1.17,3.44,0,0,0,0],
[101,3.28,10,0.51,2.97,0,0,0,0],
[102,2.67,10,0,2.22,0,0,0,0],
[103,1.45,10,0,0.77,0,0,0,0],
[103.45,0,10,0,0,0,0,0,0]];
function loft(x,stations){
 let i=1,n=stations.length;while(i<n-1&&stations[i][0]<x)i++;
 let a=stations[i-1],b=stations[i],dx=b[0]-a[0],t=Math.min(1,Math.max(0,(x-a[0])/dx));
 return a.slice(1).map((_,index)=>{let k=index+1;
 let slope=j=>(stations[j+1][k]-stations[j][k])/(stations[j+1][0]-stations[j][0]);
 function tangent(j){if(!j)return slope(0);if(j===n-1)return slope(n-2);
 let l=slope(j-1),r=slope(j);return l*r<=0?0:2*l*r/(l+r)}
 return a[k]+(b[k]-a[k])*t*t*(3-2*t)+dx*t*(1-t)*((1-t)*tangent(i-1)-t*tangent(i))})}
function section(x){return loft(x,stations)}
function shell(x,t,s){
 const [w,h,b0,b3,d3,d5,d7,d9]=section(x);
 const y=t<0?t*9.48:height12(h*t);
 const z=loft(y,[[-9.48,0],[-9,d9],[-7,d7],[-5,d5],[-3,d3],[0,b0],[3,b3],[height12(h),w]])[0];
 const u=Math.max(t,0);
 return [Math.min(101.55+1.9*Math.sqrt(u),Math.max(-104.85-2.15*u**2.7,x)),t<0?y/.65:h*t,s*z]
}
















function quad(a,b,c,d,clr){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));put(g,0,0,0,1,1,1,clr)}
// Share vertices across frames to keep the highlights continuous.
function skin(xs,ts,point,c){
 const v=[],idx=[],g=new T.BufferGeometry(),n=ts.length;
 for(let x of xs)for(let t of ts){
 let k=v.length/3;v.push(...point(x,t));
 if(k>=n&&k%n)idx.push(k-n-1,k-1,k,k-n-1,k,k-n)}
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);put(g,0,0,0,1,1,1,c)}
const frames=Array.from({length:421},(_,i)=>-107+i*.5).concat([103.22,103.37,103.45]);
for(let s of sides){
 let P=(x,t)=>shell(x,t,s);
 // Underwater anti-fouling red hull (visible through translucent diorama sea cutaway) + boot-topping + hull topsides
 for(let [ts,c] of [[[-1,-.988,-.97,-.95,-.91,-.85,-.8,-.74,-.68,-.6,-.53,-.42,-.32,-.22,-.12],0x782c24],[[-.12,0,.048],0x272422],[[.048,.11,.21,.33,.46,.54,.59],0x57646c],[[.59,.66,.72,.78,.82,.86,.89,.92,.945,.97,.99,1],0x737e83]]){
 skin(frames,ts,P,c);
 skin([0,.25,.5,.75,1],ts,(v,t)=>{let [x,y,z]=P(-107,t);return [x-.24*(1-v*v),y,z*v]},c)}
 skin(frames,[0,1],(x,t)=>[x,section(x)[1],s*t*section(x)[0]],wood);
 for(let i=1;i<frames.length;i++){
 let a=frames[i-1],b=frames[i];
 if(b<=-11||a>=61)for(let h of [.02,.47,.95]){
 let E=x=>[x,section(x)[1]+h,s*section(x)[0]];line(E(a),E(b),h===.02?.056:.028,pale)}
 if(i%2===0&&b<103.4)for(let t of [.37,.603,.846])line(P(frames[i-2],t),P(b,t),.039,0x707c84)}
 for(let x=-107;x<103.4;x+=1.98){
 if(x>=-11&&x<61)continue;let [b,h]=section(x);line([x,h,s*b],[x,h+1,s*b],.042,pale)}
 for(let t of [.773,.315])for(let x=t>.5?-92:-77;x<(t>.5?97:102);x+=t>.5?3.15:3.88){
 if(t<.5&&x>-42&&x<63)continue;
 let a=P(x,t),d=V(...P(x+.01,t)).sub(V(...a)),v=V(...P(x,t+.01)).sub(V(...a)),normal=d.cross(v).normalize().multiplyScalar(s);
 let q=r=>V(...a).addScaledVector(normal,r).toArray();
 line(q(-.035),q(.053),.207,0x979891);line(q(.053),q(.065),.163,0x18232a)}
}
for(let s of sides){
 for(let x of [-92,-80,-70,-40,72])box(x,section(x)[1]+.3,s*(section(x)[0]-1.4),1.6,.6,.65,dark)}

// ============================================================================================
// UNDERWATER PROPULSION & STEERING (visible through Marseille translucent cutaway diorama sea!)
// Official GLB coordinates: 4 bronze 4-blade screws, angled shafts + A-brackets, large red rudder, bilge keels
// ============================================================================================
{
 const bronze=0xc89a48,shaftCol=0x9c7240,rudderRed=0x823027;
 function propeller(x,y,z,rad){
  cyl(x,y,z,.42,1.15,bronze,16,1,[0,0,pi/2]);
  put(ball,x+.62,y,z,.45,.36,.36,bronze);
  for(let k=0;k<4;k++){
   let a=k*pi/2+.35;
   put(ball,x+.05,y+rad*.55*Math.cos(a),z+rad*.55*Math.sin(a),.12,rad*.54,rad*.28,bronze,[a,.32,0]);
  }
 }
 for(let s of sides){
  // Outer shaft & propeller (X=56 -> 72.5, Z=+-6.4, codeY=-10.5 = -6.8m real)
  line([56.0,-7.8,s*4.2],[72.5,-10.5,s*6.4],.34,shaftCol);
  line([70.6,-10.2,s*6.15],[68.5,-5.8,s*7.8],.18,rudderRed); // A-bracket outer strut
  line([70.6,-10.2,s*6.15],[68.5,-5.8,s*4.2],.18,rudderRed); // A-bracket inner strut
  propeller(72.6,-10.5,s*6.4,2.15);
  // Inner shaft & propeller (X=63 -> 80.5, Z=+-3.2, codeY=-10.5 = -6.8m real)
  line([63.0,-8.2,s*2.2],[80.5,-10.5,s*3.2],.34,shaftCol);
  line([78.6,-10.2,s*3.1],[76.8,-5.5,s*4.6],.18,rudderRed);
  line([78.6,-10.2,s*3.1],[76.8,-5.5,s*1.5],.18,rudderRed);
  propeller(80.6,-10.5,s*3.2,2.15);
  // Midships anti-roll bilge keels along lower bilge turn (X=-34..+38)
  for(let x=-34;x<38;x+=6){
   let w0=shell(x,-6.24/9.48,1)[2],w1=shell(x+6,-6.24/9.48,1)[2];
   quad([x,-9.6,s*(w0-.04)],[x+6,-9.6,s*(w1-.04)],[x+6,-10.4,s*(w1+.85)],[x,-10.4,s*(w0+.85)],rudderRed);
  }
 }
 // Large semi-balanced stern rudder (official GLB X=91.5..98.5, codeY=-3.4..-13.6)
 {
  const rud=[
   [91.8,-3.6],[98.6,-3.6],[98.4,-13.4],[92.6,-13.4],[91.4,-8.2]
  ];
  for(let s of sides)for(let i=1;i<rud.length-1;i++){
   let A=[rud[0][0],rud[0][1],s*.42],B=[rud[i][0],rud[i][1],s*.42],C=[rud[i+1][0],rud[i+1][1],s*.42];
   quad(A,B,C,A,rudderRed);
  }
  for(let i=0;i<rud.length;i++){
   let a=rud[i],b=rud[(i+1)%rud.length];
   quad([a[0],a[1],-.42],[b[0],b[1],-.42],[b[0],b[1],.42],[a[0],a[1],.42],0x68241d);
  }
  cyl(95.2,-2.4,0,.45,2.6,rudderRed,16);
 }
}

// Faceted rings form sloped armour and rounded galleries.
function ring(x,y,z,a,b,n=24,f=.58){
 return Array.from({length:n},(_,i)=>{let t=2*pi*i/n,g=v=>Math.sign(v)*Math.pow(Math.abs(v),f);return [x+a*g(Math.cos(t)),y,z+b*g(Math.sin(t))]})}
function band(a,b,c,cap=false){for(let i=0;i<a.length;i++){let j=(i+1)%a.length;quad(a[i],a[j],b[j],b[i],c);if(cap&&i>0&&j)quad(b[0],b[i],b[j],b[0],c)}}
function rail(a,h=.94){
 for(let i=0;i<a.length;i++){let A=V(...a[i]),B=V(...a[(i+1)%a.length]);let at=(u,v)=>A.clone().lerp(B,u).add(V(0,v,0)).toArray();
 for(let j=0;j<A.distanceTo(B)/1.9;j++)line(at(j/Math.ceil(A.distanceTo(B)/1.9),0),at(j/Math.ceil(A.distanceTo(B)/1.9),h),.036,pale);
 for(let y of [h*.51,h])line(at(0,y),at(1,y),.033,pale)}}
function gallery(x,y,a,b){let r=ring(x,y,0,a,b);band(r,ring(x,y+.22,0,a,b),dark,true);rail(r)}
// Main battery. Local coordinates aft, up, starboard.
function battery(x,y,high){
 const pt=(a,b,c)=>[x+a,y+b,c],B=(a,b,c,w,h,d,m=steel,r)=>box(x+a,y+b,c,w,h,d,m,r),
 L=(a,b,r,m=pale)=>line(pt(...a),pt(...b),r,m),
 C=(a,b,c,r,h,m=steel,n=20)=>cyl(x+a,y+b,c,r,h,m,n);
 const gunmetal=0x656969,edge=0xa7a7a0,cloth=0x39332e;
  C(0,.35,0,6.1,.7,gunmetal,80);C(0,.69,0,6.13,.07,pale,80);C(0,.755,0,6.04,.095,black,80);
 for(let i=0;i<60;i++){let t=i*pi/30;L([6.11*Math.sin(t),.1,6.11*Math.cos(t)],[6.11*Math.sin(t),.69,6.11*Math.cos(t)],.014,edge)}
 trainKey=high?"shipB":"shipA";
 const slab=(a,b,c,d,h)=>[[a,-b],[a+.87,-d],[c-.23,-d],[c,-d+.24],[c,d-.24],[c-.23,d],[a+.87,d],[a,b]].map(([u,w])=>pt(u,h,w));
 let base=slab(-7.3,4.52,7.23,6,1.19),shoulder=slab(-6.48,4.48,7.18,5.91,3.98),top=slab(-6.19,4.32,7.06,4.61,4.83);
 band(base,shoulder,0x787c7e);band(shoulder,top,0x898e90,true);
 for(let i=0;i<8;i++){let k=(i+1)%8;line(top[i],top[k],.032,edge);line(shoulder[i],shoulder[k],.021,edge);line(base[i],shoulder[i],.032,edge)}
 for(let a of [-1.22,1.12,3.5,5.65]){L([a,4.844,-4.59],[a,4.844,4.59],.015,gunmetal);for(let z of [-4.25,-2.14,0,2.14,4.25])for(let t of [-.095,.095])C(a+t,4.846,z,.042,.022,dark,8)}
 for(let z of [-2.26,0,2.26])L([-1.22,4.841,z],[7.01,4.841,z],.014,gunmetal);
 const bead=(a,h,z,w,t,d,c)=>{let r=(v,f)=>ring(x+a,y+h+v,z,w*f,d*f,20,.36);band(r(0,1),r(t*.8,1),c);band(r(t*.8,1),r(t,.84),edge,true)};
 bead(-5.27,4.83,0,.47,.38,.54,steel);B(-5.75,5.01,0,.028,.14,.4,black);
 for(let s of sides){
 for(let a=-5;a<6.5;a+=1.02)B(a,4.91,s*4.625,.078,.15,.084,edge);
 L([-5.1,4.95,s*4.62],[6.57,4.95,s*4.62],.024);
 for(let a of [-3.6,-.65,2.35]){
 B(a,3.87,s*5.96,.52,.33,.13,steel);B(a,4.096,s*5.76,.52,.105,.43,edge,[s*.57,0,0]);
 L([a-.28,4.01,s*5.97],[a+.28,4.01,s*5.97],.061,gunmetal);
 for(let k of [-.155,0,.155])B(a+k,3.8,s*6.034,.058,.061,.03,dark)}
 C(-4.53,4.68,s*5.1,.38,.32,steel);C(-4.53,5,s*5.1,.31,.45,steel,10);C(-4.53,5.25,s*5.1,.34,.075,edge);B(-4.82,5.05,s*5.1,.07,.19,.29,glass);
 B(-5.16,3.04,s*6,.68,.67,.29,steel);B(-5.46,3.04,s*6.14,.095,.34,.23,dark);
 for(let a of [-5.47,-4.87])B(a,1.91,s*6.09,.1,1.08,.46,steel);
 cyl(x-5.17,y+1.62,s*6.31,.265,.14,gunmetal,20,1,[pi/2,0,0]);
 // Sight housings
 let cap=(h,f)=>ring(x+5.25,y+h,6.42*s,1.29*f,1.41*f,24,.23);
 band(cap(2.31,.92),cap(2.47,1),steel);band(cap(2.47,1),cap(3.92,1),steel);band(cap(3.92,1),cap(4.09,.9),pale,true);
 for(let z of [6.47,7.24]){B(3.94,3.16,s*z,.105,1.44,.68,edge);B(3.866,3.16,s*z,.06,1.27,.53,z>7?black:gunmetal)}
 cyl(x+5.25,y+3.18,s*7.85,.721,.13,pale,32,1,[pi/2,0,0]);cyl(x+5.25,y+3.18,s*7.93,.648,.075,steel,32,1,[pi/2,0,0]);
 for(let i=0;i<10;i++)B(5.25+.565*Math.sin(i*pi/5),3.18+.565*Math.cos(i*pi/5),s*7.98,.058,.058,.048,dark);
 C(5.25,4.102,s*7.1,.33,.044,gunmetal);
 let ledge=h=>ring(x-1.11,y+h,s*6.31,3.65,1.03,20,.51);
 band(ledge(1.21),ledge(1.35),steel,true);
 if(high){
 for(let a=-3.6;a<=1.5;a+=.85)L([a,1.35,s*7.28],[a,2.41,s*7.28],.036);
 for(let h of [1.71,2.05,2.4]){L([-3.6,h,s*7.28],[1.5,h,s*7.28],.032);L([1.5,h,s*7.28],[1.5,h,s*6.01],.032)}
 for(let a of [.58,1.24])L([a,.5,s*7.32],[a,1.42,s*7.32],.04);
 for(let i=0;i<4;i++)L([.58,.51+i*.285,s*7.32],[1.24,.51+i*.285,s*7.32],.042)}
 C(-1.84,1.44,s*6.66,.35,.17,gunmetal);C(-1.84,1.76,s*6.66,.13,.56);B(-1.84,2.06,s*6.66,.65,.25,.35,gunmetal);
 for(let u of [-.145,.145]){B(-1.83,1.97,s*6.66+u,.26,.56,.05,steel);L([-1.57,2.12,s*6.66+u],[-1.28,1.97,s*6.66+u],.045)}
 L([-2,2.14,s*6.66],[-3.72,2.23,s*6.66],.062,gunmetal);
 for(let a of [-2.35,-2.23,-2.12,-2.01])L([a,2.16,s*6.66],[a+.054,2.16,s*6.66],.117);
 L([-7.31,1.39,s*.28],[-6.33,4.56,s*.28],.046);
 }
 for(let i=0;i<10;i++)L([-7.31+i*.101,1.44+i*.322,-.28],[-7.31+i*.101,1.44+i*.322,.28],.032);
 // Separate tapered tubes with rolled lips and recessed bores.
 for(let z of [-2.87,-1.2,1.2,2.87]){
 let loop=(u,r)=>Array.from({length:36},(_,i)=>pt(-u,2.76+r*(Math.sin(i*pi/18)>0?2.08/1.698:1.57/1.436)*Math.sin(i*pi/18),z+r*Math.cos(i*pi/18)));
 let last=loop(8.23,.33);
 for(let [u,r,c] of [[8.34,.455,gunmetal],[8.46,.465,edge],[8.52,.42,gunmetal],[16.98,.239,0x747778],[17.04,.251,edge],[17.49,.251,0x4a525c],[17.53,.248,pale],[17.53,.165,gunmetal],[17.51,.16,edge],[16.54,.156,0x15191d]]){
 let next=loop(u,r);band(last,next,c,u===16.54);last=next}
 const boot=t=>Array.from({length:36},(_,i)=>{
 let a=i*pi/18,sv=Math.sin(a),cv=Math.cos(a),e=.34+.66*t;
 let wrinkles=.046*Math.sin(16*t+4*a+z)*Math.sin(pi*t)+.024*Math.sin(7*a)*Math.sin(pi*t);
 let v=(1.76*(1-t)**1.55+.48*t+wrinkles)*Math.sign(sv)*Math.abs(sv)**e;
 let w=(.775-.296*t+wrinkles)*Math.sign(cv)*Math.abs(cv)**e;
 return pt(-6.76-1.57*t+.292*v*(1-t),2.76+v+.19*(1-t)-.19*Math.sin(t*pi),z+w)});
 let fabric=new T.BufferGeometry(),verts=[],faces=[];
 for(let i=0;i<=18;i++){for(let q of boot(i/18))verts.push(...q);
 if(i)for(let k=0;k<36;k++){let a=36*(i-1)+k,b=36*(i-1)+(k+1)%36;faces.push(a,b,b+36,a,b+36,a+36)}}
 fabric.setAttribute('position',new T.Float32BufferAttribute(verts,3));fabric.setIndex(faces);put(fabric,0,0,0,1,1,1,0x443c35)
 }
}
// GLB reference axes, nominal separation 28.106 m
battery(-53.285,10,false);trainKey="";cyl(-25.179,11.54,0,6.1,3.08,steel,80);battery(-25.179,13.08,true);trainKey="";
rail(ring(-25.179,12.46,0,6.62,6.62,48,1));cyl(-25.179,12.46,0,6.65,.17,dark,48);
for(let s of sides){
 let z=1.09*s;
 box(-33.03,12.74,z,2.37,.91,1.92,0xb7ae94);
 for(let i=0;i<5;i++){box(-34.13+i*.55,12.76,z,.029,1,1.99,dark);box(-33.03,12.74,z-.94+i*.47,2.42,1,.031,dark)}
 for(let i=0;i<3;i++)box(-33.03,12.35+i*.39,z,2.418,.03,1.96,wood);
 for(let i=0;i<3;i++)box(-33.24,10.56+i*.25,2.55*s,2.05,.112,.13,steel)
}
function level(x,y,w,h,d,c){band(ring(x,y,0,w/2,d/2),ring(x,y+h,0,w/2,d/2),c,true)}
function director(x,y,r,w){cyl(x,y+1.55,0,r,3.1,steel,32,.92);cyl(x,y+.13,0,r+.12,.27,dark,32);box(x,y+1.5,0,.84,.61,w,pale);for(let s of sides)box(x,y+1.5,s*w/2,1.04,.84,.74,steel)}
// Midships deckhouse & solid continuous stepped aft superstructure — ZERO GAPS, grounded solidly into shelter deck (y=11.8)
// Shelter deck datum 7.57 m, boat deck 9.93 m. Recess around each secondary.
const boatY=11.94+2.36*8.06/8.53;
{
 const edges=[[2.02,7.79],[2.68,8.49],[6.47,8.49],[7.49,7.73],[8.42,7.37],[9.54,7.25],[10.56,7.37],[11.58,7.73],[12.61,8.49],[27.54,8.49]];
 const paint=0x47535f;
 for(const s of sides){
  for(let j=1;j<edges.length;j++){
   const [x,z]=edges[j-1],[u,v]=edges[j],A=[x,boatY,s*z],B=[u,boatY,s*v];
   quad(A,B,[u,boatY,0],[x,boatY,0],paint);
   quad(A,[x,11.92,s*z],[u,11.92,s*v],B,steel);
   line(A,B,.042,pale);
   const n=Math.round((u-x)/1.32),ang=-s*Math.atan2(v-z,u-x);
   for(let k=0;k<n;k++){
    const t=(k+.5)/n,X=x+t*(u-x),Z=s*(z+t*(v-z));
    box(X,13.39,Z,.702,.54,.09,pale,[0,ang,0]);
    box(X,13.39,Z+s*.039,.607,.45,.086,glass,[0,ang,0]);
    box(X,12.8,Z+s*.04,.61,.48,.074,0x717f87,[0,ang,0]);
    box(X,13.72,Z+s*.085,.76,.05,.16,steel,[0,ang,0])
   }
  }
  quad([27.54,11.94,0],[27.54,boatY,0],[27.54,boatY,s*8.49],[27.54,11.94,s*8.49],steel);
  for(let x of [14.5,23.1,26.1]){
   box(x,12.96,s*8.73,.89,2,.47,steel);box(x,13.99,s*8.73,.95,.1,.53,pale);
   for(let k=0;k<6;k++)box(x,13.22+k*.107,s*8.98,.73,.037,.061,dark);
   box(x+.25,12.79,s*9.01,.21,.05,.06,pale)
  }
  for(let x of [16.7,20.6,30.8,38.6]){
   box(x,12.08,s*9.82,.95,.28,.78,steel);
   box(x,12.24,s*9.82,.74,.08,.55,dark)
  }
  for(let i=0;i<3;i++){
   const x=13.05+i*.37;
   cyl(x,12.48,s*8.95,.164,1.08,0xad8655,10);
   for(let h of [12.12,12.76])cyl(x,h,s*8.95,.175,.044,dark,10);
   cyl(x,13.09,s*8.95,.067,.16,steel)
  }
 }
 for(let x=3;x<27;x+=1.52)box(x,boatY+.003,0,.018,.012,14.42,0x64717a)
}


// Official-calibrated 1937 raked elliptical funnel: center X=20.4m, rx=3.65m, rz=2.68m (5.36m beam vs 5.33m official), top codeY=29.1 (24.8m real)
let cap;
{
 const fx=20.4;
 const fRing=(h,rx,rz,shift=0)=>ring(fx+(h-14)*.085+shift,h,0,rx,rz,40,.92);
 band(fRing(13.8,3.75,2.78),fRing(22.6,3.52,2.62),0x525e66);
 band(fRing(22.6,3.58,2.67),fRing(23.45,3.55,2.65),0xd8dde0);
 band(fRing(23.45,3.52,2.62),fRing(24.9,3.44,2.56),0x21282e);
 const cowlLoop=(u)=>{
  let rx=3.44*(1-.34*Math.pow(u,1.7)),rz=2.56*(1-.32*Math.pow(u,1.7));
  let yF=24.9+4.2*Math.sin(u*pi*.49),yA=24.9+.6*u;
  return Array.from({length:40},(_,i)=>{
   let t=2*pi*i/40,ct=Math.cos(t),st=Math.sin(t);
   let w=(1-ct)*.5;
   let y=yA+(yF-yA)*Math.pow(w,.62);
   return [fx+(y-14)*.085+rx*ct+.22*u,y,rz*st];
  });
 };
 let prevCowl=cowlLoop(0);
 for(let step=1;step<=7;step++){
  let nextCowl=cowlLoop(step/7);
  band(prevCowl,nextCowl,step>=6?0x1b2025:0x232930);
  prevCowl=nextCowl;
 }
 cap=prevCowl;
 let innerLip=cap.map(([x,y,z])=>[fx+.85+(x-fx-.85)*.78,y-.3,z*.76]);
 band(cap,innerLip,0x111519);
 band(innerLip,innerLip.map(([x,y,z])=>[x,23.82,z]),0x101418,true);
 for(let i=0;i<12;i++){
  let a=pi*i/6,X=21.27+3.48*Math.cos(a),Z=2.62*Math.sin(a);
  cyl(X,24.37,Z,.089,1.78,dark,9);cyl(X,25.26,Z,.13,.14,steel,10)
 }
 for(let j=0;j<8;j++)box(21.4,23.82+j*.37,2.65-j*.029,.55,.051,.084,steel);
 for(let i=1;i<8;i++){
  const a=innerLip[2*i+2],b=innerLip[38-2*i];
  quad(a,b,[b[0],24,b[2]],[a[0],24,a[2]],0x444548);
  line(a,b,.031,0x666767)
 }
 line(innerLip[0],innerLip[20],.098,0x484a4c);
 for(let z of [-.32,.32])line([fx-3.75,14,z],[fx-2.95,24.4,z],.042,pale);
 for(let j=0;j<27;j++){let h=14.3+j*.37;box(fx-3.72+j*.028,h,0,.08,.045,.64,pale)}
 for(let h of [15.8,19.2,22.4])band(fRing(h,3.66-(h-14)*.018,2.72-(h-14)*.014),fRing(h+.16,3.66-(h-14)*.018,2.72-(h-14)*.014),dark);
}

// ============================================================================================
// REBUILT AFT SUPERSTRUCTURE & SCULPTURAL AFT MAST CONTROL TOWER (X = 27 -> 53.5, ZERO GAPS!)
// Solidly anchored from y = 11.7 into shelter deck; steel-blue deck plating; stepped FD002/FD003 drums
// ============================================================================================
{
 const wall=0x848d90,wallLt=0x939da1,steelDeck=0x485460,shade=0x525e66,edge=0xb0b5b2,porthole=0x172128;
 const aftPoly=(x,a,b,k=1.3)=>[[x-a,-b+k],[x-a+k,-b],[x+a-k,-b],[x+a,-b+k],[x+a,b-k],[x+a-k,b],[x-a+k,b],[x-a,b-k]];
 const aftSolid=(p,y,h,c=wall)=>{let A=p.map(([x,z])=>[x,y,z]),B=p.map(([x,z])=>[x,y+h,z]);band(A,B,c,true);band(B,A,c,true)};
 const aftDeck=(p,y,rails=true)=>{
  aftSolid(p,y-.16,.16,steelDeck);
  let a=p.map(([x,z])=>[x,y,z]);
  for(let i=0;i<a.length;i++)line(a[i],a[(i+1)%a.length],.038,edge);
  if(rails)rail(a,.84);
 };

 // 1. SOLID CONTINUOUS MAIN AFT DECKHOUSE (grounded at y=11.7 -> 16.05, spanning X=27.2..53.2 right into hangar!)
 const mainAft=[
  [27.54,-6],[41.82,-6],[48.8,-4.3],[53.2,-4.15],
  [53.2,4.15],[48.8,4.3],[41.82,6],[27.54,6]
 ];
 aftSolid(mainAft,11.7,4.35,wall);
 aftDeck(mainAft,16.1,true);

 // Porthole rows, watertight doors, inclined exterior ladders & stiffening seams on solid aft deckhouse walls
 for(let s of sides){
  let z=s*6.02;
  for(let x of [29.2,31.4,33.6,36.2,38.8,41.4]){
   for(let h of [13.2,14.9]){
    cyl(x,h,z,.17,.14,porthole,14,1,[pi/2,0,0]);put(rim,x,h,z+s*.07,.2,.2,.2,edge);
   }
  }
  // Stepped steel-deck ventilation blocks, small meteorological/spotting hut & T-shaped 1m AA rangefinders (per official photo #3/#7)
  cyl(30.4,16.82,s*4.15,.26,1.35,steel,14,.75);
  cyl(30.4,17.56,s*4.15,.38,.36,pale,14);
  line([30.4,17.64,s*3.4],[30.4,17.64,s*4.9],.13,pale);
  for(let k of [-1,1])cyl(30.4,17.64,s*(4.15+k*.77),.16,.18,dark,10,1,[pi/2,0,0]);
  // Semi-circular sponson tubs for aft twin 37mm AA mounts at official X=35.0m, Z=+-5.0m
  let tubR=ring(35.0,16.1,s*5.0,1.72,1.72,20,1);
  band(ring(35.0,11.8,s*5.0,1.55,1.55,20,1),ring(35.0,15.7,s*5.0,1.72,1.72,20,1),wall);
  band(ring(35.0,15.7,s*5.0,1.72,1.72,20,1),tubR,steelDeck,true);
  rail(tubR,.86);
  // Exterior inclined ladder from shelter deck up to aft deckhouse (X=28.2)
  ladder(30.36,11.94,s*6.49,2.23,-2.82);
  box(27.94,boatY-.095,s*6.49,.9,.19,1.12,dark);
  for(let k of sides)line([30.36,12.74,s*6.49+k*.405],[27.54,boatY+.8,s*6.49+k*.405],.038,pale);
  for(let h of [13.98,15.94])box(34.68,h,s*6.015,14.21,.047,.047,pale);
  box(40.13,16.79,s*1.85,1.04,1.38,.91,steel);box(40.13,17.52,s*1.85,1.11,.11,.99,pale);
  box(37.2,16.75,s*2.12,4.44,1.3,.63,steel);box(37.2,17.44,s*2.12,4.52,.07,.72,pale);
  for(let k=0;k<8;k++)box(35.24+k*.55,16.75,s*2.449,.48,1.19,.046,0x75848c);
  for(let x of [31.86,39.07]){box(x,16.24,s*1.13,.72,.27,.71,pale);box(x,16.39,s*1.13,.54,.055,.54,dark)}
 }
 // Centerline deckhouse equipment: observation hut (X=30.8) + stepped ventilation trunk & skylight (X=36.8)
 box(30.8,17.05,0,2.2,1.9,2.4,wallLt);box(30.8,18.08,0,2.45,.16,2.65,steelDeck);
 for(let s of sides)box(30.8,17.45,s*1.22,1.6,.48,.08,porthole);
 box(36.8,16.85,0,4.8,1.5,3.4,wall);box(36.8,17.65,0,4.95,.14,3.55,steelDeck);
 cyl(36.2,18.15,0,1.15,.95,wallLt,20);cyl(36.2,18.66,0,1.2,.1,steelDeck,20);

 // 2. SCULPTURAL AFTER MAST BASE & STEPPED TOWER (official axis X = 45.10m)
 const aftTowerBase=aftPoly(45.1,4.6,4.25,1.25);
 aftSolid(aftTowerBase,16.05,2.55,wall);
 aftDeck(aftTowerBase,18.65,true);
 for(let s of sides)for(let k=0;k<7;k++)cyl(45.1+(k-3)*.58,17.25,s*4.28,.15,.14,porthole,12,1,[pi/2,0,0]);

 // Centerline elevated circular AA tub directly aft of after mast at official X=50.25m, solidly rooted into deckhouse
 cyl(50.25,14.5,0,1.98,5.1,wall,28);
 cyl(50.25,17.08,0,2.08,.16,steelDeck,28);
 rail(ring(50.25,17.16,0,2.02,2.02,24,1),.88);

 // 3. TWO SCULPTURAL ROTATING AFT DIRECTORS (FD002 8m @ 18.65..22.0 + FD003 6m @ 22.0..24.4) + UPPER DRUM (24.4..26.5)
 const ax=45.1;
 for(let [i,h,top,r,w] of [
  [0,18.65,21.95,2.85,8.2], // FD002 OPL 8m main aft director
  [1,21.95,24.35,2.22,6.1]  // FD003 OPL 6m secondary aft director
 ]){
  cyl(ax,h+.12,0,r+.08,.24,shade,36);
  cyl(ax,(h+top)/2,0,r,top-h-.16,i===0?wall:wallLt,36,.95);
  for(let y of [h+.3,top-.38])cyl(ax,y,0,r+.025,.06,shade,36);
  cyl(ax,top-.04,0,r+.06,.08,steelDeck,36);
  let h0=h+(top-h)*.55;
  // Wide stereoscopic rangefinder arms + armoured end hoods
  line([ax+.22,h0,-w/2],[ax+.22,h0,w/2],i===0?.28:.2,edge);
  for(let s of sides){
   for(let d of [r+.12,w/2-.5])line([ax+.22,h0,s*d],[ax+.22,h0,s*(d+.14)],i?.25:.32,wall);
   box(ax+.22,h0,s*w/2,.68,.66,.42,wallLt);box(ax+.58,h0,s*w/2,.05,.36,.26,porthole);
  }
  // Aft-facing protruding optical sighting hood (faces stern!)
  let hood=aftPoly(ax+r-.15,.85,.92,.32);
  aftSolid(hood,h+.16,top-h-.34,wallLt);aftDeck(hood,top-.14,false);
  line([ax+r+.35,h0-.12,0],[ax+r+1.1,h0-.12,0],.22,steel);
  // Crisp cantilevered circular walkway gallery around each tier
  let gal=ring(ax,h+.08,0,r+.85,r+.85,28,1);
  band(ring(ax,h-.06,0,r+.85,r+.85,28,1),gal,steelDeck,true);
  rail(gal,.78);
 }
 // Upper mast drum & aft distance clock + slender tapered after mainmast + authentic French gaff spar & yardarm
 cyl(ax,25.4,0,1.72,2.1,wall,32,.92);
 let topGal=ring(ax,26.48,0,2.15,2.15,24,1);
 band(ring(ax,26.34,0,2.15,2.15,24,1),topGal,steelDeck,true);
 rail(topGal,.78);
 cyl(ax,35.0,0,.17,17.2,dark,14,.32); // tall tapered aft mast reaching codeY=43.6 (38.7m official)
 // Aft yardarm (Z=+-6.8m at codeY=36.2) + diagonal gaff spar projecting aft-upward for French tricolore!
 for(let s of sides){
  line([ax,36.2,0],[ax,36.2,s*6.8],.09,wallLt);
  line([ax,36.2,s*6.8],[ax,34.4,0],.035,dark);
  line([ax,43.5,0],[ax,36.2,s*6.8],.028,dark);
 }
 // Authentic diagonal aft gaff spar + French tricolore ensign hanging cleanly from gaff peak
 line([ax,33.8,0],[ax+5.8,39.0,0],.095,wallLt);
 line([ax,41.6,0],[ax+5.8,39.0,0],.028,dark);
 line([ax+5.8,39.0,0],[ax+5.8,36.4,0],.03,dark);
 flag([ax+5.8,38.95,0],[ax+5.8,36.5,0],4.05,8);
}
// Open-mount 37mm/50 CAIL Mle 1933 (CAD Mle 1933) twin AA gun — exact open cradle, dual recoil cylinders, no shield
function aa37(x,y,z,yaw=0){
 const c=Math.cos(yaw),sn=Math.sin(yaw);
 const pt=(u,v,w)=>[x+u*c-w*sn,y+v,z+u*sn+w*c];
 const L=(a,b,r,col)=>line(pt(...a),pt(...b),r,col);
 // Conical pedestal + base ring + triangular brace struts
 cyl(x,y+.12,z,.92,.24,dark,20);
 cyl(x,y+.58,z,.52,.82,steel,16,.65);
 for(let s of sides){
  L([-.55,.15,s*.78],[0,.92,s*.48],.065,pale);
  L([.55,.15,s*.78],[0,.92,s*.48],.065,pale);
  // Handwheels & gunner seats
  put(rim,...pt(-.18,.88,s*.74),.24,.24,.18,dark,[0,-yaw,0]);
  box(...pt(-.72,.68,s*.45),.48,.46,.34,0x4c565c,[0,-yaw,0]);
 }
 // Central trunnion cradle
 box(...pt(-.08,1.18,0),.86,.58,.96,0x737d82,[0,-yaw,0]);
 // Twin barrels + heavy lower recoil recuperators + breech ammo trays
 for(let s of sides){
  let dz=s*.26;
  L([-.35,1.42,dz],[2.55,2.28,dz],.068,0x343b40);   // 37mm/50 barrel
  L([-.38,1.22,dz],[1.22,1.72,dz],.135,0x677278);   // heavy recoil cylinder beneath barrel
  box(...pt(-.62,1.34,dz),.58,.32,.24,0x3d4347,[0,-yaw,.31]); // breech block
 }
}
// Open-mount 13.2mm/76 Hotchkiss Mle 1929 (CAQ Mle 1929) quad AA MG — open cradle, 4 barrels + 4 upright magazines
function aa132(x,y,z,yaw=0){
 const c=Math.cos(yaw),sn=Math.sin(yaw);
 const pt=(u,v,w)=>[x+u*c-w*sn,y+v,z+u*sn+w*c];
 const L=(a,b,r,col)=>line(pt(...a),pt(...b),r,col);
 // Pedestal + geared elevation arc + twin diagonal recoil struts
 cyl(x,y+.12,z,.72,.22,dark,16);
 cyl(x,y+.54,z,.46,.72,steel,14,.68);
 for(let s of sides){
  L([.42,.15,s*.68],[.15,1.15,s*.48],.065,pale);
  L([-.48,.15,s*.62],[-.28,.88,s*.52],.055,steel);
  put(rim,...pt(-.12,.85,s*.62),.2,.2,.14,dark,[0,-yaw,0]);
 }
 box(...pt(0,1.08,0),.68,.44,1.18,0x6a757b,[0,-yaw,0]);
 // 4 parallel horizontal finned barrels + 4 iconic upright stick magazines in a row
 for(let i=0;i<4;i++){
  let dz=(i-1.5)*.28;
  L([-.25,1.28,dz],[1.78,1.88,dz],.042,0x272d32);
  L([-.22,1.28,dz],[.36,1.46,dz],.072,0x495156); // finned cooling jacket
  L([-.05,1.38,dz],[-.24,1.98,dz],.048,0x1f2428); // upright top magazine
 }
}
// Historical 1939-1940 Dunkerque AA battery — 100% calibrated to official PFSB506_Dunkerque_1940 GLB coordinates:
// 5x2 37mm Mle 1933 + 8x4 13.2mm Hotchkiss Mle 1929
for(let s of sides){
 aa37(-11.05,11.94,s*12.6,s>0?pi*.24:-pi*.24); // 2x2 Forward shelter deck corner (official X=-11.05)
 aa37(35.0,16.1,s*5.38,s>0?pi*.5:-pi*.5);       // 2x2 Aft deckhouse semi-circular sponsons (official X=34.97)
 aa132(-5.202,17.07455,s*7.132,s>0?pi*.32:-pi*.32);  // 2x4 Forward tower cantilevered tubs below clock (official X=-5.20, codeY=16.78)
 aa132(21.74,11.94,s*11.6,s>0?pi*.5:-pi*.5);   // 2x4 Midships wood deck aft of twin 130mm (official X=21.74)
 aa132(32.45,11.94,s*10.4,s>0?pi*.52:-pi*.52);  // 2x4 Aft-midships wood deck flanking lifeboat (official X=32.45)
 aa132(41.24,16.1,s*4.0,s>0?pi*.58:-pi*.58);   // 2x4 Aft deckhouse corners forward of aft mast (official X=41.24)
}
aa37(50.25,17.16,0,pi); // 5th twin 37mm on elevated centerline circular tub aft of after mast (official X=50.25, codeY=17.12)
// Sculpted ship's boats (motor launches with wood cabins/windows/lifebuoys + clinker open whaleboats)
function motorLaunch(x,y,z,len,hullCol=0x4c5860,cabinCol=0xdfd6c5){
 const r=(h,f)=>ring(x,y+h,z,len*.5*f,1.25*f,20,1.28);
 band(r(0,.42),r(.92,1),hullCol,true);band(r(.92,1),r(1.06,1.02),0x8f6948,true);
 // Twin cradles
 for(let u of [-len*.25,len*.25]){
  box(x+u,y-.22,z,.24,.65,1.8,steel);
  for(let k of sides)line([x+u,y-.52,z+k*.95],[x+u,y+.45,z+k*.68],.06,pale);
 }
 // Forward & aft cabin deckhouses with dark porthole/window strips + lifebuoy
 box(x-len*.08,y+1.45,z,len*.48,.76,1.62,cabinCol);
 box(x-len*.08,y+1.86,z,len*.5,.12,1.76,white);
 for(let k of sides)for(let j=-2;j<=2;j++)box(x-len*.08+j*len*.085,y+1.52,z+k*.82,len*.062,.36,.05,0x1a262e);
 put(hoop,x+len*.12,y+1.96,z,.52,.52,.52,red,[pi/2,0,0]);
}
function whaleBoat(x,y,z,len){
 const r=(h,f)=>ring(x,y+h,z,len*.5*f,1.08*f,20,1.35);
 // Open hull shell (cap=false so interior benches & dark floorboards are clearly visible)
 band(r(0,.35),r(.85,1),0xc8c5be,false);
 band(r(.85,1),r(.92,.96),0x5a6266,false);
 band(r(.08,.36),r(.86,.92),0x8f6b47,false); // warm wooden inner lining
 box(x,y+.22,z,len*.58,.08,1.05,0x6e4f32);    // floorboards
 for(let j=-3;j<=3;j++)box(x+len*j*.092,y+.62,z,.24,.08,1.72*Math.sqrt(1-j*j*.085),wood);
 for(let u of [-len*.25,len*.25]){
  box(x+u,y-.22,z,.2,.55,1.52,steel);
  for(let k of sides)line([x+u,y-.48,z+k*.82],[x+u,y+.42,z+k*.62],.05,pale);
 }
}
// Three open boats and two launches ahead of the funnel; launches alongside.
function cutter21(x,z,length,motor){
 const y=boatY+.49,r=motor?1.12:1.18;
 const rim21=(h,k)=>Array.from({length:36},(_,j)=>{
  const a=j*pi/18,u=Math.cos(a);
  return [x+length*.5*k*u,y+h+.19*u*u,z+r*k*Math.sin(a)*(1+.35*u)]
 });
 band(rim21(0,.67),rim21(.85,1),motor?0x536169:0xaeb4b2);
 band(rim21(.85,1),rim21(.94,1.01),motor?0xb09261:pale);
 band(rim21(.94,1.01),rim21(.94,.95),white);
 band(rim21(.94,.95),rim21(.28,.8),motor?0x8b7457:0x87999c,true);
 band(rim21(.24,.78),rim21(.29,.81),0x966b49,true);
 for(let s of sides){
  const X=x+length*.29*s;
  for(let k of sides){
   cyl(X,boatY+.09,z+k*.79,.17,.16,pale,10);
   line([X,boatY+.1,z+.79*k],[X,y+.36,z-.66*k],.046,steel)
  }
  if(motor){
   const X=x+length*(s<0?-.19:.166),w=length*(s<0?.222:.30);
   box(X,y+.84,z,w,1,1.45,steel);
   box(X,y+1.4,z,w+.12,.104,1.54,0xc8c7b9);
   for(let k of sides){
    for(let j=-1;j<=1;j++){
     const u=X+j*w*.292;
     if(s>0)box(u,y+1.12,z+k*.736,w*.22,.36,.06,glass);
     else cyl(u,y+1.06,z+k*.736,.115,.08,glass,12,1,[pi/2,0,0])
    }
    line([x+.33*length,y+.92,z+k*.87],[x+.33*length,y+1.51,z+k*.87],.023,dark)
   }
   if(s<0)put(hoop,X,y+1.5,z,.85,.85,.85,red,[pi/2,0,0]);
  }
 }
 if(!motor){
  for(let j=-5;j<=5;j++){
   const u=j*.072,span=r*Math.sqrt(1-4*u*u)*(1+.69*u);
   box(x+length*u,y+.71,z,.23,.085,span*1.79,j===4?steel:wood);
   for(let k of sides)line([x+length*u,y+.37,z+k*span*.63],[x+length*u,y+.91,z+k*span*.93],.036,pale)
  }
  for(let k of sides)line([x-3.3,y+.81,z+k*.46],[x+2.7,y+.81,z+k*.36],.05,0x795339);
  box(x+.375*length,y+.88,z,1.58,.17,1.56,pale)
 }
}
cutter21(9.83,0,12.53,false);
for(let s of sides){
 motorLaunch(-1.04,12.5,s*10.22,8.8,0x49555e,0xe2d9c6);
 cutter21(9.86,s*3.1,11.94,true);
 cutter21(9.77,s*6.08,12.34,false);
 cutter21(21.91,s*7.01,10.75,true);
 whaleBoat(27.5,12.5,s*12.06,7.4);
}


line([102.6,10,0],[107.25,17,0],.07,steel);
flag([104.76,13.25,0],[104.76-4.65*1.17/7,12.08,0],2.04,8);

// Companionways, hatches, inclined ladders and deck lights.
for(let s of sides){
 for(let x of [-22,-14,77]){
 let z=s*(section(x)[0]-1.2);cyl(x,11.1,z,.082,2.2,dark);cyl(x,12.25,z,.245,.35,'lit',8);cyl(x,12.5,z,.31,.16,dark,8)}
 for(let x of [-39,-35,-31]){
 box(x,10.43,s*8,2.5,.85,1.9,steel);box(x,10.92,s*8,2.7,.16,2,pale);
 for(let i=-1;i<=1;i++)box(x+i*.64,11.02,s*8,.44,.08,1.3,dark)}
 for(let x of [-70,-61,-45,-36,43,78]){let z=(section(x)[0]-1)*s;box(x,10.55,z,1.25,1.1,.7,steel);box(x,11.2,z,1.48,.2,.9,pale)}
}
for(let s of sides){
 for(let x of [29,33,38]){cyl(x,12.5,s*(x<45?6:5),.26,.28,black,12,1,[pi/2,0,0]);box(x,11.3,s*(x<45?6:5),1.2,1.9,.18,0x697980)}
 for(let [x,z,y] of [[63.2,4.2,13],[71,4.2,13]])put(hoop,x,y,s*z,1,1,1,0xd95623);
 for(let j=0;j<20;j++)box(3+j*.43,10-j*.31,s*(15.84-.007*j),.49,.1,1.24,pale);
 for(let u of [-.6,.6])for(let y of [10,11])line([3,y,s*(15.84+u)],[11.3,y-6,s*(15.76+u)],.07,steel);
 for(let j=0;j<20;j+=3)line([3+j*.43,10-j*.31,s*(15.84-.007*j+.6)],[3+j*.43,11-j*.31,s*(15.84-.007*j+.6)],.048,pale);
 // Clean midship boat-deck gangways (removed orphan floating cylinders from v08/v10)
}
// Removed duplicate aft portholes & old midships boxes (now integrated into solid aft deckhouse)

// Ladders, directors, searchlights and working platforms
function ladder(x,y,z,h,run=0){
 for(let side of sides)line([x,y,z+side*.37],[x+run,y+h,z+side*.37],.055,pale);
 for(let i=0;i<h/.32;i++)box(x+run*i*.32/h,y+i*.32,z,run?.37:.11,.074,.78,pale)}
function clockFace(x,y,dir){
 cyl(x,y,0,1.04,.28,black,32,1,[0,0,pi/2]);
 for(let i=0;i<12;i++){let a=pi*i/6;box(x+dir*.17,y+.84*Math.cos(a),.84*Math.sin(a),.081,.21,.076,gold,[a,0,0])}
 line([x+dir*.2,y,0],[x+dir*.2,y+.68,0],.06,gold);line([x+dir*.2,y,0],[x+dir*.2,y-.26,.44],.065,gold)}
for(let s of sides){
 // Foredeck gear
 line([-76,10.26,0],[-66,10.31,9.95*s],.18,steel);
 let z;
 for(let x of [-94,-81,-69,-42,70,83,98]){
 let a=section(x),t=(a[0]-1.25)*s;box(x,a[1]+.085,t,1.81,.19,.77,steel);for(let u of [-.51,.51]){cyl(x+u,a[1]+.54,t,.24,.8,dark);cyl(x+u,a[1]+.96,t,.32,.1,pale)}}
 for(let x of [-77,-56,-39,-9,68,85]){
 let z=s*section(x)[0];put(rim,x,10.56,z,.39,.39,.44,red);
 for(let k of sides)box(x+k*.32,10.56,z,.13,.16,.13,white)}
 // Wing galleries (calibrated to aft mast X=45.1)
 for(let [x,y,z,r] of [[48.6,16.4,2.85,1.2]]){
 cyl(x,y-.8,z*s,r*.38,1.6,steel,16,2.55);cyl(x,y+.31,z*s,r,.7,steel);cyl(x,y+.69,z*s,r*.91,.06,dark);
 cyl(x,y+1.08,z*s,.36,.78,steel);put(ball,x,y+1.51,z*s,.59,.63,.54,pale);cyl(x-.53,y+1.5,z*s,.38,.16,glass,16,1,[0,0,pi/2])}
 // Streamlined rounded funnel-side searchlight towers (hugging funnel X=20.4..25.6, rounded ends + angled intake louvers)
 z=4.55*s;
 {
  let fl=h=>ring(23.0,h,z,3.1,1.68,24,.35);
  band(fl(13.9),fl(18.55),steel,true);
  band(fl(18.55),fl(18.88),0x485460,true);
  rail(fl(18.92),.86);
 }
 for(let x of [21.6,24.4]){
  cyl(x,19.35,z,.68,1.0,steel);put(ball,x,20.55,z,.94,.94,.94,0x949ea2);
  cyl(x,20.55,z+s*.68,.82,.45,dark,24,1,[pi/2,0,0]);put(rim,x,20.55,z+s*.92,.8,.8,.84,pale);
  box(x,20.55,z+s*.94,.08,1.54,.08,steel);box(x,20.55,z+s*.94,1.54,.08,.08,steel);
  for(let k of [-.42,.42])box(x,20.55+k,z+s*.93,1.35,.045,.06,dark);
 }
 // Slanted engine-room intake louvers on funnel platform wall
 for(let k=0;k<8;k++)box(23.0,14.9+k*.36,s*6.26,4.8,.16,.14,dark);
 // One trussed davit rail over each inner motor launch.
 for(let x of [3.15,16.32]){
  box(x,15.98,s*4.64,.29,3.69,.36,steel);
  line([x,15.87,s*4.64],[x,17.69,s*3.75],.077,pale);
  cyl(x,17.82,s*4.64,.29,.49,steel)
 }
 for(let h of [17.53,17.88])box(9.74,h,s*4.64,13.32,.104,.34,pale);
 for(let i=0;i<32;i++)line([3.14+i*.412,17.54,s*4.64],[3.14+(i+1)*.412,17.87,s*4.64],.041,steel);
 for(let x of [6.91,12.61]){
  box(x,17.45,s*4.64,.44,.21,.39,dark);
  line([x,17.43,s*4.64],[x,15.71,s*3.84],.019,black)
 }
 for(let x of [21.6,24.4]){
  cyl(x,19.04,z,.89,.21,pale,20);
  for(let k of sides){
   box(x+k*.82,19.91,z,.13,1.73,.39,steel);
   cyl(x+k*.91,20.55,z,.24,.19,pale,12,1,[0,0,pi/2])
  }
  for(let a of [-.785,.785])box(x,20.55,z+s*.973,.027,1.5,.04,pale,[0,0,a])
 }
 for(let j=0;j<2;j++){
  box(17.93+j*1.08,14.91,s*3.45,1.01,1.49,1.22,steel);
  box(17.93+j*1.08,14.89,s*4.08,.87,1.14,.08,black);
  for(let q=0;q<6;q++)box(17.93+j*1.08,14.42+q*.175,s*4.135,.86,.04,.03,dark)
 }
 box(18.53,16.04,s*3.62,1.55,.72,.91,white);
 for(let k=-2;k<=2;k++)box(18.53+k*.328,16.04,s*3.62,.046,.76,.94,steel);

 // Removed duplicate old cabin boxes & duplicate aft mast railings (now in rebuilt aft tower)
 for(let i=0;i<5;i++){let u=.12+i*.17;put(rim,45.1-13*u,36.2-21*u,s*(4.6-u),.32,.32,.35,pale,[pi/2,0,.52])}
}
for(let i=0;i<3;i++)box(-33.03,10.52+i*.4,0,2.73,.34,4.73,steel);
box(-32.93,11.08,0,3.1,2.25,5,steel);box(-32.93,12.26,0,3.14,.19,5.13,dark);
for(let i=-2;i<3;i++)box(-34.52,11.52,i*.88,.12,.7,.62,glass);
// Stem fairlead and reinforced hawse lips
{
const iron=0x191a1c,lip=0x352f2a,chain=0x413b32;
for(let s of sides){
 let A=shell(-107,1,s);
 quad([-107,12.2,0],A,[-107.24,12.2,0],[-107.24,12.2,0],steel);
 for(let h of [.46,.95])line([-107,12.2+h,s*.98],[-107,12.2+h,0],.033,pale);
 for(let x of [-106.58,-105.72]){
 cyl(x,12.55,s*.8,.235,.86,steel);cyl(x,13.02,s*.85,.283,.1,pale)}
 line([-106.65,12.19,s*.44],[-106.45,14.4,0],.088,steel);
 line([-106.46,14.48,0],[-103.55,12.11,s*.94],.043,dark);
 for(let x of [-102,-99,-96,-93,-90,-87,-84,-81,-78]){
 let [w,h]=section(x);line([x,h+.01,s*w],[x+.42,h+.01,s*(w-.6)],.067,steel)}
}
box(-106.87,12.53,0,.54,.68,1.15,steel);
put(rim,-107.09,12.93,0,.39,.39,.47,steel,[0,pi/2,0]);
line([-106.45,13.87,0],[-106.45,18.05,0],.063,steel);
for(let y of [14.5,14.76,18.06])cyl(-106.45,y,0,.12,.08,pale);
// Stockless anchors in a local tangent frame (including prominent French centerline stem anchor)
for(let s of [-1,0,1]){
 let a=s?shell(-100.3,.646,s):shell(-107,.61,0);
 if(!s)a[0]-=.34;
 if(s)a[2]+=s*.035;
 let sc=s?1:1.28;
 let N=s?V(-.3,-.244,s).normalize():V(-1,-.22,0).normalize(),U=s?V(1,0,.3*s).normalize():V(0,0,1),Y=V(0,1,0).addScaledVector(N,-N.y).normalize();
 let p=(u,v,w)=>V(...a).addScaledVector(U,u*sc).addScaledVector(Y,v*sc).addScaledVector(N,w*sc).toArray();
 let l=(b,c,r,m)=>line(p(...b),p(...c),r*sc,m);
 for(let i=0;i<32;i++){
 let q=j=>p(.72*Math.cos(j*pi/16),.98*Math.sin(j*pi/16),.08);
 line(q(i),q(i+1),.105*sc,lip);quad(a,q(i),q(i+1),a,black)}
 l([0,.72,-.16],[0,-.52,.72],.29,iron);
 l([-.3,-.49,.5],[.3,-.49,.5],.44,iron);
 l([-1.12,-.52,.68],[1.12,-.52,.68],.29,iron);
 for(let k of sides){
 l([.38*k,-.52,.68],[1.05*k,-.16,.54],.21,lip);
 let base=[p(.53*k,-.47,.38),p(1.2*k,-.47,.38),p(1.2*k,-.47,.9),p(.53*k,-.47,.9)];
 band(base,base.map((_,j)=>p(k*(j===1||j===2?1.2:.94),s?.58:.26,j<2?.16:.28)),iron,true);
 l([.94*k,-.53,.68],[.94*k,-.53,.96],.15,lip)}
}
for(let s of [-1,0,1]){
 let start=s?-100.3:-105.1,end=s?-82.4:-86.3,z=x=>s*(1.79+.085*(x-start)),p=x=>[x,section(x)[1]+.172,z(x)];
 let A=p(start);put(rim,...A,.81,.65,.76,steel,[pi/2,0,0]);
 cyl(...A,.55,.09,black);
 for(let j=0;start+j*.309<end;j++){
 let x=start+j*.309;put(hoop,...p(x),.504,.319,.336,chain,[j%2?pi/2:.04,0,0])}
 for(let x of [end-4.62,end-2.94]){
 let y=section(x)[1];box(x,y+.13,z(x),1.49,.22,1.29,steel);
 for(let k of sides)box(x,y+.41,z(x)+k*.38,.87,.61,.23,lip,[0,0,-.37]);
 line([x,y+.64,z(x)-.54],[x,y+.64,z(x)+.54],.128,iron)}
 let h=section(end)[1];for(let [dy,r,t,c] of [[.13,1.08,.25,steel],[.36,.91,.26,iron],[.66,.66,.45,lip],[.94,.97,.16,iron],[1.05,.81,.07,steel]])cyl(end,h+dy,z(end),r,t,c,40);
 for(let j=0;j<10;j++)cyl(end+.6*Math.sin(j*pi/5),h+1.108,z(end)+.6*Math.cos(j*pi/5),.05,.07,pale,8)
}
}
// Aft ensign now flies cleanly from the rebuilt after-mast diagonal gaff spar (removed duplicate flag)
for(let s of sides){
 if(s>0)for(let i=0;i<21;i++){
 let a=-1.52+i*.15;
 let q=(a,y)=>[-53.285-7.32*Math.cos(a),y,7.32*Math.sin(a)];
 quad(q(a,10),q(a,10.84),q(a+.15,10.84),q(a+.15,10),steel);
 line(q(a,10.84),q(a+.15,10.84),.045,pale)}

 for(let x of [41]){box(x,11.3,s*6.14,1.35,2.53,.17,steel);box(x,11.3,s*6.26,1.12,2.14,.11,0x626e76);box(x+.28,11.4,s*6.35,.4,.06,.12,pale)}
 for(let i=0;i<4;i++){let x=74+i*1.1;box(x,10.15,s*6,1,.26,.9,steel)}
}
// Raised shelter deck and the after aviation complex
{
const D=11.94,gun=0x686e70,slate=0x535f68,blue=0x284976,milk=0xe6e1d5;
for(let s of sides){
 let edge=[[-25.179,6.1],[-20,9.72],[-15,12.73],...Array.from({length:25},(_,i)=>[-11+i*3,section(-11+i*3)[0]])];
 for(let i=1;i<=edge.length;i++){
 let [x,b]=edge[i-1],[u,v]=edge[i]||[61,0],P=(t,h)=>[x+(u-x)*t,h,s*(b+(v-b)*t)];
 quad(P(0,10),P(0,D),P(1,D),P(1,10),steel);
 if(i<edge.length)quad(P(0,D),P(1,D),[u,D,0],[x,D,0],wood);
 let n=Math.ceil(Math.hypot(u-x,b-v)/2);
 for(let h of [.05,.51,.98]){
 if(i===edge.length){line(P(0,D+h),P(.17,D+h),.036,pale);line(P(.254,D+h),P(.68,D+h),.036,pale)}
 else line(P(0,D+h),P(1,D+h),.036,pale)}
 for(let j=0;j<n;j++){
 if(i===edge.length&&j/n>.68)continue;line(P(j/n,D),P(j/n,D+1),.039,pale);
 if(i<edge.length&&j%2===0){let a=P((j+.5)/n,11.02);cyl(...a,.195,.093,black,16,1,[pi/2,Math.atan2(s*(b-v),u-x),0]);put(rim,...a,.22,.22,.21,pale,[0,Math.atan2(s*(b-v),u-x),0])}}
 }
 ladder(63,10,s*8.78,D-10,-2.1);
 for(let k of sides)line([63,10.8,s*8.78+k*.38],[61,12.76,s*8.78+k*.38],.044,pale);
 for(let x of [-7,29,53])put(hoop,x,12.47,section(x)[0]*s,.83,.83,.83,red);
}
// Micro-sculpted 130mm/45 Mle 1932 dual-purpose secondary turrets (per WoWS closeup photos: open high-angle blast shutters + flanged 6m rangefinder)
function secondary(x,y,z,dir,quadruple){
 const buf=groups.get('shipsolid')[0],first=buf.length;
 let f=quadruple?1:.76,pt=(a,h,b)=>[x+a*f*dir,y+h*f,z+b*f],
 B=(a,h,b,w,t,d,c,r)=>box(...pt(a,h,b),w*f,t*f,d*f,c,r),
 L=(a,b,r,c)=>line(pt(...a),pt(...b),r*f,c);
 for(let [h,r,t,c] of [[.12,3.58,.24,slate],[.32,3.46,.16,pale],[.45,3.32,.18,black]])cyl(...pt(0,h,0),r*f,t*f,c,48);
 let plane=(h,a,b)=>[[-3.62,-1.96],[-3.06,-b],[a-.85,-b],[a,-2.02],[a,2.02],[a-.85,b],[-3.06,b],[-3.62,1.96]].map(([u,v])=>pt(u,h,v));
 let A=plane(.52,3.52,3.16),C=plane(2.72,2.35,3.02),E=plane(2.96,2.0,2.74);
 band(A,C,gun);band(C,E,0x8c9295,true);
 for(let i=0;i<8;i++)line(E[i],E[(i+1)%8],.028,pale);
 // High-angle dual-purpose embrasure slots, curved trunnion drums & flipped-up blast shutter flaps
 for(let b of quadruple?[-1.88,-1.12,1.12,1.88]:[-.78,.78]){
  B(2.82,1.68,b,.65,.96,.56,0x1a2026);
  // Curved gun cradle drum inside slot
  cyl(...pt(2.45,1.62,b),.52*f,.46*f,0x737a7e,16,1,[pi/2,0,0]);
  L([2.0,1.54,b],[3.58,1.54,b],.245,slate);
  L([3.54,1.54,b],[7.18,1.6,b],.142,0x767c80);
  L([7.18,1.6,b],[7.24,1.6,b],.096,black);
  // Sloped slot cheek rails + open flipped roof blast shutter plate (signature 130mm DP detail!)
  L([1.62,2.98,b],[3.38,.76,b],.075,pale);
  B(1.42,3.02,b,1.12,.11,.62,0x959b9e);
  B(1.92,3.34,b,.1,.62,.58,0x848b8f,[0,0,dir*.22]);
 }
 for(let s of sides){
  // Side climbing rungs
  for(let j=0;j<7;j++)B(-2.31,.68+j*.31,3.1*s,.5,.045,.16,pale);
  // Roof sliding hatch plates
  B(-.72,2.99,s*1.12,1.12,.09,1.56,0x92999d);
  if(quadruple){
   // Flanged 6m turret stereoscopic rangefinder with central domed hood & twin front struts (per closeup #4)
   L([-2.0,3.62,0],[-2.0,3.62,s*4.067],.26,0x858d91);
   for(let b of [1.28,2.28,2.98,3.48])L([-2.0,3.62,b*s],[-2.0,3.62,(b+.18)*s],.34,slate);
   B(-2.0,3.66,2.92*s,.84,.78,.68,0x8a9296);B(-1.56,3.68,2.92*s,.05,.4,.42,0x161d22);
   L([-1.3,3.55,s*.55],[-.65,2.96,s*.72],.085,pale);
  }
 }
 // Central rangefinder/sighting cupola dome
 cyl(...pt(-2.0,3.26,0),quadruple?.88:.62*f,.66*f,0x848c90,24);
 put(ball,...pt(-2.0,3.62,0),quadruple?.94:.66*f,quadruple?.56:.42*f,quadruple?.88:.62*f,0x757e82);
 if(!quadruple)B(-1.5,3.52,0,.12,.38,.44,0x161d22);
 // Keep each measured pivot fixed while setting fore/aft reach and optical span.
 let fore=0,aft=0,beam=0,top=0;
 const base=height12(y),pivot=quadruple?(z?7.929:10.788):7.854;
 for(let i=first;i<buf.length;i+=3){
   fore=Math.max(fore,x-buf[i]);aft=Math.max(aft,buf[i]-x);
   beam=Math.max(beam,Math.abs(buf[i+2]-z));top=Math.max(top,buf[i+1]-base)
 }
 for(let i=first;i<buf.length;i+=3){
   let a=buf[i]-x,h=buf[i+1]-base;
   buf[i]=x+a*(a<0?(quadruple?4.179:5.709)/fore:(quadruple?6.359:3.708)/aft);
   buf[i+1]=pivot+h*(quadruple?(z?3.926:4.135):3.036)/top;
   buf[i+2]=z+(buf[i+2]-z)*(quadruple?4.067:2.252)/beam
 }
 cyl(x,y+(pivot-base)/2.12,z,quadruple?3.4:2.15,(pivot-base)/1.05+.025,slate,48);
}
// Official-calibrated 130mm turret coordinates: midships twin X=9.52, wing quads X=48.69, centerline quad X=56.50 (codeY=15.1)
for(let s of sides){secondary(48.687,D,8.31*s,1,true);secondary(9.518,D,11.76*s,-1,false)}

// ============================================================================================
// REBUILT AFT HANGAR (shifted forward to official X = 52.5..73.2, roof codeY = 15.1 -> ZERO GAP with aft tower!)
// + Centerline 130mm quad turret at exact official X = 56.50, codeY = 15.1
// + Sleek Gooseneck Portside Aviation Crane (per official catalog photo #4/#8)
// ============================================================================================
box(63.0,12.55,0,20.4,5.1,8.3,steel);
cyl(56.5,13.2,0,4.2,3.8,steel,64);
box(63.0,15.05,0,20.8,.2,8.55,0x485460); // steel-blue hangar roof deck
rail([[52.7,15.16,-4.2],[73.3,15.16,-4.2],[73.3,15.16,4.2],[52.7,15.16,4.2]]);
secondary(56.499,14.98,0,1,true); // Centerline 130mm quad at exact official X=56.50!
// Deep recessed corrugated roller hangar door at X=73.2
box(73.22,12.45,0,.14,4.9,7.3,0x161e24);
for(let i=0;i<6;i++)box(73.51,10.37+i*.733,0,.1,.71,6.54,0x929b9c,[0,0,.063]);
box(73.41,14.78,0,.44,.71,8.28,steel);
for(let s of sides){
 box(73.42,12.19,s*3.71,.45,4.38,.87,steel);
 for(let j=0;j<3;j++)line([73.66,14.06+j*.13,s*(3.29-.12*j)],[73.66,14.2+j*.13,s*(3.17-.12*j)],.049,pale);
 for(let X of [66,72]){
  for(let k=0;k<3;k++)line([X-1.17,11.32+k*.19,s*4.34],[X+1.17,11.32+k*.19,s*4.34],.075,slate);
  for(let k of sides)box(X+k*.78,11.51,s*4.34,.063,.73,.25,steel)
 }
}
box(73.38,14.88,0,.32,.2,7.6,pale);
for(let s of sides){
 box(73.36,12.48,s*3.62,.24,5.0,.18,pale);
 // Vertical stiffening ribs, dark ventilation louvers, side portholes, liferaft racks & access ladders
 for(let x of [60.8,64.8,68.8,72.8])box(x,12.55,4.17*s,.07,5.0,.07,pale);
 for(let k=0;k<5;k++)box(59.6+k*.72,14.25,s*4.19,.54,.44,.06,0x182128);
 for(let i=0;i<4;i++)box(62.2,11.6+i*.22,4.18*s,3.2,.11,.1,dark);
 for(let x of [66.2,69.6,71.4]){box(x,12.9,s*4.19,.88,.72,.12,slate);box(x,12.92,s*4.27,.8,.66,.08,steel);}
 for(let u of [-.34,.34])line([64.2+u,10,4.34*s],[64.2+u,15.9,4.34*s],.042,pale);
 for(let j=0;j<18;j++)box(64.2,10.22+j*.32,4.34*s,.7,.048,.075,pale);
 // Wooden ready-use deck boxes & ventilator cowls on hangar roof aft of centerline turret
 box(67.2,15.26,1.35*s,7.0,.2,1.1,black);
 for(let j=-2;j<=2;j++)box(67.2,15.48,1.35*s+j*.21,7.05,.18,.15,wood);
 for(let x of [63.8,66.1,68.4,70.7])box(x,15.38,s*1.35,.075,.48,1.15,pale);
 cyl(72.1,15.48,s*2.3,.3,.62,steel);line([71.3,15.78,s*2.3],[72.9,15.78,s*2.3],.14,pale);
}
// Sleek Portside Gooseneck Aviation Crane at hangar aft-port corner (X=72.8, Z=5.4 -> angled aft over quarterdeck)
{
 const cx=72.8,cz=5.4;
 cyl(cx,10.55,cz,1.08,1.1,slate,28);cyl(cx,11.25,cz,.86,.36,steel,24);
 for(let i=0;i<8;i++){let a=i*pi/4;box(cx+1.03*Math.cos(a),10.55,cz+1.03*Math.sin(a),.13,1.02,.07,dark,[0,-a,0]);}
 // Paired tapered plate cheeks and folding jib above the port-side walkway.
 const heel=[cx,11.43,cz],elbow=[81.36,22.18,cz],tip=[85.38,21.73,cz];
 for(let s of sides){
  const at=(i,d)=>[cx+i*.856+d,11.43+i*1.075,cz+s*(.38-.019*i)];
  const cheek=[at(0,-.44),at(10,-.46),[85.38,21.8,cz+s*.12],[85.38,21.59,cz+s*.12],at(10,.43),at(0,.26)];
  quad(cheek[0],cheek[1],cheek[4],cheek[5],steel);
  quad(cheek[1],cheek[2],cheek[3],cheek[4],pale);
  line(at(0,-.43),at(10,-.46),.067,steel);line(at(0,.26),at(10,.43),.065,pale);
  for(let i=1;i<10;i++)line(at(i,-.43),at(i,.32),.033,dark);
  line(at(10,-.45),[70.9,14.28,cz+s*.46],.025,black);
  line([70.9,14.28,cz+s*.46],at(0,0),.113,steel);
  line(cheek[2],[85.38,20.96,cz+s*.07],.048,dark)
 }
 line(heel,elbow,.24,steel);line(elbow,tip,.129,steel);
 line(tip,[85.38,19.43,cz],.033,black);
 put(rim,85.38,19.27,cz,.18,.21,.22,dark);cyl(85.38,19.61,cz,.13,.31,steel)
}


// Rotating catapult: exact historical 22.0 m length (79.5 to 101.5)
cyl(90.5,10.96,0,1.98,1.92,steel,48);cyl(90.5,11.93,0,2.1,.19,dark,48);
for(let s of sides){
 for(let h of [12,12.86])box(90.5,h,s*.85,22,.167,.17,slate);
 for(let i=0;i<22;i++){
 let x=79.5+i;
 line([x,12,s*.85],[x+.5,12.86,s*.85],.053,pale);line([x+.5,12.86,s*.85],[x+1,12,s*.85],.053,pale);
 box(x+.5,12.94,0,.24,.086,1.69,steel);
 cyl(x+.5,12.988,0,.28,.044,black,12)}
 box(90.5,13.04,.74*s,22,.092,.084,pale);
 for(let x of [93,96]){
 box(x,13.26,0,.49,.32,1.78,dark);
 line([x,13.39,s*.69],[x,14.06,s*.42],.105,steel)}
}
box(90.5,12.91,0,22,.086,1.62,steel);
// Flying boat. Transverse frames shape the bow, step and tail.
let alloy=0x9ca9ab,ink=0x293f4b;
function loft(frames,c){
 let last;
 for(let [x,h,w,r] of frames){
 let next=ring(0,0,0,r,w,32,.8).map(([v,_,b])=>[x,h+v,b]);
 if(last)band(last,next,c,true);last=next}}
loft([[88.5,14.61,.015,.022],[88.55,14.56,.23,.22],[88.75,14.51,.39,.39],[89,14.49,.47,.45],[90.7,14.38,.69,.74],[94.8,14.32,.81,.82],[95,14.43,.78,.7],[98,14.65,.53,.44],[100.8,15.14,.28,.27],[101.7,15.22,.04,.05]],alloy);
loft([[90.06,14.92,.55,.09],[90.61,15.34,.59,.36],[92.15,15.36,.61,.36],[92.92,14.98,.59,.19]],ink);
for(let x of [90.65,91.36,92.1])box(x,15.39,0,.052,.65,1.214,alloy);
box(91.4,15.73,0,1.68,.065,.87,steel);
cyl(97.74,15.12,0,.42,.084,black);put(rim,97.74,15.17,0,.4,.4,.4,steel,[pi/2,0,0]);
function foil(x,h,w,b,c){
 let loop=(y,a,d)=>ring(x,y,0,a,d,80,.352);
 band(loop(h,w*.98,b*.987),loop(h+.108,w,b),slate);
 band(loop(h+.108,w,b),loop(h+.206,w*.955,b*.994),c,true)}
foil(94.83,16.54,1.485,8.34,alloy);foil(100.38,15.24,.932,2.83,alloy);
for(let s of sides){
 for(let x of [93.97,95.67]){
 line([x,14.32,.71*s],[x,16.59,4.24*s],.067,slate);
 line([x,15,.53*s],[x,16.6,1.03*s],.064,steel);
 }
 put(ball,94.82,14.39,s*4.14,1.28,.29,.26,steel);
 for(let x of [89.91,90.68,91.48,92.34,93.22])cyl(x,14.54,s*(.63+.038*(x-90)),.135,.112,ink,16,1,[pi/2,0,0]);
 for(let j=1;j<=10;j++)box(94.85,16.75,s*j*.689,2.49,.012,.013,0x758384);
 box(95.83,16.75,s*4.29,.021,.015,6.32,slate);
 for(let [r,c] of [[.85,red],[.578,milk],[.29,blue]])cyl(94.72,16.776-.022*r,s*6.9,r,.019,c,48);
 line([99.78,15.28,1.93*s],[100.12,14.94,0],.052,dark);
 put(ball,100.51,15.67,s*2.35,.61,.68,.061,steel);
 line([99.04,14.97,0],[95.91,16.57,s*1.14],.016,black)
}
for(let i=0;i<3;i++){
 let x=99.45+i*.58;
 let r=(h,off,w)=>ring(x+off,h,0,w,.093,16,.22);
 band(r(15.27,0,.305),r(17.05,.51,.271),[blue,milk,red][i],true)}
loft([[93.57,17.42,.4,.4],[93.66,17.42,.55,.55],[94.38,17.42,.55,.55],[94.5,17.42,.499,.499],[95.48,17.42,.46,.43],[96.17,17.39,.31,.29],[96.51,17.35,.07,.07]],slate);
cyl(93.54,17.42,0,.43,.14,black,32,1,[0,0,pi/2]);put(ball,93.37,17.42,0,.28,.21,.21,steel);
for(let i=0;i<3;i++){
 let a=i*2*pi/3+.21;
 put(ball,93.33,17.42+.69*Math.cos(a),.69*Math.sin(a),.046,.66,.099,black,[a,0,0])}
for(let x of [93.7,93.84,94.31,94.43])cyl(x,17.42,0,.561,.039,0x646e72,36,1,[0,0,pi/2]);
for(let s of sides){
 line([96.1,14.72,s*.594],[99.9,15.28,s*.3],.036,slate);
 line([89,14.46,s*.48],[94.7,14.43,s*.82],.039,slate);
 for(let i=0;i<5;i++)line([94.58+i*.145,17.38,s*.48],[94.7+i*.145,17.29,s*.58],.044,black)
}
for(let x of [94,95.24])line([x,16.7,0],[x,17.25,0],.159,steel);
// Stern hawse, stockless anchor, stopper, chain, bollards and recovery gear.
{
 const iron=0x4e5051,bronze=0x685c50;
 for(let i=0;i<16;i++){
  const q=j=>[103.29,7.07+.914*Math.sin(j*pi/8),.55*Math.cos(j*pi/8)];
  line(q(i),q(i+1),.081,iron);quad([103.29,7.07,0],q(i),q(i+1),[103.29,7.07,0],black)
 }
 line([103.02,7.65,0],[103.53,6.13,0],.184,iron);
 line([103.51,6.13,-.93],[103.51,6.13,.93],.239,iron);
 for(let s of sides){
  const blade=(x,k)=>[[.56,6.05],[.66,7.43],[.91,8.14],[1.12,7.46],[1.04,6.03]].map(([z,y])=>[x-k*(y-6),y,s*z]);
  band(blade(103.43,.115),blade(103.75,.154),iron,true);
  line([103.68,6.2,s*.85],[103.48,7.88,s*.91],.072,bronze);
  line([102.88,10,s*.44],[103.04,10.76,s*.4],.114,steel);
  line([103.04,10.76,s*.4],[103.04,10.98,s*.22],.11,pale);
  line([101.43,10,s*1.26],[103.4,11.33,0],.044,pale);
  const x=99.95,z=s*section(x)[0];
  put(rim,x,10.58,z,.405,.405,.63,red,[0,s*.42,0]);
  for(let k of sides)for(let j of sides)box(x+k*.264,10.58+j*.31,z-s*k*.115,.14,.23,.134,white,[0,s*.42,-k*j*.66]);
  for(let X of [80,88,96.5]){
   const Z=s*(section(X)[0]-.49);
   box(X,10.09,Z,1.24,.18,.62,steel);
   for(let k of sides)line([X+k*.49,10.12,Z],[X+k*.29,10.57,Z],.116,pale);
   line([X-.29,10.57,Z],[X+.29,10.57,Z],.112,pale)
  }
  for(let X of [85.3,88.5]){
   let pt=(x,y)=>{let p=shell(x,y/10,s);p[2]+=s*.065;return p};
   line(pt(X,6.67),pt(X,9.64),.032,pale);
   line(pt(X,6.67),pt(X+1.87,9.36),.056,steel);
   put(ball,...pt(X,6.67),.144,.22,.157,steel)
  }
 }
 line([103.04,10.98,-.22],[103.04,10.98,.22],.11,pale);
 for(let k=0;k<10;k++)put(hoop,103.25+.013*k,7.81+k*.224,0,.28,.378,.26,iron,[0,k%2?pi/2:0,0]); for(let j=0;j<25;j++)put(hoop,102.39-.268*j,10.16,0,.43,.28,.31,iron,[j%2?pi/2:0,0,0]);
 for(let [h,r] of [[10.12,.78],[10.32,.65],[10.63,.43],[10.96,.62],[11.08,.7]])cyl(95.69,h,0,r,.28,iron,22);
 for(let j=0;j<12;j++)cyl(95.69+.54*Math.sin(j*pi/6),11.25,.54*Math.cos(j*pi/6),.052,.087,bronze,8);
 for(let j=0;j<4;j++)cyl(103.28+j*.18,11.02+j*.27,0,.112,.126,pale)
}
// Catapult drum doors, hydraulic piston, carriage, truss end plates.
for(let s of sides){
 for(let k=-2;k<=2;k++){
  let a=k*.517;
  const panel=(y,r,w,h,c)=>box(90.5+Math.sin(a)*r,y,s*Math.cos(a)*r,w,h,.06,c,[0,s*a,0]);
  panel(10.99,1.99,.79,1.68,pale);panel(10.99,2.031,.714,1.58,steel);
  panel(11.28,2.064,.46,.59,glass);
  panel(10.72,2.071,.24,.06,pale)
 }
 line([79.64,12.43,.52*s],[101.44,12.43,.52*s],.126,dark);
 for(let x of [79.56,86.5,90.5,96.4,101.45])box(x,12.44,s*.85,.184,.99,.17,pale);
 for(let k=0;k<4;k++)line([92.72+k*.86,13.21,s*.61],[93.15+k*.86,13.79,s*.46],.046,steel);
 box(94.42,13.34,s*.54,4.19,.133,.142,steel);
 box(90.5,12.08,s*1.19,2.48,.096,.65,dark);
 for(let j=-1;j<=1;j++)line([90.5+j,12.1,s*1.45],[90.5+j,13.07,s*1.45],.034,pale);
 for(let h of [12.57,13.07])line([89.5,h,1.45*s],[91.5,h,1.45*s],.034,pale)
}
for(let x of [79.51,101.49])box(x,12.49,0,.12,1.08,1.86,steel);
for(let s of sides){
 // Diagonal wing float struts, engine bearer and tail braces.
 for(let x of [94.18,95.43]){
  for(let k of sides)line([x,14.61,4.14*s],[x+k*.31,16.6,(4.14+k*1.73)*s],.053,dark);
  line([x,16.69,.78*s],[x,17.36,.18*s],.055,pale)
 }
 line([94.21,16.76,s*7.22],[94.12,17.65,.35*s],.011,dark);
 line([98.84,15.36,s*.31],[100.25,16.76,s*.04],.019,dark);
 for(let j=0;j<4;j++)box(90.47+.57*j,15.29,s*.58,.048,.55,.045,alloy)
}

// Rigging and upperworks
// Cleaned old duplicate aft galleries/boxes (rebuilt into solid aft tower above)
ladder(45.35,26.5,0,8.2);
for(let i=0;i<cap.length;i++)line(cap[i],cap[(i+1)%cap.length],.089,0x323336);
}
// Enamel motto plates
function mottoPlate(label,x,y,z,w,h,angle){
 const c=document.createElement('canvas');c.width=768;c.height=112;
 let ctx=c.getContext('2d');ctx.fillStyle='#182f55';ctx.fillRect(0,0,768,112);ctx.lineWidth=7;ctx.strokeStyle=ctx.fillStyle='#d2a55a';ctx.strokeRect(4,4,760,104);
 ctx.font='bold 80px Georgia';ctx.textAlign='center';ctx.fillText(label.split('').join(' '),384,84,714);
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map}));
 m.position.set(x,height12(y),z);m.rotation.y=angle;S.add(m)
}
for(let s of sides)mottoPlate(s>0?'HONNEUR':'PATRIE',44.6,17.9,4.46*s,3.2,.48,s>0?0:pi);

// ========================================================================================================
// FORWARD TOWER (TOUR-MÂT) — COMPLETELY REBUILT FROM SCRATCH PER OFFICIAL PFSB506_Dunkerque_1940 GLB
// Exact blueprint calibration:
//  - Axis X = -1.24m | Stepped pyramid tapering | Deep horizontal gallery shadow seams
//  - Exact optical directors: FD005 (5m @ X=-10.36), FD001 (12m), FD003 (6m), OPL 5m -> Mast tip codeY=50.88 (45.74m)
// ========================================================================================================
{
 const wall=0x858e91,wallLt=0x949ea2,deck=0x3d444b,edge=0xb0b5b2,shade=0x525d64,shadowRecess=0x263138,porthole=0x162027,rope=0x25282b;
 const oct=(x,a,b,k=.65)=>[[x-a,-b+k],[x-a+k,-b],[x+a-k,-b],[x+a,-b+k],[x+a,b-k],[x+a-k,b],[x-a+k,b],[x-a,b-k]];
 const at=(p,h)=>p.map(([x,z])=>[x,h,z]);
 function prism(p,y,h,c=wall,r=p){
  let A=at(p,y),B=at(r,y+h);band(A,B,c,true);band(B,A,c===deck?shade:c,true);
 }
 // Thin crisp overhanging French deck plate with dark underside shadow lip & light parapet edge
 function deckSlab(p,y,rails=true,railH=.82){
  prism(p,y-.18,.18,deck);
  let a=at(p,y);
  for(let i=0;i<a.length;i++)line(a[i],a[(i+1)%a.length],.04,edge);
  if(rails)rail(a,railH);
 }
 // Continuous recessed horizontal bridge vision slit band (signature French dark shadow seam)
 function windowBand(p,y,h=.52){
  let inner=p.map(([x,z])=>[x*.97-1.24*.03,z*.94]);
  prism(inner,y,h,shadowRecess);
  // Vertical mullions around the recessed window strip
  for(let i=0;i<p.length;i++){
   let a=p[i],b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(d/1.05));
   for(let j=0;j<=n;j++){
    let t=j/n,mx=a[0]+(b[0]-a[0])*t,mz=a[1]+(b[1]-a[1])*t;
    line([mx,y,mz],[mx,y+h,mz],.055,wallLt);
   }
  }
 }
 function louver(x,y,z,w,h,s){
  box(x,y,z,w,h,.07,porthole);
  for(let j=0;j<h/.14;j++)box(x,y-h/2+.06+j*.14,z+s*.05,w,.042,.07,shade);
 }
 // Detailed optical fire-control head / searchlight drum with slatted shutter or binocular hood
 function optDevice(x,y,z,r,isSearchlight=false){
  cyl(x,y+.18,z,r*.75,.36,shade,18);
  cyl(x,y+.58,z,r*.45,.52,wall,14);
  if(isSearchlight){
   cyl(x,y+1.05,z,r*.78,.85,wallLt,20,1,[0,0,pi/2]);
   cyl(x-r*.48,y+1.05,z,r*.72,.12,glass,20,1,[0,0,pi/2]);
   for(let k=-2;k<=2;k++)box(x-r*.55,y+1.05+k*r*.24,z,.05,.04,r*1.25,dark);
   for(let s of sides)box(x,y+.88,z+s*r*.82,.14,.85,.09,edge);
  }else{
   put(ball,x,y+.98,z,r*.72,r*.6,r*.72,wallLt);
   line([x,y+.96,z],[x-r*1.18,y+.96,z],r*.26,dark);
   line([x,y+.96,z-r*1.25],[x,y+.96,z+r*1.25],r*.16,edge);
   for(let s of sides)box(x,y+.96,z+s*r*1.28,.26,.28,.18,dark);
  }
 }

 const cx=-1.24;

 // ==========================================================================
 // 1. LOWER CITADEL BASE & PROJECTING NAVIGATION BRIDGE (codeY 11.9 -> 20.0)
 // ==========================================================================
 // V20. Measured levels in metres, transformed once into the ship builder's Y space.
 const H=m=>11.94+(m-7.57)*8.06/8.53;
 const bilateral=p=>p.concat(p.slice().reverse().map(([x,z])=>[x,-z]));
 function casing(p,b,t,c,top=deck){
  const a=at(p,b),u=at(p,t);
  band(a,u,c);
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[])){
   quad(u[i],u[j],u[k],u[k],top);quad(a[k],a[j],a[i],a[i],shade)
  }
 }
 function trim(p,y,h,c){
  for(let j=1;j<p.length;j++){
   const [x,z]=p[j-1],[u,v]=p[j];
   quad([x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z],c);
   line([x,y+h,z],[u,y+h,v],.036,edge)
  }
 }
 const sill=H(9.93),galleryY=H(13.82),tubY=H(13.004);
 const foot=[[-10.81,3.38],[-1.76,8.49],[.77,8.49],[.77,7.79],[2.02,7.79]];
 casing(bilateral(foot),11.925,sill,wall);
 const shaft=[[-7.06,1.97],[-2.75,3.51],[1.04,3.51],[2.11,2.66]];
 casing(bilateral(shaft),sill,22.08,wall);
 const nose=[[-13.15,1.48],[-12.03,2.26],[-11.03,2.74],[-10.39,2.84],[-9.86,2.72],[-9.4,2.41],[-9.09,1.77],[-8.94,1.1]];
 casing(bilateral(nose),11.93,galleryY,wall);
 const walk=[[-14.63,2.3],[-11.97,4.07],[-8.87,4.07],[-6.64,5.34],[-6.14,4.8],[-3.79,4.8],[-3.79,7.32],[-1.76,8.49],[1.16,8.49]];
 casing(bilateral(walk),galleryY-.085,galleryY,shade);
 const navLower=bilateral([[-15.8,1.38],[-14.65,2.33],[-13.28,1.65],[-10.97,2.94],[-10.28,3.04],[-9.78,2.9],[-8.16,2.91],[-7.06,2.92]]);
 casing(navLower,galleryY,19.92,wall);
 for(const s of sides){
  const side=p=>p.map(([x,z])=>[x,z*s]);
  casing(side([[-3.22,5.7],[-3.22,7.67],[-1.76,8.49],[1.16,8.49],[1.16,5.7]]),sill,galleryY-.085,wall);
  trim(side(walk.slice(0,7)),galleryY,1.19,wallLt);
  trim(side(walk.slice(6)),galleryY,.46,wall);
  const forward=side([[-15.8,1.38],[-14.65,2.33],[-13.28,1.65],[-10.97,2.94],[-10.28,3.04],[-9.78,2.9],[-8.16,2.91],[-7.06,2.92]]);
  trim(forward,19.89,.065,edge);
  for(let j of [1,3,6]){
   const [x,z]=forward[j-1],[u,v]=forward[j],ang=-Math.atan2(v-z,u-x);
   for(let t of [.27,.73])box(x+t*(u-x)-.026,19.39,z+t*(v-z)+s*.021,.39*Math.hypot(u-x,v-z),j===1?.47:.16,.06,shadowRecess,[0,ang,0])
  }
  box(-15.83,19.34,s*.65,.08,.47,1.02,shadowRecess);
  // Outboard passage and recessed lower deck ports.
  const Z=x=>s*(3.38+(x+10.81)*5.11/9.05);
  for(let x of [-9.36,-7.74,-5.53,-3.1]){
   const v=V(-.565,0,s).normalize();
   cyl(x,13.58,Z(x),.2,.115,porthole,18,1,v);
   put(rim,x-.03,13.58,Z(x)+s*.054,.215,.215,.14,wallLt,[0,-s*.515,0])
  }
  for(let i=0;i<=8;i++){
   const x=-10.76+i*.936;
   line([x,sill,Z(x)],[x,sill+.92,Z(x)],.032,pale)
  }
  for(let h of [.46,.92])line([-10.76,sill+h,Z(-10.76)],[-3.22,sill+h,Z(-3.22)],.029,pale);
  for(let x of [-8.2,-4.38])line([x,sill,s*3.99],[x,galleryY,s*3.99],.079,steel);
  for(let x of [-5.81,-4.48,-1.92,-.75,.57]){
   const z=s*(x< -2.75?3.51+(x+2.75)*.357:3.51);
   for(let h of [15.54,20.87]){
    cyl(x,h,z,.155,.12,porthole,16,1,[pi/2,0,0]);put(rim,x,h,z+s*.06,.168,.168,.13,edge)
   }
  }
  box(-.7,15.62,s*3.58,.92,1.99,.11,wallLt);
  for(let x of [-.24,.48])line([x,sill,s*3.67],[x,galleryY,s*3.67],.044,pale);
  // D-shaped open gun platform, tri-optic station and access stair.
  const tub=side([[-6.62,4.74],[-6.62,7.14],[-6.43,7.85],[-5.9,8.36],[-5.2,8.55],[-4.49,8.36],[-3.98,7.85],[-3.79,7.14],[-3.79,4.74]]);
  casing(tub,tubY-.14,tubY,shade);
  trim(tub,tubY,.91,wallLt);
  for(let x of [-5.95,-4.49]){
   box(x,tubY+.36,s*5.05,1.19,.68,.55,wall);
   line([x,sill,s*4.89],[x,tubY-.14,s*6.63],.08,shade)
  }
  const z=7.218*s;
  cyl(-1.115,galleryY+.17,z,.87,.34,shade,12);
  cyl(-1.115,galleryY+.57,z,.66,.65,wallLt,12);
  line([-2.34,galleryY+.94,z],[.12,galleryY+.94,z],.114,edge);
  for(let k of [-.465,0,.465]){
   box(-1.115+k,galleryY+1.01,z,.406,.92,1.08,wallLt);
   for(let y of [.84,1.18])cyl(-1.115+k,galleryY+y,z+s*.555,.115,.1,porthole,10,1,[pi/2,0,0])
  }
  box(.5,galleryY-.36,s*8.52,.56,.4,.08,s>0?0xa33829:0x306f50);
  ladder(1.75,sill,s*7.65,galleryY-sill,-.18);
  casing(side([[1.16,7.17],[1.16,8.24],[2.11,8.24],[2.11,7.17]]),sill-.09,sill,shade);
  ladder(3.55,11.96,s*8.03,sill-11.96,-1.54);
  for(let k of sides)line([3.55,12.72,s*8.03+k*.39],[2.01,sill+.76,s*8.03+k*.39],.036,pale)
 }

 // FD005 SOM 5m cylindrical conning director atop navigation bridge (X=-10.36m, codeY=20.2..23.2, 5.5m bar)
 cyl(-10.36,20.15,0,1.6,.46,shade,32);
 cyl(-10.36,21.65,0,1.22,2.55,wallLt,32);
 cyl(-10.36,22.98,0,1.28,.14,deck,32);
 line([-10.36,21.95,-2.65],[-10.36,21.95,2.65],.25,edge);
 for(let s of sides){
  box(-10.36,21.95,s*2.68,.44,.44,.3,wall);
  box(-10.6,21.95,s*2.68,.07,.24,.18,porthole);
 }
 for(let i=-1;i<=1;i++)box(-11.6,22.58,i*.42,.07,.3,.3,porthole);
 // Return gallery, central landing and its handrails.
 casing(bilateral([[-8.17,2.91],[-7.02,2.91],[-5.39,2.59]]),19.73,19.92,wall);
 for(let s of sides){
  const z=s*2.89;
  for(let x of [-7.97,-7.27,-6.57])line([x,19.91,z],[x,20.75,z],.034,pale);
  for(let h of [20.31,20.75])line([-7.97,h,z],[-6.57,h,z],.031,pale);
  // Open steel grating and stanchions on the lower passage.
  for(let i=0;i<30;i++){
   let x=-9.6+i*.212,zt=3.38+(x+10.81)*.5646;
   line([x,sill+.014,s*3.25],[x,sill+.014,s*(zt-.09)],.013,shade)
  }
  for(let k=0;k<6;k++)line([-9.43,sill+.013,s*(3.38+k*.092)],[-3.25,sill+.013,s*(3.38+k*.092)],.014,shade);
  for(let x of [-8.09,-7.35])line([x,sill,2.23*s],[x,galleryY,2.23*s],.049,pale);
  for(let j=0;j<11;j++)box(-7.72,14.3+.317*j,s*2.23,.78,.066,.081,steel);
  for(let h of [15.09,16.87])line([-13.1,h,s*1.51],[-11.99,h,s*2.29],.034,shade);
  for(let x of [-2.39,-1.64])line([x,galleryY,s*3.58],[x,21.95,s*3.58],.04,pale);
  box(-.09,19.25,s*3.6,.94,2.03,.15,wallLt);
  box(-.24,19.21,s*3.7,.31,.061,.09,steel);
  for(let j=0;j<3;j++)box(-1.8+j*.14,18.35,s*3.65,.085,1.03,.085,shade);
  for(let k of sides)box(-5.19+k*.6,tubY+.43,s*5.15,1.08,.46,.46,wallLt);
  box(.61,galleryY+.12,s*8.31,.56,.67,.34,shade);
  for(let i=0;i<5;i++)box(.61,galleryY-.11+i*.12,s*8.496,.52,.034,.045,edge);
  for(let k of sides){
   const u=s*7.65+k*.39;
   line([1.75,sill+.72,u],[1.57,galleryY+.65,u],.04,edge);
   line([1.57,galleryY+.65,u],[1.08,galleryY+.65,u],.04,edge)
  }
  box(1.38,galleryY-.07,s*7.65,.47,.14,1.01,deck);
  // Small boat stowed inboard, parallel to the diagonal passage.
  const pt=(u,h,v)=>[-6.57+.87*u-.49*v,12.02+h,s*(7.36+.49*u+.87*v)];
  const shellBoat=(h,f)=>ring(0,0,0,2.23*f,.64*f,20,1.28).map(([u,_,v])=>pt(u,h,v));
  band(shellBoat(.17,.48),shellBoat(.94,1),shade);
  band(shellBoat(.94,1),shellBoat(1,1),pale);
  band(shellBoat(.2,.47),shellBoat(.95,.95),wood);
  for(let j=-2;j<=2;j++)line(pt(j*.55,.76,-.46),pt(j*.55,.76,.46),.073,wood);
  for(let j of sides)line(pt(j,.04,0),pt(j,.35,0),.11,steel)
 }




 // 2. WAIST OVERHANGING GALLERIES & OBSERVATION DECK (codeY 22.0 -> 28.2)
 // ==========================================================================
 const waistGal1=[
  [-7.2,-3.04],[-3,-4.74],[-1,-5.51],[1,-4.8],[2.8,-4.8],[3.7,-3.15],
  [3.7,3.15],[2.8,4.8],[1,4.8],[-1,5.51],[-3,4.74],[-7.2,3.04]
 ];
 prism(waistGal1,22.0,1.55,wall);
 deckSlab(waistGal1,23.62,true,.84);
 // Recessed tower and continuous steel observation gallery.
 const waistCore=oct(cx,3.98,3.51,.58);
 prism(waistCore,23.60,3.08,wall);
 prism(waistCore,23.62,.16,shade);
 const shoulder=oct(cx,4.21,3.51,.65);
 const galleryPlan=[[-6.58,-2.36],[-5.69,-3.69],[-4.92,-4.13],[1.68,-4.13],[2.98,-3.46],[3.32,-2.65],
 [3.32,2.65],[2.98,3.46],[1.68,4.13],[-4.92,4.13],[-5.69,3.69],[-6.58,2.36]];
 const inset=galleryPlan.map(([x,z])=>[cx+(x-cx)*.84,z*.705]);
 prism(inset,25.24,1.03,wall,galleryPlan);
 prism(galleryPlan,26.27,.28,wallLt);
 deckSlab(galleryPlan,26.67,false);
 prism(shoulder,26.66,1.16,wall);
 for(let z of [-1.34,0,1.34]){
  line([-5.2,24.54,z],[-5.31,24.54,z],.21,wallLt);
  line([-5.31,24.54,z],[-5.335,24.54,z],.158,porthole);
 }
 for(let s of sides){
  for(let x of [-3.98,-2.75,-1.34,.1,1.42]){
   quad([x,20.85,s*3.4],[x,22,s*3.4],[x,22,s*4.55],[x,21.65,s*4.55],shade);
   line([x,20.9,s*3.4],[x,21.98,s*4.54],.065,steel);
  }
  // Instrument bays share a common deck, with no freestanding columns.
  let path=[[-6.58,0],[-6.58,2.36],[-5.69,3.69],[-4.92,4.13]];
  for(let [x,r,isLight] of [[-3.57,.79,false],[.52,1.02,true]]){
   const outline=[[x-r,3.02],[x-r,4.10]];
   for(let i=1;i<=8;i++)outline.push([x-r*Math.cos(i*pi/8),4.10+r*Math.sin(i*pi/8)]);
   outline.push([x+r,3.02]);
   const outer=outline.map(([u,z])=>[u,s*z]);
   const foot=outline.map(([u,z])=>[x+(u-x)*.88,s*(2.68+(z-3.02)*.44)]);
   prism(foot,25.52,.67,wall,outer);
   prism(outer,26.19,.43,wallLt);
   prism(outer,26.62,.062,deck);
   path.push(...outline.slice(1,-1));
   optDevice(x,26.68,s*4.02,isLight?.68:.53,isLight);
  }
  path.push([1.68,4.13],[2.98,3.46],[3.32,2.65],[3.32,0]);
  for(let i=1;i<path.length;i++){
   let [x,z]=path[i-1],[u,v]=path[i];
   let P=(t,h)=>[x+t*(u-x),26.67+h,s*(z+t*(v-z))];
   for(let h of [.02,.42,.86])line(P(0,h),P(1,h),h===.02?.042:.025,edge);
   let count=Math.ceil(Math.hypot(u-x,v-z)/1.28);
   for(let j=0;j<count;j++)line(P(j/count,0),P(j/count,.86),.031,pale);
  }
  for(let x of [-4.56,-2.62,-.52,1.6]){
   quad([x,24.49,s*3.49],[x,25.88,s*3.49],[x,26.28,s*4.09],[x,26.06,s*4.09],shade);
   line([x,24.49,s*2.81],[x,26.06,s*4.09],.048,edge);
  }
  louver(-1.54,24.56,s*3.52,1.26,.53,s);
  for(let x of [-3.6,.59]){
   line([x,24.55,s*3.49],[x,24.55,s*3.57],.224,wallLt);
   line([x,24.55,s*3.57],[x,24.55,s*3.59],.163,porthole);
  }
  for(let x of [-3.82,-2.05,-.28,1.35])box(x,27.28,s*3.53,.66,.23,.05,porthole);
 }
 // V22. Coordinates measured in metres above water.
 const Y=m=>(m+3.1)/.96;
 const neck22=oct(cx,2.95,3.51,.52);
 prism(neck22,27.8,Y(25.5)-27.8,wall);
 const hall22=bilateral([[-7.19,1.97],[-5.04,2.72],[-2.76,3.51],[1.73,3.51],[2.3,2.92]]);
 prism(oct(cx,2.95,3.51,.52),Y(25.12),.4,shade,oct(-2.44,4.74,3.5,1.2));
 casing(hall22,Y(25.49),Y(26.58),wall,shade);
 windowBand(hall22,Y(26.58),.56);
 casing(hall22,Y(26.58)+.56,Y(28.27),wallLt);
 const rim22=bilateral([[-7.14,2.58],[-6.58,2.85],[-5.04,3.37],[-4.62,3.49],[-4.35,3.98],[-3.05,3.98],[-2.76,3.49],[.62,3.49],[1.8,4.32],[2.3,3.77],[2.3,2.92]]);
 casing(rim22,Y(28.26),Y(28.37),shade,0x454857);
 trim([...rim22,rim22[0]],Y(28.37),1.12,wallLt);
 clockFace(-7.21,Y(28.27),-1);
 cyl(cx,Y(28.84),0,2.55,1.04,wall,32);
 for(const s of sides){
  const cab=oct(-6.37,.75,1,.25).map(([x,z])=>[x,z+s*1.57]);
  casing(cab,Y(28.37),Y(29.78),wall,0x555866);
  box(-7.13,Y(29.38),s*1.57,.05,.2,1.25,shade);
  for(const x of [-3.7,1.44]){
   const z=s*(x>0?3.09:3.32);
   cyl(x,Y(28.55),z,.59,.38,shade,10);
   for(let k=0;k<6;k++){
    const a=k*pi/3;
    line([x+.56*Math.cos(a),Y(28.7),z+.56*Math.sin(a)],[x,Y(29.88),z],.035,edge)
   }
   line([x,Y(28.65),z],[x,Y(29.72),z],.115,dark);
  }
  // Separate tapered forward and aft signal spars.
  for(const [x,z,X,Z] of [[-4.93,2.62,-10.556,9.045],[2,4.33,8.298,12.89]]){
   const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
   const P=(u,v=0,h=0)=>[x+dx*u+dz*v/len,Y(28.02+.1*u+h),s*(z+dz*u-dx*v/len)];
   const section=u=>{const w=.26-.16*u,h=.25-.2*u;return [P(u,w,h),P(u,-w,h),P(u,-w,-h),P(u,w,-h)]};
   // Carry the heels through the overhang to the bridge wall.
   band(section(-.18),section(0),wall,true);
   band(section(0),section(1),wallLt,true);
   line(P(-.15,0,-.85),P(.055,0,-.18),.106,shade);
   line(P(-.1,0,-.36),P(-.1,0,.29),.22,wall);
   
   line(P(0,0,.27),P(1,0,.08),.034,edge);
   for(let k=0;k<15;k++){
    const u=k/15,w=.263-.16*u;
    for(let side of sides)line(P(u,side*w),P(u+.04,side*(w-.0064)),.077-.054*u,shade);
   }
   for(const u of [.16,.57,.88])line(P(u),P(u,0,.88),.03,steel);
   line(P(0,0,1.26),P(.88,0,.88),.019,rope);
   line(P(.88,0,.88),P(1),.019,rope);
   for(let j=0;j<4;j++)line(P(.37+j*.2),[x<0?-3.95+j*.28:1.3+j*.26,26.7,s*4.1],.015,rope);
  }
  line([-10.556,Y(28.12),s*9.045],[8.298,Y(28.12),s*12.89],.016,rope);
 }
 cyl(-6.59,Y(28.86),0,.15,1,gold,10);
 // Offset heads and galleries. Optical axes are aft of the rotation axis.
 const dirX=cx;
 for(const [i,b,t,r,axis,h,span,front] of [
  [0,29.334,32.133,2.37,-.697,30.93,6.36,-4.54],
  [1,32.133,34.177,1.81,-.102,33.35,3.127,-4.04],
  [2,34.177,36.57,1.39,-.504,35.76,2.791,-2.88]
 ]){
  const lo=Y(b),hi=Y(t),rr=i?.19:.3;
  cyl(cx,lo+.1,0,r+.15,.2,shade,32);
  cyl(cx,(lo+hi)/2,0,r,hi-lo-.08,wall,32);
  for(const y of [lo+.26,hi-.29,hi-.04])cyl(cx,y,0,r+.038,.065,y===hi-.04?deck:wallLt,32);
  const hood=oct(front+.56,.56,i?.89:1.21,.18);
  casing(hood,lo+.23,hi-.11,wallLt,shade);
  for(const s of sides){
   box(front+.51,lo+.56,s*(i?.9:1.22),.42,.52,.08,wall);
   line([front+.32,lo+.57,s*(i?.9:1.22)],[front+.32,lo+.57,s*(i?.98:1.3)],.092,dark);
   for(let j=0;j<3;j++){
    let a=.16+j*.31;
    line([cx-r*Math.sin(a),hi-.49,s*r*Math.cos(a)],[cx-(r+.09)*Math.sin(a),hi-.49,s*(r+.09)*Math.cos(a)],.074,shade)
   }
  }
  for(let j=-1;j<=1;j++)box(front-.015,hi-.46,j*(i?.49:.69),.045,.24,i?.4:.59,porthole);
  for(const s of sides){
   const p=z=>[axis,Y(h),s*z];
   line(p(.4),p(span-.04),rr,edge);
   line(p(r-.38),p(r+.16),rr*1.32,wallLt);
   line(p(span-.23),p(span-.19),rr*1.15,shade);
   for(const z of [r-.16,span-.45])line(p(z),p(z+.16),rr+.048,wallLt);
   box(axis,Y(h),s*(span-.16),rr*2.68,rr*2,.32,edge);
   box(axis-rr*1.35,Y(h),s*(span-.16),.04,rr,.19,glass);
   const x=cx-r*.54,z=s*(r*.86+.09);
   for(let a of [-.25,.25])line([x+a,lo,z],[x+a,hi+.15,z],.026,edge);
   for(let y=lo+.19;y<hi+.1;y+=.3)line([x-.25,y,z],[x+.25,y,z],.024,edge);
  }
  const path=ring(cx+[.48,.04,.18][i],hi,0,[3.21,2.37,1.55][i],[3.37,2.43,1.75][i],32,.85);
  band(path.map(([x,y,z])=>[x,y-.1,z]),path,i?shade:0x484b52,true);
  rail(path,i===2?.98:.93);
  for(let k=0;k<32;k+=4){
   const [x,y,z]=path[k];line([x,y-.1,z],[cx+(x-cx)*.6,y-.61,z*.6],.048,shade);
  }
 }
 cyl(cx,Y(37.05),0,.96,1,wall,24);
 box(-2.12,Y(37.05),0,.47,1.02,1.44,wallLt);
 cyl(dirX,46.2,0,.105,9.36,dark,12,.22);

 for(let s of sides){
  line([dirX,41.25,s*1.28],[dirX,47.2,0],.019,rope);
  line([dirX+s*1.12,41.18,0],[dirX,47.2,0],.018,rope);
  for(let [a,b,c,r] of [[42.8,45.1,45.25,.68],[48.0,49.1,50.65,.3]]){
   for(let v of [[s*r,0],[0,s*r]]){
    let mid=[dirX+v[0],b,v[1]];
    line([dirX,a,0],mid,.028,steel);line(mid,[dirX,c,0],.028,steel);
   }
  }
  line([dirX,47.2,0],[dirX+s*1.15,47.2,s*.52],.028,steel);
  line([dirX,47.2,0],[dirX+s*.38,47.2,-s*1.26],.028,steel);
 }
 for(let s of sides)for(let x of [-2.7,-.34])for(let u of [-1,1])line([x,12,s*10.43+u*.88],[x,12.95,s*10.43-u*.88],.066,steel);

// Bridge-side dials & authentic signal flags hanging from lateral yardarm
function dial(x,y,z,s,r){
 const q=(u,v,d)=>[x+u*r,y+v*r,z+s*d];
 line(q(0,0,-.17),q(0,0,.1),r,0x15191b);put(rim,...q(0,0,.122),r,r,.36,shade);
 for(let i=0;i<12;i++){
  let a=i*pi/6;
  line(q(.76*Math.sin(a),.76*Math.cos(a),.15),q(.94*Math.sin(a),.94*Math.cos(a),.15),r*.04,gold);
 }
 line(q(0,-.16,.16),q(0,.84,.16),.04,gold);line(q(0,0,.16),q(-.43,-.29,.16),.038,gold);
}

for(let s of sides){
 dial(-3.7,Y(28.69),s*3.98,s,.76);
 dial(-7.37,18.43,s*5.0,s,.35);
 {
  let A=[-8.137,Y(28.077),s*6.282],B=[-3.67,26.7,s*4.1];
  let F=t=>V(...A).lerp(V(...B),t).toArray();
  for(let j=0;j<4;j++){let t=.08+j*.18;flag(F(t),F(t+.14),1.02,[2,7,5,6][j]);}
 }
 if(s>0){
  let A=[7.668,Y(28.11),s*12.034],B=[3.2,23.8,s*3.2];
  line(A,B,.018,rope);
  let F=t=>V(...A).lerp(V(...B),t).toArray();
  flag(F(.06),F(.26),2.95,0);
 }
 for(let i=0;i<4;i++){
  let a=V(2+.63*i,Y(28.02+i*.01),s*(4.33+i*.856)),b=V(45.1,36.2,s*(2.8+i));
  line(a.toArray(),b.toArray(),.018,rope);line(b.toArray(),[34,15,s*(3+i)],.024,rope);
  if(!i)for(let u of [.067,.12,.34,.371,.58,.61,.8,.84]){
   let p=a.clone().lerp(b,u);put(rim,p.x,p.y,p.z,.32,.32,.32,steel,[0,pi/2,0]);
  }
 }
 // Travelling cradles and an angled motor launch beside the bridge
 let local=(u,h,v)=>[-10.48+u*.88-v*.475,12+h,s*(9.24+u*.475+v*.88)];
 let r=(h,f)=>ring(0,0,0,5.04*f,1.23*f,32,1.23).map(([u,_,v])=>local(u,h,v));
 band(r(.45,.63),r(1.37,1),0x293d54,true);band(r(1.37,1),r(1.54,1.01),0x997253,true);
 for(let u of [-2.7,2.7]){
 line(local(u,.09,-.96),local(u,.09,.96),.102,steel);
 for(let v of [-.86,.86])line(local(u,.04,v),local(u,1.06,v),.066,pale)}
 let B=(u,h,v,w,t,d,c)=>box(...local(u,h,v),w,t,d,c,[0,-s*.495,0]);
 B(.33,1.94,0,4.24,.86,1.67,0x624737);B(.33,2.4,0,4.51,.13,1.86,0xe3dbc9);
 for(let k of sides){
 for(let j=0;j<6;j++)B(-1.31+j*.65,2.02,k*.84,.55,.49,.038,black);
 line(local(2.72*k,0,-.93),local(2.72*k,.86,.93),.079,pale);line(local(2.72*k,0,.93),local(2.72*k,.86,-.93),.079,pale)}
 B(-2.87,1.71,0,1.48,.33,1.1,white);put(hoop,...local(-2.86,1.95,0),.7,.7,.7,red,[pi/2,0,0]);
}
}

ship=false;
const wake=new T.Vector4(), trail=Array.from({length:11},()=>new T.Vector2()),speed14=2.05;
const tide={value:0}, daylight={value:1};
let tracking=false,course14;
const harborActors=[],portExtras=new T.Group();
function moving(build,run){
 const key='portsolid',lit='portlit',o=new T.Group();
 for(let k of [key,lit]){let a=groups.get(k);if(a)groups.delete(k);o.userData[k]=a}
 build();
 for(let k of [key,lit]){
  if(groups.has(k)){
   const [a,b,i]=groups.get(k),g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(b,3));g.setIndex(i);g.computeVertexNormals();
   const m=new T.Mesh(g,k===lit?new T.MeshBasicMaterial({color:0xffdf95}):new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
   m.receiveShadow=true;m.castShadow=true;o.add(m);groups.delete(k)
  }
  if(o.userData[k])groups.set(k,o.userData[k]);delete o.userData[k]
 }
 portExtras.add(o);harborActors.push(t=>run(o,t));run(o,0);return o
}
const dioBounds={x0:-124,x1:124,z0:-143,z1:85,baseY:-31};
let dioWaterWalls,dioBeam,dioStars,dioHalos,shipHalos,dioPools,poolMat,dioLights=[];const uHaloGlow={value:0},uHaloScale={value:900};
{
 const limestone=0xe2caa2,quay=0x998c78,iron=0x39464a,slate=0x736758,clay=0xc25c3c,cream=0xffeaca,craneYel=0xca8837,earth=0x654936,sand=0xb9a587;
 const {x0,x1,z0,z1,baseY}=dioBounds;
 const pick=a=>a[Math.floor(rand()*a.length)], rock=(x,y,z,w,h,d,c)=>put(stone,x,y,z,w,h,d,c,[rand()*.28,rand()*6,rand()*.4]);
 function dioHeight(x,z){
 let coast=-55+Math.max(0,1-((x+116)/24)**2)*36+Math.max(0,1-((x-122)/14)**2)*19;
 let q=coast-z;
 // A shallow broken outer shelf, keeping the berth and launch channel deep.
 const shelf=T.MathUtils.smoothstep(z,43,82)*(6.6+1.9*Math.sin(x*.139+z*.13)+.6*Math.cos(x*.46-z*.21));
 if(q<0)return shelf-Math.min(1,-q/9)*(18+2*Math.sin(x*.07)+1.6*Math.cos(z*.18+x*.11)+.89*Math.sin(x*.28+z*.28));
 const cape=Math.exp(-(((x+113)/14)**2+((z+37)/18)**2));
 // Fade the headland into the quay outside the road and both kerbs.
 const ramp=T.MathUtils.smoothstep(z,-55,-43);
 // Gentle Provençal limestone hillside behind the upper terrace (z = -93 .. -143), ~18-26 deg natural slope.
 const westTerrace=1-T.MathUtils.smoothstep(x,76,98);
 const backFoot=T.MathUtils.smoothstep(-z,93,109)*(2.1+4.3*westTerrace);
 const hillT=T.MathUtils.smoothstep(-z,102,143);
 const hillProfile=10.6+3.1*Math.cos((x+74)*.042)+1.9*Math.sin(x*.082+z*.024)+.75*Math.cos(x*.16-z*.09)
  +3.4*Math.exp(-((x+88)**2)/1600)+2.4*Math.exp(-((x-24)**2)/1700)-2.7*Math.exp(-((x-72)**2)/950);
 return Math.min(1,q/4)*(3.82+cape*ramp*6.6+backFoot+hillT*hillProfile)
 }
 const nx=248,nz=228;
 const grid=[];
 for(let j=0;j<=nz;j++){
  let row=[];
  for(let i=0;i<=nx;i++){
   let x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz,y=dioHeight(x,z);
   row.push([x,y,z]);
  }
  grid.push(row);
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  let A=grid[j][i],B=grid[j][i+1],C=grid[j+1][i+1],D=grid[j+1][i];
  let avgY=(A[1]+B[1]+C[1]+D[1])*.25;
  let slope=Math.max(Math.abs(A[1]-C[1]),Math.abs(B[1]-D[1]));
  let c=avgY<-1.2?(avgY<-11?0x3a5a59:0x58796e):avgY<2.2?sand:avgY<14?(rand()<.5?0x898655:0x8e8e5b):slope>.62?0xb8ad94:0x60724c;
  if(avgY< -4)c=zColor(A[0],A[2],avgY);
  if(A[2]< -104&&avgY>6)c=slope>.58?0xd3c6ac:avgY>21?(rand()<.45?0x7c8653:0x627349):(rand()<.5?0x8c8757:0x76814f);
  quad(A,B,C,D,c);
 }
 // Cutaway earth/rock side skirts around all 4 perimeter edges
 const skirt=(pts,flip)=>{
  for(let i=0;i<pts.length-1;i++){
   let a=pts[i],b=pts[i+1],a0=[a[0],baseY,a[2]],b0=[b[0],baseY,b[2]];
   if(a[2]===z1&&b[2]===z1){
    const layers=([x,y,z])=>{
     const marl=y-.65-.22*Math.sin(x*.49)-.12*Math.cos(x*1.72);
     const rockTop=marl-1.6-.61*Math.sin(x*.26)-.39*Math.cos(x*.68);
     const fold=-23+.85*Math.cos(x*.11)+.54*Math.sin(x*.42);
     return [y,marl,rockTop,rockTop-.28,(rockTop+fold)*.5,fold,fold-.49,baseY].map(h=>[x,h,z])
    };
    const left=layers(a),right=layers(b);
    [0xc1ac83,0x89765a,0x675945,0x8e816b,0x73634f,0x514639,0x5b4b42].forEach((c,j)=>quad(right[j],left[j],left[j+1],right[j+1],c))
   }else if(flip)quad(b,a,a0,b0,earth);else quad(a,b,b0,a0,earth);
  }
 };
 skirt(grid[0],false);skirt(grid[nz],true);
 skirt(grid.map(r=>r[0]),true);skirt(grid.map(r=>r[nx]),false);
 quad([x0,baseY,z0],[x1,baseY,z0],[x1,baseY,z1],[x0,baseY,z1],0x2e251e);

 // Translucent sea cutaway walls along the 4 edges where seabed < 0
 const wPos=[];
 const addWaterWall=(pts,flip)=>{
  for(let i=0;i<pts.length-1;i++){
   let a=pts[i],b=pts[i+1];
   if(a[1]>=0&&b[1]>=0)continue;
   let ay=Math.min(0,a[1]),by=Math.min(0,b[1]);
   let A=[a[0],0,a[2]],B=[b[0],0,b[2]],A0=[a[0],ay,a[2]],B0=[b[0],by,b[2]];
   if(flip)wPos.push(...B,...A,...A0,...B,...A0,...B0);
   else wPos.push(...A,...B,...B0,...A,...B0,...A0);
  }
 };
 addWaterWall(grid[0],false);addWaterWall(grid[nz],true);
 addWaterWall(grid.map(r=>r[0]),true);addWaterWall(grid.map(r=>r[nx]),false);
 let wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wPos,3));wg.computeVertexNormals();
 dioWaterWalls=new T.Mesh(wg,new T.MeshPhysicalMaterial({color:0x2b8597,roughness:.18,metalness:.05,transparent:true,opacity:.56,side:T.DoubleSide,depthWrite:false}));

 // Depth-dependent light absorption along the exposed water section.
 dioWaterWalls.material=new T.ShaderMaterial({uniforms:{tide,daylight},side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}`,
 fragmentShader:`varying vec3 P;uniform float tide,daylight;
 void main(){float d=-P.y,k=P.x+P.z;
 float rays=pow(.5+.5*sin(k*.41+d*.36+sin(k*.61+tide*.58)+sin(k*.21-tide*.4)),4.);
 vec3 c=mix(vec3(.007,.225,.244),vec3(.001,.031,.061),smoothstep(0.,21.,d));
 c+=vec3(.06,.23,.2)*rays*exp(-d*.16)+vec3(.23,.46,.44)*exp(-d*5.);
 gl_FragColor=vec4(c*daylight,.32+.28*smoothstep(3.,22.,d));
 #include <colorspace_fragment>
 }`});
 dioWaterWalls.renderOrder=3;
 // === 1940 FRENCH NAVAL BASE (ARSENAL / BASE NAVALE) PIER & QUAY SYSTEM ===
 // 1) Detached reinforced-concrete naval outfitting pier (Quai d'Armement): x=-78..78, z=-41..-24 (17 m wide)
 //    Leaves a 14 m deep open-ended inner naval basin (z=-55..-41) hosting 1:1 French Cruiser Submarine SURCOUF!
 const navySteel=0x526470,olive=0x4f5a44,concrete=0x8d887e,tankGray=0xd2cfc6;
 box(0,-7,-32.5,156,21,17,quay);
 box(0,3.6,-32.5,157,.55,18,limestone);
 // Stone seawall along the north inner-basin embankment (inset 0.35m from x=±124 skirt to eliminate Z-fighting!)
 box(0,-7,-56.6,247.2,21,2.6,quay);
 box(0,3.56,-56.3,247.1,.52,3.0,limestone);
 // Wide double-lane reinforced concrete main naval access bridge (Passerelle Principale) at x=-38 (width 12m),
 // keeping the eastern inner naval basin open to the sea so Surcouf has a clear exit channel!
 {
  const bx=-38;
  box(bx,3.4,-48,12.2,.95,14.8,concrete);
  box(bx,3.86,-48,11.6,.12,14.6,0x7e7a74);
  for(let pz of [-52.2,-44.2])for(let px of [-4.6,0,4.6])cyl(bx+px,-6.5,pz,.62,19.8,concrete,10);
  for(let s of sides){
   const rx=bx+s*5.85;
   box(rx,4.45,-48,.14,.12,14.2,iron);
   box(rx,4.9,-48,.14,.12,14.2,iron);
   for(let lz=-54.2;lz<=-41.8;lz+=3.1)box(rx,4.42,lz,.14,1.08,.14,iron);
   for(let lz of [-51.5,-44.5]){
    cyl(rx,6.4,lz,.11,4.8,iron,8);
    line([rx,8.7,lz],[rx-s*.65,8.95,lz],.07,iron);
    cyl(rx-s*.65,8.72,lz,.26,.42,'lit',8);
   }
  }
  for(let s of sides){
   box(bx+s*6.2,5.6,-55.8,1.2,3.4,1.2,limestone);
   box(bx+s*6.2,7.4,-55.8,1.4,.26,1.4,concrete);
   cyl(bx+s*6.2,7.85,-55.8,.32,.48,'lit',10);
  }
 }
 // Naval perimeter fence & stone piers along the harbour avenue (z=-56.4), open at main bridge gate (x=-38)
 for(let x=-102;x<=116;x+=6){
  if(x>-45&&x<-31)continue;
  box(x,4.72,-56.4,.42,1.65,.42,limestone);
  if(x<114&&!(x>-51&&x<-31)){
   box(x+3,5.28,-56.4,5.7,.09,.09,iron);
   box(x+3,4.28,-56.4,5.7,.09,.09,iron);
   for(let k=1;k<6;k++)box(x+k,4.78,-56.4,.06,1.05,.06,iron);
  }
 }
 // Pier north-edge safety railing (z=-40.9) + submarine berth bollards & fenders along north pier face (z=-41.1)
 for(let [xA,xB] of [[-77.5,-44.2],[-31.8,77.5]]){
  const cx=(xA+xB)/2,w=xB-xA;
  box(cx,4.9,-40.9,w,.09,.09,iron);
  box(cx,4.42,-40.9,w,.08,.08,iron);
  for(let rx=xA;rx<=xB+.1;rx+=3.8)box(rx,4.45,-40.9,.09,1.04,.09,iron);
 }
 for(let x=-24;x<=72;x+=16){
  box(x,1.6,-41.3,.75,4.1,.65,0x4c3a2b);
  cyl(x,4.12,-40.4,.32,.58,iron,10);
 }
 // Naval gate guardhouse (Corps de Garde), red-white barrier & French tricolore flagpole at west bridge
 box(-46.2,5.25,-54.2,3.6,2.8,3.2,0xd8cdb8);
 box(-46.2,6.8,-54.2,4.1,.38,3.7,navySteel);
 box(-46.2,5.45,-52.56,2.0,1.15,.1,'lit');
 cyl(-43.4,4.4,-53.5,.18,1.1,iron,8);
 line([-43.4,4.85,-53.5],[-38.2,6.4,-53.5],.07,red);
 line([-41.8,5.32,-53.5],[-39.8,5.93,-53.5],.075,white);
 cyl(-48.8,11.5,-50.5,.13,15.5,white,10,.65);
 for(let [i,col] of [[0,0x1d3b72],[1,white],[2,0xb8282b]])box(-48.8,17.9,-51.4-i*1.15,.08,1.9,1.15,col);

 // Detached Bow & Stern Mooring Dolphins (Ducs d'Albe) + steel truss catwalks
 for(let [dx,endX,shipX,colBeacon] of [[-93,-78,-95,0x2ca07a],[92,78,94,0xd9483b]]){
  box(dx,-7,-26.5,6.6,21,6.6,quay);
  box(dx,3.6,-26.5,7,.55,7,limestone);
  for(let s of sides)box(dx+s*2.2,1.6,-23.1,.7,4.2,.6,0x4c3a2b);
  cyl(dx-1.4,4.2,-25.4,.38,.72,iron,10);cyl(dx+1.4,4.2,-25.4,.38,.72,iron,10);
  cyl(dx,5.6,-28.6,.12,3.4,iron,8);cyl(dx,7.5,-28.6,.24,.36,colBeacon,8);cyl(dx,7.88,-28.6,.2,.26,'lit',8);
  const midX=(dx+endX)/2,span=Math.abs(dx-endX)-2.8;
  box(midX,3.62,-26.5,span,.28,2.1,navySteel);
  cyl(midX,-7,-26.5,.45,20.8,concrete,8);
  for(let s of sides){
   box(midX,4.68,-26.5+s*1.02,span,.08,.08,iron);
   for(let kx=Math.min(dx,endX)+2.5;kx<=Math.max(dx,endX)-2.5;kx+=2.6)box(kx,4.2,-26.5+s*1.02,.07,1.02,.07,iron);
  }
  const sa=shell(shipX,.94,-1);
  const hp=t=>[sa[0]+(dx-sa[0])*t,height12(sa[1])*(1-t)+4.25*t-2.4*t*(1-t),sa[2]*(1-t)-25.4*t];
  for(let j=0;j<10;j++)line(hp(j/10),hp((j+1)/10),.068,0x836040);
 }

 // West Arsenal Peninsula (x=-98..-49, z=-55..-45): Detailed French Fuel Oil Tanks (Mazout) + Ordnance Depot
 box(-73.5,-7,-50.4,49,21,10.6,quay);
 box(-73.5,3.58,-50.4,49.4,.52,11.0,limestone);
 // Twin detailed French Navy cylindrical fuel oil tanks with stiffening rings, dome vents, helical stairs & valve house
 for(let tx of [-89,-76.5]){
  cyl(tx,7.4,-50.4,4.85,7.1,tankGray,28);
  for(let ry of [5.4,7.4,9.4])cyl(tx,ry,-50.4,4.94,.16,0x9aa2a6,28);
  cyl(tx,11.1,-50.4,5.02,.36,navySteel,28);
  cyl(tx,11.52,-50.4,4.45,.52,tankGray,24,.78);
  cyl(tx,12.1,-50.4,.42,.7,iron,10);cyl(tx,12.48,-50.4,.62,.16,navySteel,10);
  rail(ring(tx,11.35,-50.4,4.82,4.82,24,1),.95);
  // Multi-flight external steel staircase hugging tank cylinder
  for(let st=0;st<12;st++){
   const a0=st*.16-.25,a1=(st+1)*.16-.25,y0=4.0+st*.6,y1=4.0+(st+1)*.6,rr=5.12;
   line([tx+rr*Math.cos(a0),y0,-50.4+rr*Math.sin(a0)],[tx+rr*Math.cos(a1),y1,-50.4+rr*Math.sin(a1)],.12,iron);
   line([tx+rr*Math.cos(a0),y0+.95,-50.4+rr*Math.sin(a0)],[tx+rr*Math.cos(a1),y1+.95,-50.4+rr*Math.sin(a1)],.05,iron);
  }
  // Pump manifold & pipe riser
  box(tx,4.6,-45.2,1.6,1.3,1.2,navySteel);
  cyl(tx+.4,5.45,-45.2,.24,.6,red,8);
 }
 line([-89,4.95,-45.0],[-44,4.95,-45.0],.18,0x2a3136);
 line([-44,4.95,-45.0],[-44,4.95,-39.8],.18,0x2a3136);
 line([-44,4.95,-39.8],[28,4.95,-39.8],.14,0x2a3136);
 for(let px=-86;px<=-46;px+=8)cyl(px,4.4,-45.0,.11,1.1,iron,6);
 // Detailed Naval Arsenal Ordnance Warehouse (stone pilasters, cornice, arched clerestory & gantry rail)
 box(-60,7.05,-50.4,16.8,6.4,8.6,0xd0c2aa);
 box(-60,10.35,-50.4,17.4,.36,9.2,limestone);
 for(let px of [-68.1,-63.9,-56.1,-51.9])box(px,7.05,-46.05,.58,6.4,.32,limestone);
 for(let s of sides)box(-60,11.4,-50.4+s*2.2,17.2,.32,4.8,navySteel,[s*.44,0,0]);
 for(let wx of [-65.2,-60,-54.8]){
  box(wx,6.0,-46.02,3.1,4.2,.18,0x34434a);
  box(wx,8.95,-46.02,2.4,1.05,.14,'lit');
  for(let k=-1;k<=1;k++)box(wx+k*.75,6.0,-45.92,.08,4.1,.08,iron);
 }

 // Wooden pier fenders, mooring bollards & dense warm naval berth lamps (every 16 m along pier!)
 for(let x=-76;x<=76;x+=14){
  box(x,1.6,-23.7,.9,4.2,.8,0x4c3a2b);
  cyl(x,4.15,-25.2,.36,.65,iron,10);
 }
 for(let x=-72;x<=72;x+=16){
  cyl(x,6.55,-25.8,.13,5.5,iron,8);
  line([x,9.25,-25.8],[x,9.48,-24.9],.08,iron);
  cyl(x,9.2,-24.85,.34,.52,'lit',8);
 }
 for(let x of [-66,-48,-18,12,44,68]){
  cyl(x,6.4,-40.3,.12,5.1,iron,8);
  cyl(x,9.1,-40.3,.3,.48,'lit',8);
 }

 // Two Naval Accommodation Ladders / Gangways (Coupées) boarding Dunkerque from the pier
 for(let gx of [-12,22]){
  const hullPt=shell(gx,.99,-1),topY=height12(hullPt[1])+.15,topZ=hullPt[2]-.25;
  const botY=3.95,botZ=-24.3,dz=topZ-botZ,dy=topY-botY,len=Math.hypot(dz,dy),ang=Math.atan2(dy,dz);
  box(gx,(topY+botY)/2,(topZ+botZ)/2,1.65,.18,len,wood,[-ang,0,0]);
  for(let s of sides){
   box(gx+s*.82,(topY+botY)/2+.55,(topZ+botZ)/2,.08,.95,len,white,[-ang,0,0]);
   line([gx+s*.82,botY+1.05,botZ],[gx+s*.82,topY+1.05,topZ],.055,iron);
  }
  cyl(gx-.95,5.25,botZ-.2,.07,2.6,iron,6);cyl(gx-.95,6.65,botZ-.2,.2,.3,'lit',8);
  cyl(gx+.95,topY+1.1,topZ,.06,2.1,iron,6);cyl(gx+.95,topY+2.2,topZ,.18,.26,'lit',8);
 }

 // Detailed 1940s French Navy Supply Trucks (Renault AHS style: grille, fenders, cab, ribbed canvas tilt)
 function navyTruck(x,z,yaw){
  const c=Math.cos(yaw),sn=Math.sin(yaw);
  const pt=(u,v,w)=>[x+u*c-w*sn,3.88+v,z+u*sn+w*c];
  box(...pt(0,.78,0),5.5,.28,1.98,0x252a2e,[0,-yaw,0]); // chassis rail
  box(...pt(2.85,.78,0),.22,.28,2.12,iron,[0,-yaw,0]); // front bumper
  box(...pt(1.95,1.22,0),1.35,.92,1.42,olive,[0,-yaw,0]); // engine bonnet
  box(...pt(2.65,1.22,0),.08,.76,1.18,0x2a312c,[0,-yaw,0]); // radiator grille
  box(...pt(.92,1.68,0),1.28,1.45,1.92,olive,[0,-yaw,0]); // cab
  box(...pt(1.58,1.82,0),.08,.62,1.62,glass,[0,-yaw,0]); // windshield
  for(let s of sides){
   box(...pt(.92,1.82,s*.97),.75,.56,.06,glass,[0,-yaw,0]); // side cab window
   box(...pt(1.75,.95,s*.94),1.45,.14,.42,0x3c4636,[0,-yaw,0]); // front fender
  }
  // Wooden cargo bed + ribbed canvas tilt hoops
  box(...pt(-1.18,1.32,0),3.1,.78,2.06,olive,[0,-yaw,0]);
  box(...pt(-1.18,2.18,0),3.02,1.12,1.98,0x73765e,[0,-yaw,0]);
  for(let rx of [-2.4,-1.6,-.8,0])box(...pt(rx,2.22,0),.09,1.2,2.04,0x585c48,[0,-yaw,0]);
  for(let wx of [-1.78,1.72])for(let wz of [-1.02,1.02]){
   cyl(...pt(wx,.48,wz),.48,.32,0x1d2023,12,1,[pi/2,0,-yaw]);
   cyl(...pt(wx,.48,wz*1.04),.22,.34,olive,10,1,[pi/2,0,-yaw]);
  }
  for(let hz of [-.68,.68])cyl(...pt(2.68,1.08,hz),.14,.14,'lit',8,1,[0,0,pi/2]);
 }
 navyTruck(-21,-34.8,.06);
 navyTruck(-38,-48.2,pi*.5);

 // Naval ammunition crates & brass/steel 330 mm ordnance shell pallets
 for(let [x,z] of [[-74,-34.8],[-66,-34.8],[-14,-35.2],[14,-35.2],[66,-34.8],[58,-34.8]]){
  for(let k=0;k<3;k++)box(x+(k-1)*2.25,4.78,z+(k%2)*1.55,2.05,1.72,1.9,k%2?olive:0x766d58);
 }
 for(let sx of [-48,38]){
  box(sx,4.02,-35.2,3.4,.28,2.4,wood);
  for(let r=0;r<2;r++)for(let k=0;k<5;k++){
   cyl(sx-1.2+k*.6,4.72,-35.7+r*1.0,.16,1.15,0x555c60,8);
   cyl(sx-1.2+k*.6,5.42,-35.7+r*1.0,.14,.32,0xcba254,8,.3);
  }
 }

 function portCrane(x,z,yaw){
  const c=Math.cos(yaw),sn=Math.sin(yaw);
  const pt=(u,v,w)=>[x+u*c-w*sn,3.8+v,z+u*sn+w*c];
  const L=(a,b,r,col)=>line(pt(...a),pt(...b),r,col);
  for(let a of [-2.4,2.4])for(let b of [-2.4,2.4])L([a,0,b],[a*.62,7.2,b*.62],.26,craneYel);
  box(...pt(0,7.4,0),4.6,.9,4.6,iron,[0,-yaw,0]);
  box(...pt(0,9.8,0),3.8,3.8,4.2,craneYel,[0,-yaw,0]);
  box(...pt(1.95,10.2,0),.12,1.6,2.8,glass,[0,-yaw,0]);
  // Lattice jib reaching toward the ship
  for(let s of [-.7,.7]){
   L([1.5,11.0,s],[18.5,24.5,s*.35],.16,craneYel);
   L([1.5,9.6,s],[18.5,24.5,s*.35],.13,craneYel);
   L([-1.4,11.6,s],[18.5,24.5,s*.35],.07,iron);
  }
  box(...pt(0,11.87,0),4.2,.26,4.56,iron,[0,-yaw,0]);
 for(let s of sides){
 box(...pt(0,10.37,2.15*s),3,.97,.17,glass,[0,-yaw,0]);
 for(let k of [-.8,.8])box(...pt(k,10.37,2.26*s),.13,1,.1,craneYel,[0,-yaw,0]);
 L([-2.4,0,2.4*s],[1.64,6.6,1.67*s],.133,iron);
 L([2.4,0,2.4*s],[-1.64,6.6,1.67*s],.133,iron)
 }
 for(let b of [-.7,.7])for(let i=0;i<12;i++){
   let P=(k,f)=>[1.5+17*k,9.6+1.4*f+(14.9-1.4*f)*k,b*(1-.65*k)];
   L(P(i/12,i%2),P((i+1)/12,1-i%2),.078,craneYel)
  }
  moving(()=>{
   box(0,0,0,2.6,2.28,2.46,wood);
   for(let s of sides){box(s*.86,0,0,.13,2.35,2.55,iron);line([s*.86,1.13,0],[0,3,0],.055,iron)}
   cyl(0,3.28,0,.34,.58,black);
  },(o,t)=>o.position.set(...pt(18.5,13.8+5*Math.sin(t*.32+x),0)));
  moving(()=>cyl(0,.5,0,.058,1,black,6),(o,t)=>{let h=17.35+5*Math.sin(t*.32+x);o.position.set(...pt(18.5,h,0));o.scale.y=24.5-h});
 }
 portCrane(-59,-35,pi*.19);
 portCrane(48,-35,pi*.79);

// Layered walnut and brass base, submerged scree.
for(let [y,w,h,d,c] of [[-31.6,248.8,1.3,228.8,0x332422],[-32.5,249.2,.5,229.2,0xb88846],[-33.8,250.4,2.1,230.4,0x251f20],[-35.1,248,.6,228,0x835336]])box(0,y,-29,w,h,d,c)
// Match the two triangles of each terrain quad for planting.
function ground(x,z){
 const u=x-x0,v=z-z0,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
 if(i<0||j<0||i>=nx||j>=nz)return dioHeight(x,z);
 const A=grid[j][i][1],B=grid[j][i+1][1],C=grid[j+1][i+1][1],D=grid[j+1][i][1];
 return A+(a>b?a*(B-A)+b*(C-B):b*(D-A)+a*(C-D))
}
function zColor(x,z,y){
 const m=.5+.24*Math.sin(x*.126+z*.18)+.21*Math.sin(z*.27-x*.09);
 return new T.Color(0x466763).lerp(new T.Color(0xd0b689),T.MathUtils.smoothstep(z,14,74)*(.53+.45*m))
}
const shard=new T.IcosahedronGeometry(1);
function chip(x,y,z,w,h,d,c,rotation=rand()*6){
 put(shard,x,y,z,w,h,d,c,[rand()*.28,rotation,rand()*.42])
}
{
 const start=seed;
 for(let i=0;i<570;i++){
  const x=rand()*242-121,z=rand()*125-43,y=ground(x,z),r=.12+rand()*.8;
  if(y< -7&&z<44)chip(x,y,z,r*1.6,r*.57,r,0x697771)
 }
 // Stratified pale limestone outcrops with garrigue across the gentle hillside.
 for(let i=0;i<140;i++){
  let x=rand()*238-119,z=-111-rand()*29,y=ground(x,z);
  if(y<7.5)continue;
  for(let k=0;k<3;k++){
   let r=.9+rand()*2.3;
   put(stone,x+k*.36,y-.65+k*.42,z-k*.55,r,.46+r*.19,r*.72,
    pick([0xd6c6ab,0xb7ac94,0xada58e,0xe3d6c1]),[.14,.17,-.09])
  }
 }
 for(let i=0;i<920;i++){
  let x=238*rand()-119,z=-109-rand()*31;
  if(i<295){x=-122+rand()*21;z=-50+rand()*27;if(Math.hypot(x+113,z+34)<4.4||x> -105)continue}
  let y=ground(x,z);if(y<3.6)continue;
  let r=.22+rand()*.98;
  if(i%3===0)chip(x,y,z,r*1.22,r*.46,r*.84,pick([0xc3b295,0xeaddc1,0x988976]));
  else for(let j=0;j<4;j++){
   let X=x+rand()*r,Z=z+rand()*r;
   chip(X,ground(X,Z)+.08,Z,r*.69,r*(.31+rand()*.44),r*.6,pick([0x717340,0x535f3c,0x829065,0x958a4b,0x405538]))
  }
  for(let j=0;j<8;j++){
   let X=x+rand()*1.7,Z=z+rand()*1.2,Y=ground(X,Z),a=rand()*6,h=.16+rand()*.47;
   const tip=[X+.22*Math.sin(a),Y+h,Z+.21*Math.cos(a)];
   quad([X-.06,Y-.04,Z],[X+.06,Y-.04,Z],tip,tip,j%3?0xb5a468:0x858746)
  }
 }
 // Exposed caps along the east face of the headland.
 for(let i=0;i<165;i++){
  const z=-47+rand()*23,x=-116+24*Math.sqrt(Math.max(0,1-(z+55)/36))-rand()*3.7;
  if(x> -99||x< -113)continue;
  const y=ground(x,z),r=.32+rand()*1.25;
  if(y>-.9)rock(x,y,z,r,.73*r,r*1.35,pick([0xbeb090,0xa99a83,0xd1c4a9,0x948979]))
 }
 seed=start;
}

function pine(x,y,z,h,slim){
 const trunk=0x654736;
 cyl(x,y+h*.32,z,h*.034,h*.66,trunk,7,.6);
 let c=pick([0x435633,0x365743,0x506334,0x2f4c3c,0x586335]);
 if(slim){for(let i=0;i<3;i++)rock(x,y+h*(.42+i*.19),z,h*(.13-i*.024),h*.245,h*(.13-i*.024),c);return}
 for(let j=0;j<6;j++){
 let a=j*2.4,r=h*(j?(.14+.11*rand()):0),u=x+r*Math.cos(a),v=z+r*Math.sin(a),k=y+h*(.91-r/h*.86);
 line([x,y+h*.33,z],[u,k,v],.11,trunk);
 rock(u,k,v,h*.215,h*.138,h*.193,j%3?c:0x71834a)
 }}
{
 const start=seed;
 for(let i=0;i<215;i++){
  const x=rand()*236-118,z=-110-rand()*30,y=ground(x,z);
  if(y<5.5||Math.sin(x*.18+z*.24)>.72)continue;
  const h=3.1+rand()*5.6,base=[x,y-.5,z],fork=[x+h*.11,y+h*.51,z];
  line(base,fork,h*.041,0x694833);
  for(let j=0;j<6;j++){
   const a=j*2.39,r=h*(.12+rand()*.21),X=x+h*.15+r*Math.cos(a),Z=z+r*Math.sin(a),Y=y+h*(.97-r/h*.67+rand()*.14);
   line(fork,[X,Y,Z],h*.019,0x695440);
   rock(X,Y,Z,h*.23,h*.126,h*.19,pick([0x354e37,0x506239,0x536d44]));
   chip(X+.22,Y+h*.08,Z,h*.19,h*.094,h*.15,0x70834a)
  }
 }
 for(let x of [-119,-100])for(let z=-52;z< -45;z+=6)pine(x,ground(x,z)-.48,z,5+rand()*5,rand()<.45);
 seed=start
}

// Terraced facades and warehouses (inset 0.35m from x=±124 skirt to eliminate Z-fighting!)
box(0,-3,-73,247.3,13.9,35.8,quay);
box(0,3.59,-73,247.2,.74,35.8,0xb9aa93);
box(0,4.02,-61,247.1,.11,7.9,0x807977);
for(let z of [-65.3,-56.7])box(0,4.15,z,247.1,.23,.46,limestone);
box(-21,6,-98,201,10,22,0xb9a48a);
const tile=[0xbf6040,0xb85b3e,0xd5774e,0x994736,0xaa5033];
function house(x,y,z,w,d,f,store=false){
 if(store)return facade(x,y,z,w,d,f,true);
 const start=seed,low=rand()<.52?-1:1;
 for(const side of sides){
  const floors=Math.max(2,f-(side===low&&rand()<.83?1:0));
  facade(x+side*w*.25,y,z,w*.5-.1,d,floors,false)
 }
 seed=start;
 for(let j=0;j<3+Math.floor(w/3.1)*f;j++)rand()
}
function facade(x,y,z,w,d,f,store){
 let h=store?8.5:f*3.24+1,r=y+h,k=store?3.4:2.15,front=z+d/2;
 let c=store?0xb88c69:pick([0xe3b992,0xf4cf99,0xd99372,0xf1d9ad,0xe2aa7e,0xe7c6a9]),roof=pick(tile),sh=pick([0x43655d,0x576a70,0x425960,0x687755]);
 box(x,y+h/2-.32,z,w,h+.64,d,c);
 box(x,r-.19,z,w+.46,.38,d+.47,cream);
 for(let s of sides){
 let u=x+w*.5*s;
 quad([u,r,z-d*.5],[u,r,z+d*.5],[u,r+k,z],[u,r+k,z],c);
 let a=Math.atan2(k,d/2),l=Math.hypot(k,d/2);
 box(x,r+k*.5,z+s*d*.25,w+(store?.85:.06),.32,l+.76,roof,[s*a,0,0]);
 for(let t=-w/2;t<=w/2;t+=.78)line([x+t,r+k+.15,z],[x+t,r+.06,z+s*(d/2+.24)],.071,0xeb976b);
 for(let i=0;i<2;i++)for(let b=0;b<f;b++)box(u+s*.035,y+2.06+b*3.24,z+(i-.5)*d*.43,.1,1.59,1.14,glass)
 }
 line([x-w/2-.04,r+k+.21,z],[x+w/2+.04,r+k+.21,z],.24,roof)
 if(!store){box(x+w*.24,r+1.72,z-1.5,1.22,3.44,1,cream);box(x+w*.24,r+3.49,z-1.5,1.53,.24,1.3,clay)}
 let n=store?Math.floor(w/3.1):3;
 if(!store){
  for(const a of sides){
   box(x+a*(w*.5-.12),y+h/2,front+.06,.21,h,.16,limestone);
   box(x+a*(w*.5-.23),y+h/2,front+.21,.09,h,.1,slate)
  }
  for(let i=1;i<f;i++)box(x,y+i*3.24+.32,front+.085,w,.13,.19,cream);
  box(x,y+.35,front+.05,w,.72,.16,limestone);
  box(x,y+1.42,front+.18,1.66,2.84,.32,limestone);
  box(x,y+1.34,front+.36,1.34,2.68,.11,sh);
  for(let a of sides)for(let k=0;k<2;k++)box(x+a*.313,y+.66+k*1.14,front+.43,.49,.93,.06,0x354849);
  box(x+.21,y+1.16,front+.49,.08,.23,.09,0xb79859)
 }
 for(let j=0;j<n;j++){
 let u=x+(j+.5-n/2)*w/n;
 if(store){
 box(u,y+2.5,front+.06,2.83,5,.2,j%4?sh:0x293638);
 for(let k=0;k<4;k++)box(u-.99+k*.65,y+2.4,front+.18,.079,4.8,.1,iron);
 box(u,y+6.55,front+.11,2.38,1.6,.14,j%2?'lit':glass);
 box(u,y+6.55,front+.21,.09,1.69,.1,iron);
 box(u-w/n/2,y+4.22,front+.12,.32,8.44,.33,limestone)
 }else for(let b=0;b<f;b++){
 if(!b&&j===1){rand();continue}
 let v=y+2.12+b*3.24;
 box(u,v,front+.035,1.39,2.12,.09,cream);
 box(u,v,front+.152,.055,1.96,.044,cream);
 box(u,v+.24,front+.152,1.21,.06,.044,cream);
 box(u,v,front+.07,1.19,1.94,.14,rand()<.38?'lit':glass);
 box(u,v-.99,front+.2,1.66,.17,.39,cream);
 for(let s of sides)box(u+s*.87,v,front+.11,.43,1.92,.15,sh);
 if(b===1&&j===1){box(u,v-.97,front+.51,2.58,.18,1.06,limestone);box(u,v-.13,front+1,2.52,.1,.08,iron);
 for(let q=-1.2;q<=1.21;q+=.4)box(u+q,v-.55,front+1,.054,.85,.06,iron)}
 if(!b&&j%2===0&&y<6&&Math.sin(x*5)>.03)for(let q=-2;q<=2;q++)box(u+q*.52,v+.85,front+.96,.52,.14,2,q%2?cream:roof,[.29,0,0])
 }
 }}
for(let i=0;i<10;i++)house(-108+16*i,11,-98,15.5,12,3+Math.floor(rand()*3));
for(let i=0;i<8;i++)house(-112+18.2*i,3.99,-76,17.7,12,2+Math.floor(rand()*3));
for(let x of [98,115])house(x,3.99,-77,16,13,x===98?3:4);
for(let x=-115;x<120;x+=11.3)if(rand()<.82)pine(x,3.96,-66.5,6+rand()*3,false);
// Removed civilian quayside warehouses at z=-48 to open the inner naval basin (z=-55..-41)


// La Major, compressed striped masonry and lanterns
const ash=0x677675,ivory=0xead7b6,bronze=0x597477;
box(65,7,-86,54,10,38,0xc7ae87);
box(65,12,-86,54.5,.47,38.5,cream);
for(let i=0;i<12;i++){
 let x=40.25+4.5*i;
 box(x,6.2,-66.92,3.18,4.6,.22,0x47423b);
 cyl(x,8.45,-66.94,1.59,.24,0x47423b,18,1,[pi/2,0,0]);
 for(let k=0;k<=10;k++){let a=k*pi/10;box(x+1.81*Math.cos(a),8.45+1.81*Math.sin(a),-66.74,.42,.54,.35,k%2?ivory:limestone,[0,0,a])}
}
function striped(x,z,w,d,h){
 box(x,12+h*.5,z,w,h,d,ivory);
 for(let q=1;q<h;q+=1.36)box(x,12+q,z,w+.1,.48,d+.1,ash);
 box(x,12+h,z,w+.68,.62,d+.68,ivory);
 for(let i=0;i<Math.floor(w/3);i++){
 let u=x-w*.5+1.65+i*3,v=12+h-3.8;
 box(u,v,z+d/2+.1,1.17,3.77,.22,glass);cyl(u,v+1.84,z+d/2+.1,.586,.22,glass,12,1,[pi/2,0,0])
 }}
function domeAt(x,z,y,r){
 cyl(x,y+r*.29,z,r,.58*r,ivory,24);
 for(let i=0;i<16;i++){
 let a=i*pi/8;box(x+r*Math.cos(a),y+.29*r,z+r*Math.sin(a),.16,.38*r,r*.172,glass,[0,-a,0])
 }
 y+=.58*r;cyl(x,y,z,r*1.08,.48,ivory,24);
 put(ball,x,y,z,r,r*.95,r,bronze);
 for(let k=0;k<12;k++){
 let a=k*pi/6,P=t=>[x+Math.cos(a)*r*Math.cos(t),y+r*.95*Math.sin(t),z+Math.sin(a)*r*Math.cos(t)];
 for(let i=0;i<8;i++)line(P(i*pi/16),P((i+1)*pi/16),.082,limestone)
 }
 cyl(x,y+r,z,r*.14,r*.42,ivory);cyl(x,y+1.27*r,z,r*.16,r*.22,bronze,12,.2);
 line([x,y+1.36*r,z],[x,y+1.36*r+1.6,z],.086,gold);line([x-.5,y+1.36*r+1,z],[x+.5,y+1.36*r+1,z],.08,gold)
}
striped(65,-85,40,13,11);striped(70,-85,13,24,13);
for(let s of sides)box(65,24.46,-85+s*3.4,40.7,.68,7.48,bronze,[s*.32,0,0]);
striped(70,-85,14,14,16);domeAt(70,-85,28,7.3);
for(let s of sides){striped(46,-85+s*5.7,5.7,5.7,18);domeAt(46,-85+s*5.7,30,3);domeAt(70,-85+s*9.2,25,3.4)}
domeAt(82,-85,23,4);
for(let x of [40,89])for(let z=-98;z< -68;z+=6)pine(x,12.16,z,7+rand()*3,true);
// West naval launch jetty + 1:1 1940 French Cruiser Submarine SURCOUF (measured directly from WoWS PFSS710_Surcouf GLB!)
box(-113,-5.6,-34,7,16,51,quay);
for(let i=0;i<23;i++){box(-113,2.53,-9-i*2.2,7.3,.43,2.16,limestone);rock(-117,.24,-10-i*2.2,1.9,1.8,2,slate)}
// West auxiliary naval launch jetty
box(-102,1.38,-44,2.8,.44,20,concrete);
for(let k=0;k<5;k++)for(let s of sides)cyl(-102+s*1.3,.55,-35-k*4,.2,3.4,iron,8);
// French Navy Admiral's Motor Launch (Vedette) at west jetty
{
 const lx=-105.8,lz=-43.5;
 band(ring(lx,.05,lz,1.6,6.0,16,1.65),ring(lx,1.22,lz,1.98,6.5,16,1.65),0x485c6b,true);
 box(lx,1.28,lz,3.0,.16,9.2,wood);
 box(lx,2.02,lz-1.1,2.45,1.32,4.0,0xe9e4d7);
 box(lx,2.15,lz+.95,2.05,.62,.1,'lit');
 cyl(lx,4.2,lz-.6,.07,3.3,0x485c6b,8);
}

// === 1:1 FRENCH CRUISER SUBMARINE "SURCOUF" (1940) ===
// Moored inside the sheltered inner naval basin along the north side of the main pier (bow +X facing open sea exit!)
// Exact dimensions from WoWS PFSS710_Surcouf GLB: LOA 110.0m, Beam 9.0m, Keel -7.18m, Casing deck +2.95m, Sail +10.3m, Periscopes +12.0m
// Authentic 1940 Marine Nationale palette: Prussian Slate-Blue hull, Horizon Blue-Grey superstructure, weathered teak casing deck, brick-red antifouling & white "N N 3" hull markings
{
 const sx0=24, sz0=-48.0; // spans x = -31 .. +79 (4m clear of west bridge at -32, exits straight east to sea!)
 const subHull=0x4b677d, subLight=0x69859b, subDark=0x2a3946, subBoot=0x1e2932, subRed=0x7c3329, subDeck=0x9f8a69, subCanvas=0xa2957b, subBrass=0xd8ae56;
 // 17 measured hull stations [longitudinal offset u (-55 stern -> +55 bow), keelY, deckY, wMid(y=-2), wWL(y=0), wDeck(y=deckY)]
 const st=[
  [-55.0,-0.4, 0.35, 0.15, 0.45, 0.12],
  [-52.0,-1.2, 1.35, 0.45, 1.45, 0.72],
  [-47.5,-2.2, 1.85, 0.88, 1.95, 1.15],
  [-41.0,-4.6, 2.45, 1.85, 2.55, 1.38],
  [-33.0,-6.4, 2.78, 2.85, 3.35, 1.62],
  [-25.0,-7.15,2.92, 3.75, 4.08, 2.28],
  [-16.0,-7.18,3.02, 4.18, 4.44, 2.52],
  [ -6.0,-7.18,3.05, 4.26, 4.50, 2.62],
  [  4.0,-7.18,3.05, 4.24, 4.48, 2.75],
  [ 14.0,-7.18,2.95, 4.10, 4.36, 2.56],
  [ 24.0,-7.15,2.90, 3.65, 3.85, 2.34],
  [ 32.0,-6.45,2.90, 3.05, 3.32, 2.20],
  [ 39.0,-4.65,2.96, 2.32, 2.58, 1.82],
  [ 45.0,-3.25,3.15, 1.55, 1.78, 1.32],
  [ 50.0,-2.60,3.25, 0.92, 1.08, 0.82],
  [ 53.5,-2.15,3.30, 0.36, 0.42, 0.34],
  [ 55.0,-1.85,3.32, 0.06, 0.06, 0.06]
 ];
 // Loft sleek submarine pressure hull + dark waterline boot-topping + Prussian blue saddle tanks + weathered teak casing deck
 for(let i=0;i<st.length-1;i++){
  const [u0,k0,d0,m0,w0,t0]=st[i], [u1,k1,d1,m1,w1,t1]=st[i+1];
  const x0=sx0+u0, x1=sx0+u1;
  for(let s of sides){
   // Lower brick-red antifouling hull (keel -> y=-0.25)
   quad([x0,k0,sz0],[x1,k1,sz0],[x1,(k1-2)*.5,sz0+s*m1*.72],[x0,(k0-2)*.5,sz0+s*m0*.72],subRed);
   quad([x0,(k0-2)*.5,sz0+s*m0*.72],[x1,(k1-2)*.5,sz0+s*m1*.72],[x1,-.25,sz0+s*w1],[x0,-.25,sz0+s*w0],subRed);
   // Crisp dark waterline boot-topping band (y=-0.25 -> +0.58)
   const b0=Math.min(d0,.58), b1=Math.min(d1,.58);
   quad([x0,-.25,sz0+s*w0],[x1,-.25,sz0+s*w1],[x1,b1,sz0+s*(w1*.95)],[x0,b0,sz0+s*(w0*.95)],subBoot);
   // Bulging Prussian slate-blue saddle-tank waist (y=+0.58 -> +1.65) & lighter upper casing side (y=+1.65 -> deck)
   const h0=Math.min(d0,1.65), h1=Math.min(d1,1.65);
   quad([x0,b0,sz0+s*(w0*.95)],[x1,b1,sz0+s*(w1*.95)],[x1,h1,sz0+s*(w1*.85)],[x0,h0,sz0+s*(w0*.85)],subHull);
   quad([x0,h0,sz0+s*(w0*.85)],[x1,h1,sz0+s*(w1*.85)],[x1,d1,sz0+s*t1],[x0,d0,sz0+s*t0],subLight);
  }
  // Steel gunwale coaming strips + warm weathered teak slatted walkway deck
  quad([x0,d0,sz0-t0],[x1,d1,sz0-t1],[x1,d1,sz0+t1],[x0,d0,sz0+t0],subHull);
  if(t0>.55&&t1>.55)quad([x0,d0+.04,sz0-t0*.78],[x1,d1+.04,sz0-t1*.78],[x1,d1+.04,sz0+t1*.78],[x0,d0+.04,sz0+t0*.78],subDeck);
 }
 // Free-flooding limber holes along both upper hull sides
 for(let u=-40;u<=44;u+=2.6)for(let s of sides){
  const hw=u>-24&&u<24?2.56:1.75;
  box(sx0+u,2.15,sz0+s*hw,1.1,.34,.14,0x19232b);
 }
 // Bow & stern hydroplanes (diving planes), stern lower rudder & twin brass propellers
 for(let s of sides){
  box(sx0+31,1.55,sz0+s*3.55,4.2,.18,2.4,subDark,[0,s*.18,0]);
  box(sx0-43,-.95,sz0+s*2.85,3.8,.18,2.1,subRed,[0,-s*.14,0]);
  line([sx0-38,-2.8,sz0+s*1.8],[sx0-47.5,-2.8,sz0+s*1.9],.18,subDark);
  cyl(sx0-47.8,-2.8,sz0+s*1.9,.32,.7,subBrass,10,1,[0,0,pi/2]);
  for(let b=0;b<4;b++){
   const ba=b*pi/2+.4;
   box(sx0-47.8,-2.8+Math.cos(ba)*.68,sz0+s*1.9+Math.sin(ba)*.68,.12,.95,.42,subBrass,[ba,0,.28]);
  }
 }
 box(sx0-51.8,-2.9,sz0,4.2,3.8,.28,subRed);

 // === ICONIC TWIN 203 mm / 50 MODEL 1924 WATERTIGHT CRUISER TURRET (u = +4.5 .. +18.4 m) ===
 {
  const tx=sx0+9.2;
  cyl(tx,3.4,sz0,2.55,1.2,subDark,20);
  const bRing=ring(tx,3.8,sz0,4.2,2.68,16,1.15);
  const mRing=ring(tx-.3,5.9,sz0,3.85,2.22,16,1.15);
  const tRing=ring(tx-.6,7.15,sz0,3.15,1.65,16,1.15);
  band(bRing,mRing,subHull);band(mRing,tRing,subLight,true);
  // Subtle French Navy tricolor identification stripes painted across turret roof (matching 1940 Mediterranean neutrality bands!)
  box(tx-1.65,7.21,sz0,.95,.08,2.55,0x213f7d);
  box(tx-.65,7.21,sz0,.95,.08,2.65,0xf2e9d6);
  box(tx+.35,7.21,sz0,.95,.08,2.55,0xb03a2e);
  for(let s of sides){
   cyl(tx+3.15,5.62,sz0+s*.82,.48,1.3,subCanvas,12,.72,[0,0,pi/2]); // khaki canvas waterproof blast collar
   box(tx+2.45,5.55,sz0+s*.82,1.1,1.12,.82,subDark); // recessed gunport shield
   cyl(tx+6.9,5.68,sz0+s*.82,.26,5.6,subDark,12,.88,[0,0,pi/2]); // breech & thick jacket
   cyl(tx+10.8,5.76,sz0+s*.82,.19,4.2,subLight,12,.84,[0,0,pi/2]); // forward 203mm barrel
   cyl(tx+12.85,5.8,sz0+s*.82,.21,.18,0x1d2226,12,1,[0,0,pi/2]); // muzzle bore
  }
  cyl(tx-1.6,7.48,sz0,.75,.55,subDark,14);
  cyl(tx-1.6,7.82,sz0,.24,.18,subBrass,10);
 }

 // === STEPPED FRENCH CONNING TOWER (KIOSQUE), 5.5m RANGEFINDER, "N N 3" MARKINGS & PERISCOPES (u = -5.8 .. +4.3 m) ===
 {
  box(sx0+1.8,4.85,sz0,5.2,3.6,3.85,subHull);
  box(sx0+4.2,4.85,sz0,1.2,3.5,3.2,subLight);
  // Crisp white "N N 3" hull pennant plaques on both sides of the conning tower
  const nnC=document.createElement('canvas');nnC.width=256;nnC.height=96;
  const nctx=nnC.getContext('2d');
  nctx.fillStyle='#4b677d';nctx.fillRect(0,0,256,96);
  nctx.fillStyle='#f4efe2';nctx.font='700 54px "Segoe UI",Arial,sans-serif';nctx.textAlign='center';nctx.textBaseline='middle';
  nctx.fillText('N N 3',128,50);
  const nnTex=new T.CanvasTexture(nnC);nnTex.colorSpace=T.SRGBColorSpace;
  const nnMat=new T.MeshStandardMaterial({map:nnTex,roughness:.75,metalness:.1});
  for(let s of sides){
   const pl=new T.Mesh(new T.PlaneGeometry(3.8,1.35),nnMat);
   pl.position.set(sx0+1.7,5.25,sz0+s*1.95);
   if(s<0)pl.rotation.y=pi;
   portExtras.add(pl);
  }
  // Bridge wrap-around dark vision slit + warm navigation glow
  box(sx0+4.82,6.05,sz0,.12,.38,2.6,0x1a262f);
  box(sx0+4.85,6.05,sz0,.06,.18,1.9,'lit');
  // 5.5m wide stereo optical rangefinder (FinderShape: u=+2.8, y=6.5..7.9, span 5.4m!)
  cyl(sx0+2.85,7.05,sz0,.68,.85,subDark,14);
  cyl(sx0+2.85,7.55,sz0,.28,5.4,subLight,12,1,[pi/2,0,0]);
  for(let s of sides){
   cyl(sx0+2.85,7.55,sz0+s*2.65,.36,.42,subDark,12,1,[pi/2,0,0]);
   cyl(sx0+2.85,7.55,sz0+s*2.88,.22,.08,subBrass,10,1,[pi/2,0,0]);
  }
  // Tall streamlined central conning tower (u = -5.8 .. -0.3, y = 3.0 .. 10.25)
  band(ring(sx0-2.9,3.1,sz0,3.25,1.88,18,1.2),ring(sx0-2.9,7.4,sz0,3.0,1.55,18,1.2),subHull);
  band(ring(sx0-2.9,7.4,sz0,3.0,1.55,18,1.2),ring(sx0-2.9,9.85,sz0,2.4,1.22,18,1.2),subLight,true);
  rail(ring(sx0-2.9,9.9,sz0,2.35,1.18,18,1),0.95);
  // Twin periscope standards + polished steel/brass attack & search periscopes reaching y=12.1m + RDF loop
  cyl(sx0-1.9,10.95,sz0,.16,2.3,subDark,10);cyl(sx0-1.9,12.05,sz0,.09,1.1,0xc6d4dc,8);cyl(sx0-1.9,12.55,sz0,.11,.18,subBrass,8);
  cyl(sx0-3.3,10.75,sz0,.15,1.9,subDark,10);cyl(sx0-3.3,11.65,sz0,.08,.95,0xc6d4dc,8);cyl(sx0-3.3,12.08,sz0,.10,.16,subBrass,8);
  put(rim,sx0-4.4,10.9,sz0,.48,.48,.48,subBrass);
  for(let s of sides){
   line([sx0+52,3.4,sz0+s*.35],[sx0-1.8,10.4,sz0+s*.85],.038,0x2a3338);
   line([sx0-4.6,9.7,sz0+s*.85],[sx0-49,1.7,sz0+s*.45],.038,0x2a3338);
  }
 }

 // === ICONIC CYLINDRICAL WATERTIGHT SEAPLANE HANGAR (u = -15.4 .. -5.6 m, y = 3.1 .. 6.2 m) ===
 {
  const hx=sx0-10.5;
  box(hx,3.95,sz0,9.6,1.8,3.6,subHull);
  cyl(hx,4.85,sz0,1.62,9.8,subLight,20,1,[0,0,pi/2]); // pressure cylinder housing MB.411 seaplane!
  for(let ru of [-3.6,0,3.6])cyl(hx+ru,4.85,sz0,1.66,.22,subDark,20,1,[0,0,pi/2]); // stiffening ribs
  put(ball,sx0-15.4,4.85,sz0,1.15,1.58,1.58,subDark); // domed aft watertight hangar hatch door
  cyl(sx0-15.4,4.85,sz0,1.60,.16,subBrass,18,1,[0,0,pi/2]); // bronze watertight seal ring
  // Twin 37 mm AA gun platform atop hangar + folding seaplane recovery crane
  box(sx0-11.2,6.48,sz0,4.2,.18,2.6,subDeck);
  for(let s of sides){
   cyl(sx0-11.4,6.92,sz0+s*.85,.34,.75,subDark,10);
   line([sx0-11.4,7.15,sz0+s*.85],[sx0-13.2,7.55,sz0+s*.85],.055,iron);
   line([sx0-11.4,7.15,sz0+s*.72],[sx0-13.2,7.55,sz0+s*.72],.055,iron);
  }
  line([sx0-15.6,3.1,sz0+1.1],[sx0-18.8,7.4,sz0+1.1],.11,subDark);
  line([sx0-15.6,6.1,sz0+1.1],[sx0-18.8,7.4,sz0+1.1],.045,iron);
 }

 // === AFT EXTERNAL TRAINABLE TORPEDO LAUNCHERS (FGT2023 @ u=-31m & FGT2025 @ u=-45m) ===
 for(let tu of [-31.0,-45.0]){
  box(sx0+tu,3.05,sz0,6.4,.52,1.65,subDark);
  for(let k of [-.52,0,.52])cyl(sx0+tu,3.45,sz0+k,.21,6.8,subLight,10,1,[0,0,pi/2]);
 }

 // Deck railings, stern French tricolore naval ensign, mooring lights & 4 hawsers to north pier bollards!
 for(let s of sides){
  for(let rx=-42;rx<=46;rx+=5.5){
   const hw=rx>-24&&rx<24?2.35:rx>34?1.25:1.45;
   const dy=rx<-36?2.45:3.05;
   cyl(sx0+rx,dy+.45,sz0+s*hw,.035,.9,subDark,5);
  }
  line([sx0-42,3.45,sz0+s*1.5],[sx0-24,3.85,sz0+s*2.35],.028,subDark);
  line([sx0-24,3.85,sz0+s*2.35],[sx0+24,3.85,sz0+s*2.35],.028,subDark);
  line([sx0+24,3.85,sz0+s*2.35],[sx0+46,3.95,sz0+s*1.25],.028,subDark);
 }
 for(let lu of [-44,-22,18,42])cyl(sx0+lu,3.45,sz0+1.8,.12,.22,'lit',6);
 cyl(sx0-53.8,2.6,sz0,.055,3.1,iron,6);
 for(let [i,col] of [[0,0x1d3b72],[1,white],[2,0xb8282b]])box(sx0-54.35-i*.44,3.65,sz0,.44,.78,.05,col);
 // 4 mooring lines tying Surcouf solidly to main pier north bollards (z=-40.4)
 for(let [su,bx] of [[-38,-14],[-14,8],[16,40],[42,68]]){
  const mp=t=>[sx0+su+(bx-(sx0+su))*t,3.1*(1-t)+4.18*t-1.1*t*(1-t),(sz0+2.1)*(1-t)-40.4*t];
  for(let j=0;j<8;j++)line(mp(j/8),mp((j+1)/8),.058,0x836040);
 }
}

// Detailed 1940 French Naval Coastal Twin 90 mm AA Emplacement & Carbon-Arc Searchlight Battery (east mole x=112, z=-50)
{
 const ax=112,az=-50;
 box(ax,-3,az,14,13.6,12.4,quay);
 box(ax,3.78,az,14.4,.44,12.8,limestone);
 // Octagonal concrete parapet pit + recessed ready-use ammo niches + sandbag outer collar
 for(let i=0;i<8;i++){
  const a=i*pi/4,cx=ax+Math.cos(a)*4.1,cz=az+Math.sin(a)*4.1;
  box(cx,4.65,cz,3.3,1.35,.95,concrete,[0,-a+pi/2,0]);
  if(i%2===0)box(ax+Math.cos(a)*4.85,4.45,az+Math.sin(a)*4.85,2.4,.85,.72,0xa69473,[0,-a+pi/2,0]);
 }
 // Detailed French Model 1926 Twin Naval AA Mount (pedestal, armored gun shield, recoil cradles, twin barrels, gunner seats)
 cyl(ax,4.55,az,1.25,1.1,navySteel,16);
 box(ax,5.35,az+.45,2.45,1.55,.22,navySteel,[.22,0,0]); // sloped gun shield
 box(ax,5.15,az-.3,1.7,.95,1.4,0x43515b); // breech housing
 for(let s of sides){
  cyl(ax+s*.42,5.65,az+1.25,.16,1.4,iron,10,1,[pi/2-.34,0,0]); // recoil cylinder
  cyl(ax+s*.42,6.28,az+2.85,.10,4.2,0x2a3338,10,.82,[pi/2-.34,0,0]); // long 90mm AA barrel
  box(ax+s*1.12,4.85,az-.65,.55,.16,.55,iron); // gunner seat
 }
 // Tripod stereo AA rangefinder on west corner
 cyl(ax-4.8,5.1,az-3.2,.18,2.1,iron,8);
 cyl(ax-4.8,6.2,az-3.2,.16,2.4,navySteel,10,1,[0,0,pi/2]);
 // Slatted naval carbon-arc searchlight projector on wheeled mount (east corner)
 box(ax+4.8,4.35,az-3.2,1.6,.35,1.6,iron);
 for(let s of sides)line([ax+4.8+s*.65,4.5,az-3.2],[ax+4.8+s*.65,5.9,az-3.2],.1,navySteel);
 cyl(ax+4.8,5.95,az-3.2,.82,1.25,navySteel,16,1,[pi/2-.22,0,0]);
 cyl(ax+4.8,6.1,az-2.55,.74,.14,'lit',16,1,[pi/2-.22,0,0]);
}

 // Streamlined 4 wide-coverage warm harbour point lights (60% less fragment shader cost than 10 lights!)
 for(let [lx,ly,lz] of [[-62,15,-34],[8,16,-28],[68,16,-44],[-113,32,-34]]){
  let pl=new T.PointLight(0xffbe66,0,145,1.45);pl.position.set(lx,ly,lz);dioLights.push(pl);
 }

 // Dunkerque Full-Ship Warm Harbour Deck & Bridge Night Lights (on-ship 'lit' lanterns)
 {
  const deckLantern=(x,codeY,z)=>cyl(x,height12(codeY)+.38,z,.18,.28,'lit',8);
  for(let x of [-94,-78,-62,-42,-16,6,28,48,68,84,96]){
   const w=section(x)[0];
   for(let s of sides)if(w>2.8)deckLantern(x,10.05,s*(w-.75));
  }
  for(let x of [-4,10,24,42,58]){
   for(let s of sides)deckLantern(x,12.15,s*6.2);
  }
  box(-12.25,height12(19.15),0,.16,.24,2.8,'lit');
  for(let s of sides)box(-9.6,height12(15.65),s*3.55,2.2,.2,.14,'lit');
  box(73.1,height12(11.6),0,.2,2.6,3.8,'lit');
 }

 // === V27 DOUBLE-GAUSSIAN OPTICAL BLOOM HALOS & WARM GROUND/DECK LIGHT POOLS ===
 // Zero post-processing overhead: 1 GPU Points draw call for crisp hot-core + wide corona halos,
 // and 1 InstancedMesh draw call for soft radial warm light pools on concrete pier, bridge & ship decks!
 function makeHaloPoints(items){
  const n=items.length, pos=new Float32Array(n*3), colA=new Float32Array(n*3), sz=new Float32Array(n), al=new Float32Array(n);
  const tc=new T.Color();
  for(let i=0;i<n;i++){
   const [x,y,z,hex,s,a]=items[i];
   pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;
   tc.setHex(hex);colA[i*3]=tc.r;colA[i*3+1]=tc.g;colA[i*3+2]=tc.b;
   sz[i]=s;al[i]=a;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(pos,3));
  g.setAttribute('aColor',new T.BufferAttribute(colA,3));
  g.setAttribute('aSize',new T.BufferAttribute(sz,1));
  g.setAttribute('aAlpha',new T.BufferAttribute(al,1));
  const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{uGlow:uHaloGlow,uScale:uHaloScale},
   vertexShader:`attribute vec3 aColor;attribute float aSize,aAlpha;uniform float uScale;varying vec3 vCol;varying float vA;
    void main(){vCol=aColor;vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*mv;
     gl_Position.z-=0.0025*gl_Position.w;
     gl_PointSize=clamp(aSize*uScale/max(1.5,-mv.z),2.0,260.0);}`,
   fragmentShader:`uniform float uGlow;varying vec3 vCol;varying float vA;
    void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d);if(r>.25)discard;
     float core=1.18*exp(-265.*r);
     float halo=.48*exp(-19.*r);
     float edge=smoothstep(0.,.045,.25-r);
     vec3 rgb=mix(vCol,vec3(1.,.98,.92),clamp(core*.65,0.,1.));
     gl_FragColor=vec4(rgb*(core+halo)*vA*uGlow*edge, 1.);}`
  });
  const pts=new T.Points(g,m);pts.frustumCulled=false;pts.renderOrder=6;return pts;
 }
 // Harbor halos (pier lamps, bridge lamps, mooring dolphins, gangways, arsenal, Surcouf, lighthouse, channel buoys!)
 const portHaloList=[];
 for(let x=-72;x<=72;x+=16)portHaloList.push([x,9.18,-24.85,0xffcb72,9.2,1.0]);
 for(let x of [-66,-48,-18,12,44,68])portHaloList.push([x,9.08,-40.3,0xffc668,8.5,.95]);
 for(let s of sides)for(let lz of [-44,-51])portHaloList.push([-38+s*6.2-s*.65,8.72,lz,0xffcb72,8.4,.92]);
 for(let s of sides)portHaloList.push([-38+s*6.2,7.85,-55.8,0xffd07e,9.0,.95]);
 for(let gx of [-12,22])portHaloList.push([gx-.95,6.65,-24.5,0xffc86e,6.8,.85]);
 // West & East mooring dolphin navigation beacons (red port / green starboard!)
 portHaloList.push([-93,7.9,-28.6,0xff5a48,8.2,1.05],[92,7.9,-28.6,0x4cf0b4,8.2,1.05]);
 // Surcouf bridge & mooring lamps
 portHaloList.push([28.9,6.05,-48.0,0xffc870,6.0,.78]);
 for(let lu of [-44,-22,18,42])portHaloList.push([24+lu,3.5,-46.2,0xffcf7e,5.2,.72]);
 // Lighthouse huge warm double-corona lantern (exact lantern center!)
 portHaloList.push([-113,dioHeight(-113,-34)+23.7,-34,0xffe6a6,28.0,1.35]);
 // 4 maritime channel buoys (green/red glowing beacons matching Hipper's vivid harbour buoy!)
 for(let j=0;j<4;j++)portHaloList.push([[-109,-64,52,110][j],2.55,[40,76,76,51][j],j%2?0xff5848:0x4af4ba,10.5,1.15]);
 // Warm waterfront boulevard glow accents
 for(let x=-96;x<=96;x+=24)portHaloList.push([x,8.4,-68.5,0xffbe64,8.0,.72]);
 dioHalos=makeHaloPoints(portHaloList);
 portExtras.add(dioHalos);

 // Dunkerque on-ship halos (gunwale deck lamps, boat deck, bridge nav windows, stern hangar!)
 const shipHaloList=[];
 for(let x of [-94,-78,-62,-42,-16,6,28,48,68,84,96]){
  const w=section(x)[0];
  for(let s of sides)if(w>2.8)shipHaloList.push([x,height12(10.05)+.45,s*(w-.75),0xffcf7a,7.4,.95]);
 }
 for(let x of [-4,10,24,42,58]){
  for(let s of sides)shipHaloList.push([x,height12(12.15)+.45,s*6.2,0xffcb72,6.8,.88]);
 }
 shipHaloList.push([-12.3,height12(19.15),0,0xffd890,9.5,.85],[73.3,height12(11.6),0,0xffc66c,10.5,.92]);
 for(let s of sides)shipHaloList.push([-9.6,height12(15.65),s*3.65,0xffd082,6.8,.75]);
 shipHalos=makeHaloPoints(shipHaloList);
 S.add(shipHalos);

 // Soft radial warm ground & deck light-pool decals (1 single InstancedMesh draw call!)
 const poolCv=document.createElement('canvas');poolCv.width=poolCv.height=128;
 const pctx=poolCv.getContext('2d'),pg=pctx.createRadialGradient(64,64,2,64,64,62);
 pg.addColorStop(0,'rgba(255,212,132,0.52)');pg.addColorStop(.38,'rgba(255,182,88,0.24)');pg.addColorStop(.75,'rgba(245,152,60,0.06)');pg.addColorStop(1,'rgba(240,140,40,0)');
 pctx.fillStyle=pg;pctx.fillRect(0,0,128,128);
 const poolTex=new T.CanvasTexture(poolCv);poolTex.colorSpace=T.SRGBColorSpace;
 poolMat=new T.MeshBasicMaterial({map:poolTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2});
 const poolList=[];
 // Pier concrete warm light pools
 for(let x=-72;x<=72;x+=16)poolList.push([x,3.92,-25.5,14.5]);
 for(let x of [-66,-48,-18,12,44,68])poolList.push([x,3.92,-39.8,12.5]);
 // Bridge & Arsenal entrance warm light pools
 for(let lz of [-44,-51,-55.8])poolList.push([-38,4.62,lz,13.0]);
 poolList.push([-60,3.92,-43.5,15.0]);
 // Dunkerque teak deck warm light pools beneath deck lanterns!
 for(let x of [-78,-62,-42,-16,6,28,48,68,84]){
  const w=section(x)[0];
  for(let s of sides)if(w>4.2)poolList.push([x,height12(10.02)+.08,s*(w-1.8),9.2]);
 }
 dioPools=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-pi/2),poolMat,poolList.length);
 poolList.forEach(([x,y,z,rad],i)=>{tmp.position.set(x,y,z);tmp.rotation.set(0,0,0);tmp.scale.set(rad,1,rad);tmp.updateMatrix();dioPools.setMatrixAt(i,tmp.matrix)});
 dioPools.instanceMatrix.needsUpdate=true;dioPools.renderOrder=4;
 portExtras.add(dioPools);

// Naval base signage plaques at main gate & Arsenal depot
function sign(x,y,z,w,h,title){
 const el=document.createElement('canvas');el.width=768;el.height=104;
 const g=el.getContext('2d');g.fillStyle='#192c3c';g.fillRect(0,0,768,104);g.strokeStyle='#dbc995';g.lineWidth=4;g.strokeRect(6,6,756,92);g.fillStyle='#fff1cb';g.font='bold 56px Georgia';g.textAlign='center';g.fillText(title,384,72,724);
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.85}));m.position.set(x,y,z);portExtras.add(m)
}
sign(-60,9.6,-45.95,13.5,1.35,'MARINE NATIONALE · ARSENAL');
sign(-38,7.15,-55.8,12.4,1.08,'BASE NAVALE · QUAI DUNKERQUE');
box(-38,7.15,-55.9,12.8,1.22,.24,iron);
for(let z of [-37.55,-32.45]){
 box(0,3.918,z,155,.09,.25,iron);
 for(let x=-76;x<77;x+=2.5)box(x,3.931,z,.34,.09,.6,slate)
}
for(let x=-76;x<=76;x+=2.4){
 box(x,3.91,-24.1,2.31,.14,1.16,limestone);
 for(let i=0;i<5;i++)box(x+(i%2)*.86,3.12-i*.69,-23.97,2.38,.655,.13,pick([0x968a76,0xa39887,0xa79e8e]))
}
for(let x of [-71,-29,25,65]){
 let a=shell(x,.94,-1);
 for(let s of sides){
 let p=t=>[a[0]+(x+6*s-a[0])*t,height12(a[1])*(1-t)+4.23*t-3.3*t*(1-t),a[2]*(1-t)-24.6*t];
 cyl(x+6*s,4.07,-24.6,.26,.52,iron,8);
 for(let j=0;j<12;j++)line(p(j/12),p((j+1)/12),.066,0x836040)
 }}
function packing(x,y,z){
 box(x,y+.94,z,2.32,1.87,2.04,0xb08451);
 for(let s of sides){
  box(x+s*.97,y+.94,z,.16,1.95,2.1,0xd9b37b);
  box(x,y+.94+s*.83,z,2.31,.14,2.15,0xd9b37b);
  box(x+s*.79,y+.97,z,.082,1.98,2.18,iron);
 }
 line([x-.91,y+.14,z+1.052],[x+.91,y+1.72,z+1.052],.094,0xe3b575)
}
for(let x of [-72,-18,8,52,66]){
 for(let k=0;k<3;k++)packing(x+2.42*k,3.88,-38.8);
 packing(x+2.42,5.76,-38.8);
 for(let i=0;i<4;i++){
 let u=x+(i%2)*1.42,z=-26.6-1.35*Math.floor(i/2);
 cyl(u,4.77,z,.58,1.68,0x4c5a50,12);for(let y of [4.18,5.36])cyl(u,y,z,.6,.14,iron,12)
 }}
// Rusticated facade bays, cornices, rose window and arcade
for(let x of [50.3,53.45,56.6,59.75,63.1,76.96,80.16,83.36]){
 box(x,17.33,-78.32,.42,10.38,.48,ivory);
 box(x,20.78,-78.32,.76,.46,.7,limestone);
}
for(let [x,z,w] of [[56.5,-78.27,13],[70,-72.75,13.4],[80.65,-78.27,9]]){
 for(let y of [12.66,13.23,16.42,22.23])box(x,y,z,w,.27,.42,limestone)
}
for(let s of sides){
 let x=46,z=-85+s*5.7;
 for(let a of [-2.78,2.78])box(x+a,21,z+2.84,.47,18,.48,ivory)
 for(let y of [15,23,29])box(x,y,z,6.32,.46,6.32,limestone)
}
for(let i=0;i<3;i++){
 let z=-85+(i-1)*3.6;
 box(44.87,15.1,z,.26,5.66,2.62,0x48362b);
 cyl(44.85,17.9,z,1.32,.32,0x48362b,20,1,[0,0,pi/2])
}
for(let x of [46,70]){
 let z=x===46?-76.27:-72.6,y=x===46?19.28:16.5;
 cyl(x,y,z,2.32,.28,ivory,28,1,[pi/2,0,0]);
 cyl(x,y,z+.18,1.92,.2,glass,28,1,[pi/2,0,0]);
 for(let k=0;k<14;k++)line([x,y,z+.32],[x+1.94*Math.cos(k*pi/7),y+1.94*Math.sin(k*pi/7),z+.32],.064,ivory);
 put(rim,x,y,z+.33,.68,.68,.68,ivory)
}
for(let x of [53,59,78,84])for(let z of [-70,-99]){
 cyl(x,13.04,z,1.35,1.65,limestone);pine(x,13.8,z,4.6,false)
}
// East naval patrol boat deck planks & bollards (replaced old barque spars)
for(let x of [-74,-66,-16,14,58,66]){
 for(let i=0;i<4;i++){
  let u=x+(i%2)*1.2,z=-38.4-1.1*Math.floor(i/2);
  cyl(u,4.68,z,.52,1.58,i%2?navySteel:olive,10);for(let y of [4.18,5.18])cyl(u,y,z,.54,.12,iron,10)
 }
}
// Breakwater rocks and lighthouse cage
for(let i=0;i<96;i++){
 let a=rand()*pi*2,x=-113+Math.cos(a)*(8+rand()*4),z=-36+Math.sin(a)*(12+rand()*4);
 if(x> -122&&x< -107&&z> -48)rock(x,dioHeight(x,z)-.51,z,1+rand()*1.6,.62+rand()*1.41,2,pick([0xb8aa92,0x928a79,0x958770,0x656944]))
}

 // Red-and-white Cape Lighthouse on the western headland + soft multi-layered volumetric beam
 {
  let lx=-113,lz=-34,ly=dioHeight(lx,lz)-.5;
  cyl(lx,ly+3.2,lz,4.2,6.4,limestone,20,.88);
  cyl(lx,ly+9.6,lz,3.2,6.4,white,20,.85);
  cyl(lx,ly+15.6,lz,2.7,5.6,red,20,.86);
  cyl(lx,ly+20.2,lz,2.3,3.8,white,20,.9);
  cyl(lx,ly+22.4,lz,2.9,.65,iron,20);
  cyl(lx,ly+24.2,lz,1.7,3.1,'lit',16);
  cyl(lx,ly+26.6,lz,2.25,1.8,red,16,.15);
  for(let i=0;i<12;i++){let a=i*pi/6;cyl(lx+1.8*Math.cos(a),ly+24.35,lz+1.8*Math.sin(a),.091,3.58,iron,7)}
 rail(ring(lx,ly+22.73,lz,2.82,2.82,24,1),1.1)
 for(let i=0;i<5;i++)box(lx,ly+2.9+i*3.61,lz+4.1-.29*i,.71,1.27,.28,iron)
 dioBeam=new T.Group();dioBeam.position.set(lx,ly+24.2,lz);
  for(let [rad,len,op] of [[24,145,.045],[14,128,.075],[6.5,105,.11]]){
   let g=new T.ConeGeometry(rad,len,24,1,true);g.translate(0,-len/2,0);g.rotateZ(pi/2);
   dioBeam.add(new T.Mesh(g,new T.MeshBasicMaterial({color:0xffe29a,transparent:true,opacity:op,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})));
  }
  dioBeam.add(new T.Mesh(new T.SphereGeometry(5.2,16,12),new T.MeshBasicMaterial({color:0xffe9b0,transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending})));
 }



// Outer bank: rubble fans, sand corridors and separate seagrass patches.
{
 const saved=seed;
 const reefs=[[-99,76],[-72,64],[-49,79],[-22,70],[5,78],[20,71],[41,80],[65,69],[90,78],[112,61]];
 for(const [x,z] of reefs){
  for(let i=0;i<80;i++){
   const a=rand()*6.28,d=rand()**.7,r=(1-d)**2*2.7+.12+rand()*.32;
   let X=x+Math.cos(a)*d*10,Z=z+Math.sin(a)*d*4.3,Y=ground(X,Z);
   const tone=pick([0x8d896b,0x948771,0xb5ab88,0x637b68,0x767052]);
   rock(X,Y-.07,Z,r*1.35,r*.68,r*.93,tone);
   if(r>1)for(let k=0;k<4;k++)chip(X+(.5-rand())*r,Y+r*.51,Z+(.5-rand())*r,r*.49,r*.18,r*.42,pick([0x647249,0x6a6541,0x517463]))
  }
 }
 for(let i=0;i<2250;i++){
  const x=rand()*242-121,z=rand()*29+55,r=.04+.26*rand()**3;
  chip(x,ground(x,z),z,r*1.32,r*.46,r,pick([0x907b63,0xe5d4ad,0x827960,0xb6ab99]))
 }
 const meadow=moving(()=>{
 for(let i=0;i<95;i++){
  const cx=i<8?(i%2?7.3:15.9):rand()*228-114,cz=i<8?81.8:rand()*22+60;
  for(let j=0;j<20;j++){
   let x=cx+(rand()-.5)*(i<8?4:7),z=cz+(rand()-.5)*4;
   if(reefs.some(([X,Z])=>Math.hypot((X-x)*.49,Z-z)<2.6))continue;
   const y=ground(x,z),h=.57+rand()*.43;
   for(let leaf=0;leaf<6;leaf++){
    const a=leaf*2.4+rand(),dx=Math.cos(a),dz=Math.sin(a),l=h*(.68+rand()*.32),w=.026+.028*rand();
    const c=pick([0x77873e,0x455b2b,0x50703b,0x889746,0x396044,0x84934a]);
    function pt(u,b){
     const f=u*u*.49*l,k=b*w*(1-.59*u*u);
     return [x+dx*f+u*.14-dz*k,y-.035+l*(u-.18*u**3),z+dz*f+dx*k]
    }
    for(let n=0;n<4;n++){
     let a=n/4,b=a+.25;quad(pt(a,-1),pt(a,1),pt(b,1),pt(b,-1),n===0?0x34472d:c)
    }
   }
  }
 }
 },()=>{});
 const leaf=meadow.children[0],g=leaf.geometry,att=g.attributes.position;
 const weights=new Float32Array(att.count);
 for(let j=0;j<att.count;j+=24){
  const y=att.getY(j);
  for(let k=0;k<24;k++)weights[j+k]=(att.getY(j+k)-y)**2
 }
 leaf.name='Posidonia';leaf.castShadow=false;
 g.setAttribute('bend',new T.BufferAttribute(weights,1));
 leaf.material.onBeforeCompile=sh=>{
  sh.uniforms.tide=tide;
  sh.vertexShader='attribute float bend;uniform float tide;\n'+sh.vertexShader.replace('#include <begin_vertex>',
   'vec3 transformed=position; transformed.x+=bend*(.24*sin(position.z*.78+tide*1.4)+.14*sin(position.x*.69+tide));')
 };
 // Silver bream and striped salema. Animate the tail behind the body axis.
 const body=new T.SphereGeometry(1,10,7);
 for(let i=0;i<12;i++){
  const cx=[-105,-84,-62,-40,-17,12,32,55,78,100,12,12][i],cz=i===11?80:i===10?69:(i===0||i===8)?68:77,deep=i===11?9.15:(i===0||i===8)?3.84:i===10?4.6:i===7?5.8:6.7+.65*Math.sin(i);
  const spans=[];
  const school=moving(()=>{
   for(let j=0;j<10;j++){
    const x=rand()*5-2.5,y=rand()*1.28-.64,z=rand()*2.6-1.3,r=.146+rand()*.116,h=i%2?.34:.41;
    spans.push([x,r]);
    put(body,x,y,z,r,h*r,.192*r,0xaec5bd);
    put(body,x,y+.16*r,z,.89*r,.245*r,.17*r,0x54797c);
    const root=[x-r*.76,y,z],notch=[x-r*1.19,y,z];
    for(let a of sides){
     const tip=[x-r*1.52,y+a*.37*r,z];
     quad(root,[x-r*1.03,y+a*.12*r,z],tip,notch,0x819d97);
     put(shard,x+.61*r,y+.076*r,z+.151*r*a,.063*r,.063*r,.034*r,0x112427);
     if(i%2)for(let k=-1;k<=1;k++)put(shard,x,y+.105*k*r,z+a*.184*r,.76*r,.019*r,.025*r,0xcdb268);
     else put(shard,x-.74*r,y,z+a*.111*r,.075*r,.207*r,.04*r,0x303f43)
    }
    quad([x+.43*r,y+.27*r,z],[x-.48*r,y+.51*r,z],[x-.72*r,y+.22*r,z],[x,y+.2*r,z],0x526e70)
   }
  },(o,t)=>{
    let a=t*.093+i*1.29;const near=i===11;
    o.position.set(cx+(near?3:6)*Math.sin(a),-deep+.22*Math.sin(a*2),cz+(near?1.35:2.7)*Math.cos(a));
    o.rotation.y=Math.atan2(2.7*Math.sin(a),6*Math.cos(a))
  });
  const fish=school.children[0];fish.name='Shoal';fish.castShadow=false;
  const geo=fish.geometry,pos=geo.attributes.position,tail=new Float32Array(pos.count);
  // Standard body plus dorsal shading, two fins and side markings per fish.
  const count=pos.count/10;
  for(let j=0;j<10;j++){
   const start=j*count,[mid,r]=spans[j];
   for(let n=start;n<start+count;n++)tail[n]=Math.max(0,mid-pos.getX(n)-r*.52)
  }
  geo.setAttribute('tail',new T.BufferAttribute(tail,1));
  fish.material.onBeforeCompile=sh=>{
   sh.uniforms.tide=tide;
   sh.vertexShader='attribute float tail;uniform float tide;\n'+sh.vertexShader.replace('#include <begin_vertex>',
    'vec3 transformed=position;transformed.z+=tail*.32*sin(8.*tide+position.y*4.+position.z*2.+tail*9.);')
  }
 }



 let dots=[];
 for(let j=0;j<1250;j++)dots.push(rand()*246-123,-1-rand()*14,25+rand()*59);
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dots,3)),new T.PointsMaterial({size:.085,color:0xa5ecdd,transparent:true,opacity:.52,depthWrite:false}));
 dust.renderOrder=-1;portExtras.add(dust);harborActors.push(t=>{dust.position.set(.78*Math.sin(.39*t),.64*Math.sin(.68*t),0)});
 seed=saved;
}
// A small working launch on a constant-speed stadium course.
function course(t,r=16,a=78){
 const l=2*a+pi*r;let d=(t%(2*l)+2*l)%(2*l),s=d<l?1:-1;d%=l;
 if(d<2*a)return [s*(a-d),s*r,s>0?0:pi];
 let k=(d-2*a)/r;
 return [-s*(a+r*Math.sin(k)),s*r*Math.cos(k),(s>0?0:pi)-k]
}
course14=t=>course(t*speed14+52);
const tug=moving(()=>{
 band(ring(0,-1.32,0,8.6,2.52,28,1.38),ring(0,2.1,0,9.27,3.07,28,1.4),0x202f36,true);
 band(ring(0,1.79,0,9.22,3.06,28,1.4),ring(0,2.17,0,9.33,3.1,28,1.4),0xb45134,true);
 cyl(0,2.17,0,1,.18,wood);
 box(.12,3.21,0,9,2.12,4,0xe1ac57);box(-2,5.18,0,4.3,2.33,3.6,cream);
 box(-2,6.47,0,5,.28,4.22,iron);box(-4.19,5.55,0,.13,1,3.24,glass);
 for(let s of sides){
 for(let j=0;j<3;j++)box(-3.29+j*1.32,5.55,s*1.82,1.02,1,.09,glass);
 for(let x of [-4,0,4])put(rim,x,1.68,s*(x?2.89:3.1),.65,.65,1.4,black);
 line([5,2.18,s*2],[5,3.3,s*2],.06,cream)
 }
 cyl(2.12,5.68,0,.95,3.8,red);cyl(2.12,7.37,0,1.03,.81,iron);
 // Towing gear, painted coaming and brass navigation fittings.
 const rail=ring(0,2.98,0,8.84,2.91,32,1.4);
 for(let j=0;j<32;j++){
 let a=rail[j];line(a,rail[(j+1)%32],.044,cream);
 if(j%2===0)line(a,[a[0],2.12,a[2]],.056,iron)
 }
 for(let side of sides){
 for(let j=0;j<4;j++)cyl(-3.33+j*1.17,3.4,side*2.04,.255,.09,iron,12,1,[pi/2,0,0]);
 box(3,3.08,side*2.035,1.1,1.76,.08,wood);
 box(3,3.49,side*2.09,.66,.59,.06,glass);
 box(-2,6.68,side*1.75,.47,.27,.34,side>0?red:0x319877);
 put(rim,1.3,3.48,side*2.12,.46,.46,1.4,red);
 line([-.53,4.59,side*1.84],[-.53,6.33,side*1.84],.038,cream)
 }
 for(let i=0;i<3;i++)box(-4.27,5.55,i-1,.08,1.05,.09,cream);
 box(0,4.24,0,9.3,.17,4.28,cream);
 cyl(2.12,6.59,0,.958,.34,cream);cyl(2.12,7.79,0,.8,.05,black);
 cyl(6.1,2.58,0,.67,.83,iron);cyl(6.1,3.02,0,.81,.12,black);
 line([-2,8.77,-1.37],[-2,8.77,1.37],.061,wood);
 line([-2,9.52,0],[4.36,4.34,0],.023,iron);
 cyl(-2,8,0,.09,3.5,wood);cyl(-2,9.78,0,.2,.25,'lit')
},(o,t)=>{
 let [x,z,a]=course(t*speed14+52);
 o.position.set(x,-.19+.08*Math.sin(t*1.65)+.055*Math.cos(.37*x+t),z+49);o.rotation.set(.033*Math.sin(t*2.2),a,.012*Math.cos(t),'YXZ');
 wake.set(x,z+49,Math.cos(a),-Math.sin(a));
 for(let j=0;j<trail.length;j++){
 const [X,Z,A]=course(t*speed14+52-j*3.6);
 trail[j].set(X+8*Math.cos(A),Z+49-8*Math.sin(A))
 }
})
// Droplets emerge from the bow shoulders, then fall back into the water.
const sprayGeo=new T.BufferGeometry(),drops=new T.BufferAttribute(new Float32Array(144*3),3);
sprayGeo.setAttribute('position',drops);
const spray=new T.Points(sprayGeo,new T.PointsMaterial({color:0xdaf7f4,size:.165,opacity:.68,transparent:true,depthWrite:false}));
spray.frustumCulled=false;spray.renderOrder=2;tug.add(spray);
harborActors.push(t=>{
 for(let j=0;j<144;j++){
 let u=(t*(1.39+.36*Math.sin(j))+j*.61803)%1,x=-8.69+(j%11)*.36;
 drops.setXYZ(j,x+u*2.44,.21+(1.44+.91*Math.sin(j*7))*u*(1-u)-u*.18,(j%2?1:-1)*(2.9*Math.sqrt(Math.max(0,1-(x/9)**2))+u*(1+.58*Math.sin(j*5))))
 }
 drops.needsUpdate=true;spray.material.opacity=.61*daylight.value
});
const mist=document.createElement('canvas');mist.width=mist.height=96;
const brush=mist.getContext('2d'),grad=brush.createRadialGradient(48,48,1,48,48,48);
grad.addColorStop(0,'#fff');grad.addColorStop(.47,'#ffffff78');grad.addColorStop(1,'#ffffff00');brush.fillStyle=grad;brush.fillRect(0,0,96,96);
let vapor=new T.CanvasTexture(mist);
for(let i=0;i<20;i++){
 let puff=new T.Sprite(new T.SpriteMaterial({map:vapor,color:0xb4b1a4,transparent:true,depthWrite:false}));
 portExtras.add(puff);harborActors.push(t=>{
 let u=(i/20+t*.22)%1;
 let [x,z,a]=course((t-u/.22)*speed14+52);
 puff.position.set(x+2.12*Math.cos(a)+u*8,7.6+u*9,z+49-2.12*Math.sin(a)+Math.sin(u*8+t)*u);
 puff.scale.setScalar(1.4+u*6);puff.material.opacity=.37*(1-u)**1.4
 })
}
for(let j=0;j<4;j++)moving(()=>{
 cyl(0,.24,0,.98,.82,iron);cyl(0,1.06,0,.83,1.1,j%2?red:0x2b9775,10,.39);cyl(0,1.91,0,.114,1,white);cyl(0,2.48,0,.2,.3,'lit')
},(o,t)=>{o.position.set([-109,-64,52,110][j],.19*Math.sin(2*t+j),[40,76,76,51][j]);o.rotation.z=.12*Math.sin(t*1.9+j)})

for(let j=0;j<11;j++){
 let bird=moving(()=>{
 put(ball,0,0,0,.65,.19,.19,white);put(ball,-.52,.13,0,.21,.18,.18,white);
 line([-.6,.12,0],[-.96,.09,0],.067,0xeaa13e);
 quad([.28,0,.11],[.94,.12,.34],[.94,.12,-.34],[.28,0,-.11],white)
 },(o,t)=>{
 let low=j<5,a=t*(low?.054:.042)+j*.175+(low?1.04:3.4);
 let w=92+j*1.4,d=low?17:51;
 o.position.set(w*Math.cos(a),(low?9:33)+j%5*1.8+2.4*Math.sin(a*3+j), (low?52:4)+d*Math.sin(a));
 o.rotation.set(.27*Math.cos(a)+.09*Math.sin(a*5),Math.atan2(d*Math.cos(a),w*Math.sin(a)),.045*Math.cos(4*a),'YXZ')
 });
 for(let side of sides){
 let wing=moving(()=>{
 quad([-.29,0,0],[-.42,.34,side*1.04],[.17,.32,side*1.13],[.33,0,0],white);
 quad([-.42,.34,side*1.04],[-.02,.16,side*1.78],[.37,.08,side*1.76],[.17,.32,side*1.13],0xd7e1e4);
 quad([-.02,.16,side*1.78],[.52,-.08,side*2.23],[.56,-.09,side*2.16],[.37,.08,side*1.76],iron)
 },(o,t)=>{o.rotation.x=side*(.12*Math.sin(t*1.35+j)+.52*Math.sin(t*8+j)*Math.max(0,Math.sin(t*.91+j*4))**2)});
 bird.add(wing)
 }
}
// Quay parties. Local forward is +X. Arms and legs pivot at shoulder and hip.
function matelot(x,z,yaw,task,j){
 const navy=0x162847,blue=0x2c5281,linen=0xfff5dc,cap=0xfff9ea,boot=0x201d20;
 const skin=[0xd89972,0xc78c61,0xf0b88a,0xb17456][j%4],coat=j%4===1?linen:navy;
 const walk=task==='walk',salute=task==='salute',phase=j*.87;
 function pace(t){return t*.198+phase}
 function stride(t){return walk?Math.sin(20*Math.sin(pace(t))+phase)*Math.tanh(6*Math.cos(pace(t))):0}
 const body=moving(()=>{
 cyl(0,1.12,0,.227,.55,coat,10,1.15);
 cyl(0,.91,0,.233,.092,navy,10);
 cyl(0,1.45,0,.097,.2,skin,10);
 put(ball,.012,1.596,0,.156,.189,.147,skin);
 put(ball,.16,1.595,0,.035,.035,.031,skin);
 put(ball,-.062,1.644,0,.126,.136,.144,0x433326);
 for(let k of sides){
 put(ball,.147,1.637,k*.056,.014,.013,.012,boot);
 put(ball,-.014,1.592,k*.146,.029,.045,.023,skin);
 }
 // Bachi with dark tally and red wool pompon
 cyl(0,1.732,0,.182,.079,navy,20);
 cyl(0,1.803,0,.222,.082,cap,20,.86);
 put(ball,0,1.846,0,.193,.045,.193,cap);
 put(ball,0,1.913,0,.064,.061,.064,0xe1232d);
 box(.182,1.731,0,.012,.018,.129,0xdfae4a);
 box(-.253,1.274,0,.042,.304,.405,blue);
 for(let n=0;n<3;n++){
 let w=.187-.02*n;
 box(-.276,1.149+n*.02,0,.01,.009,2*w,linen);
 for(let k of sides)box(-.276,1.28+n*.01,k*w,.01,.264-n*.02,.009,linen)
 }
 for(let n=0;n<6;n++)box(.251,1.389-n*.037,0,.024,.038,.31-n*.045,n%2?blue:linen);
 for(let k of sides){
 line([-.239,1.41,k*.176],[.142,1.4,k*.19],.067,blue);
 line([.142,1.4,k*.19],[.27,1.15,0],.05,blue);
 line([.173,1.423,k*.185],[.297,1.163,0],.011,linen);
 line([.273,1.155,0],[.256,1.01,.038*k],.025,boot)
 }
 },(o,t)=>{
 const a=pace(t),step=stride(t);
 o.position.set(x+(walk?3.8*Math.sin(a):0),3.878+.042*step*step,z);
 o.rotation.y=walk?Math.atan2(.075,Math.cos(a)):yaw+.047*Math.sin(.95*t+phase)
 });
 for(let k of sides){
 let leg=moving(()=>{
 cyl(0,-.195,0,.112,.4,navy,9,.94);
 cyl(0,-.562,0,.124,.375,navy,9,.83);
 put(ball,.052,-.795,0,.172,.081,.113,boot)
 },(o,t)=>{o.position.set(walk?0:k*.055,.875,k*.125);o.rotation.z=k*.34*stride(t)});
 body.add(leg);
 const hand=salute&&k===1;
 let arm=moving(()=>{
 let elbow=hand?[.215,.014,.153]:[.018,-.309,.033],end=hand?[.19,.385,-.123]:[.083,-.562,.034];
 line([0,0,0],elbow,.094,coat);
 line(elbow,end,.078,coat);
 let cuff=elbow.map((v,n)=>v*.18+end[n]*.82);
 line(cuff,end,.082,blue);
 put(ball,...end,.076,.091,.068,skin)
 },(o,t)=>{o.position.set(0,1.341,k*.258);o.scale.z=k;o.rotation.z=hand?0:walk?-k*.43*stride(t):task==='talk'&&k>0?.49+.26*Math.sin(t*2+phase):.065*Math.cos(t+phase)});
 body.add(arm)
 }
}
for(let [j,[x,z,a,role]] of [
 [-29.18,-26.89,-1.36,'salute'],[-28.06,-26.87,-1.52,'stand'],[-26.82,-27.87,-.38,'talk'],[-25.65,-27.43,2.78,'stand'],
 [-69,-29.7,0,'walk'],[-50,-30,0,'walk'],[-45,-28,-1.74,'stand'],[-39,-30,0,'walk'],
 [-10,-29.8,0,'walk'],[1,-27,-1.57,'salute'],[2,-27,-1.4,'stand'],[15,-29,0,'walk'],
 [29,-28,.25,'talk'],[30,-28,3.14,'stand'],[41,-29,0,'walk'],[56,-29,0,'walk'],[68,-29.7,0,'walk']
].entries())matelot(x,z,a,role,j);

 // Night sky starfield for diorama night mode
 const stPts=[];
 for(let i=0;i<600;i++){
  let th=rand()*2*pi,ph=Math.acos(.12+rand()*.88),rr=950+rand()*450;
  stPts.push(rr*Math.sin(ph)*Math.cos(th),rr*Math.cos(ph),rr*Math.sin(ph)*Math.sin(th));
 }
 let sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(stPts,3));
 dioStars=new T.Points(sg,new T.PointsMaterial({color:0xe8f2ff,size:2.4,transparent:true,opacity:.85}));
}
function finish(m,isHull){m.onBeforeCompile=s=>{
if(isHull)s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,min(.65,0.000000095*vFogDepth*vFogDepth));\n#endif');
s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;');
s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 if(wp.y<0.&&wp.y> -30.99&&wp.z<68.&&abs(wp.x)<119.){
 float thickness=smoothstep(0.,55.,68.-wp.z)*smoothstep(0.,2.,-wp.y);
 outgoingLight=mix(outgoingLight,vec3(.004,.115,.144)*(1.-nightPort*.88),.89*thickness);
 }
 #include <opaque_fragment>`);
 s.uniforms.tide=tide;s.uniforms.nightPort=nightPort;s.uniforms.stripes=stripes;s.fragmentShader=`uniform float tide,nightPort,stripes;varying vec3 wp;
float hsh(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise2(vec2 uv){vec2 i=floor(uv),f=fract(uv);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec3 v=wp;float x=v.x,y=v.y,z=abs(v.z);if(z<16.1&&abs(x)<108.)y=y<0.?y/.65:y<=5.5?y/.55:y<=7.57?10.+(y-5.5)*1.94/2.07:y<=16.1?11.94+(y-7.57)*8.06/8.53:(y+3.1)/.96;vec2 uv=v.xy+vec2(.73,.41)*v.z;
float grain=noise2(uv*.55)*.17+noise2(uv*4.)*.085+noise2(uv*16.)*.066;
diffuseColor.rgb*=.79+grain;
if(z<16.1&&abs(x)<107.2){
 if(diffuseColor.g>diffuseColor.r*.26&&diffuseColor.r>diffuseColor.b*1.7&&y>=9.96&&y<12.68&&diffuseColor.r>.3){
 vec2 st=vec2(x/5.6+floor(v.z*4.)*.32,v.z*4.);
 vec2 q=abs(fract(st)-.5);float gap=smoothstep(.415,.5,q.y)+smoothstep(.493,.5,q.x);
 diffuseColor.rgb=vec3(.39,.237,.139)*(.74+.31*hsh(floor(st))+.22*noise2(st*vec2(4.,15.))-.165*gap);
 if(x< -76.+z*1.05)diffuseColor.rgb=vec3(.24,.26,.27);
 }
 if(y<9.91&&y>0.){
 float streak=noise2(vec2(x*2.,y*.22));diffuseColor.rgb*=(.85+.22*streak)*(.78+.36*smoothstep(6.95,7.04,y));
 if(diffuseColor.r>.057&&diffuseColor.r<.25&&(x< -68.-y*.39||x>65.-y*.44))diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.175,.21,.23)*(.64+grain+.22*streak),.65);
 diffuseColor.rgb*=.87+.13*smoothstep(.15,2.1,y);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.108,.061,.041)*(.51+grain+streak),1.-smoothstep(.0,.45,y-.27*streak));
 diffuseColor.rgb*=1.-.094*smoothstep(.472,.5,abs(fract(x*.19+floor(y*.4)*.5)-.5));
 diffuseColor.rgb*=1.-.19*smoothstep(.475,.499,abs(fract(y/2.5)-.5));
 }
 if((abs(y-14.17)<.018&&x>2.&&x<27.55&&z<8.5)||(abs(y-16.1)<.016&&x>27.5&&x<42.&&z<6.)){
 vec2 tread=mat2(.707,.707,-.707,.707)*v.xz*5.;
 float fade=1.-smoothstep(.26,.75,length(fwidth(tread)));
 vec2 r=abs(fract(tread)-.5);
 diffuseColor.rgb*=1.+fade*.24*(1.-smoothstep(.06,.17,r.x+.35*r.y));
}
if(stripes>.5&&((abs(x+25.179)<2.6&&z<6.45&&y>10.2&&y<19.1)||(abs(x-56.5)<1.6&&z<4.31&&y>11.94&&y<18.4))){
 float a=x<0.?x+25.179:(x-56.5)*1.66;
 diffuseColor.rgb=(a<-.86?vec3(.038,.088,.29):a<.86?vec3(.8):vec3(.54,.048,.045))*(.78+grain);}
 if(abs(y-10.)<.035 && x>60.){
 float wall=max(x-73.2,z-4.2);
 float pivot=length(vec2(x-90.5,z))-2.;
 float girder=max(abs(x-90.5)-11.,z-1.);
 float crane=length(vec2(x-72.8,v.z-5.4))-1.08;
 diffuseColor.rgb*=.49+.51*smoothstep(-.18,1.64,min(min(wall,crane),min(pivot,x-61.)));
 diffuseColor.rgb*=.73+.27*smoothstep(-.44,2.,girder);
}
if(abs(y-11.94)<.03){
 float gun=min(length(vec2(x-48.69,z-8.35))-3.55,length(vec2(x-9.52,z-11.2))-2.78);
 float wall=max(max(-11.-x,x-53.5),z-5.2);
 diffuseColor.rgb*=.41+.59*smoothstep(-.2,1.8,min(gun,wall));
}
if(abs(y-15.1)<.03&&x>52.5&&x<73.5&&z<4.2)diffuseColor.rgb*=.55+.45*smoothstep(3.,4.7,length(vec2(x-56.5,z)));
if(y>=10.&&y<10.15){float dst=min(length(vec2(x+53.285,z)),length(vec2(x+25.179,z)));diffuseColor.rgb*=.61+.39*smoothstep(6.,9.,dst);if(x> -10.&&x<55.)diffuseColor.rgb*=.57+.43*smoothstep(5.,10.,z);}
}else{float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum),.19)*(.84+.17*noise2(uv*.9));
if(v.z< -23.&&v.y>3.78&&v.y<4.01){
 vec2 slab=fract(vec2(v.x*.35+floor(v.z*.72)*.5,v.z*.72));diffuseColor.rgb*=.74+.26*smoothstep(.0,.059,min(slab.x,slab.y));
 diffuseColor.rgb*=.82+.18*noise2(v.xz*1.2);
}
if(v.y< -4.&&v.z>28.&&v.z<84.98&&abs(v.x)<123.98){
 vec2 p=v.xz;
 float bed=noise2(p*.21);
 float ripple=sin(p.y*11.+2.*sin(p.x*.9)+bed*8.);
 float micro=noise2(p*9.);
 diffuseColor.rgb*=.72+.35*bed+.23*micro+.1*ripple*(1.-smoothstep(.2,1.1,length(fwidth(p))*6.));
}
if(v.y<0.){
 vec2 cp=v.xz*.65+v.y*vec2(.21,.42);
 float a=sin(cp.x+sin(cp.y+tide*.53)+tide*.49)+cos(cp.y*1.32+sin(cp.x*.85-tide*.72));
 float net=pow(max(0.,1.-abs(a)*.94),6.);
 diffuseColor.rgb*=vec3(.54,.9,.92)*(.76+.45*noise2(cp*.61)+1.7*net);
 if(v.z>84.98){
  vec2 sectionUV=vec2(v.x,v.y+.45*sin(v.x*.41));
  float grit=noise2(sectionUV*6.);
  diffuseColor.rgb=mix(diffuseColor.rgb, vColor.rgb*(.54+.34*grit+.18*noise2(sectionUV*vec2(.9,4.))),.96);
 }else if(v.y>=-31.01&&abs(v.x)>123.98)diffuseColor.rgb=vec3(.091,.056,.041)*(.71+.48*noise2(vec2((v.x+v.z)*.21,v.y*1.46+sin(v.x*.2))));
}
if(v.z< -341.&&v.y>4.&&abs(v.x)<1080.&&abs(normalize(cross(dFdx(v),dFdy(v))).y)<.12 && !(v.x>465.&&v.x<610.&&v.z> -453.)){
 vec2 w=vec2((v.x+v.z)*.36,v.y*.31);
 vec2 f=abs(fract(w)-.5);
 float win=(1.-smoothstep(.19,.235,f.x))*(1.-smoothstep(.27,.31,f.y));
 float fade=1.-smoothstep(.24,.56,length(fwidth(w)));
 float h=hsh(floor(w));
 diffuseColor.rgb*=1.-fade*(.17*step(.43,f.y)+win*(.68+.21*h));
 if(h>.77)diffuseColor.rgb+=vec3(.85,.46,.115)*win*fade*nightPort;
}
if(v.z< -75.&&v.z> -94.&&v.y<4.){vec2 f=fract(vec2(v.x*.77+floor(v.y*1.74)*.5,v.y*1.74));diffuseColor.rgb*=.78+.22*smoothstep(.0,.13,min(f.x,f.y));}
}
`)};return m}
const nightPort={value:0},dock=new T.Group(),stripes={value:1};S.add(dock);dock.visible=true;let lamps=new T.MeshBasicMaterial({color:0xffe4a6});
if(dioWaterWalls)dock.add(dioWaterWalls);if(dioBeam)dock.add(dioBeam);if(dioStars)dock.add(dioStars);
dock.add(portExtras);
for(let pl of dioLights)dock.add(pl);
for(let [key,[a,b,i]] of groups){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(b,3));g.setIndex(i);g.computeVertexNormals();
 let mesh=new T.Mesh(g,key.endsWith('lit')?lamps:finish(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:key.startsWith("ship")?.56:.76,metalness:key.startsWith("ship")?.16:.04}),key.startsWith("ship")));if(key==="shipA"||key==="shipB"){
 let n=key==="shipA"?0:1,cx=n?-25.179:-53.285;
 // Keep original positions for the paint shader and pivot the complete mount.
 let pivot=new T.Group();pivot.position.x=cx;mesh.position.x=-cx;pivot.add(mesh);S.add(pivot);mounts[n]=pivot}
 mesh.material.customProgramCacheKey=()=>key;mesh.castShadow=mesh.receiveShadow=true;mesh.material.shadowSide=T.DoubleSide;if(!mesh.parent)(key.startsWith("port")?dock:S).add(mesh)}
groups.clear();
const nameplate=document.createElement('canvas');nameplate.width=1024;nameplate.height=128;
const ink=nameplate.getContext('2d');ink.fillStyle='#302d29';ink.shadowColor='#d8d1bc';ink.shadowOffsetY=-3;ink.textAlign='center';ink.font='bold 80px Arial';ink.fillText('D U N K E R Q U E',512,95);
const nameMap=new T.CanvasTexture(nameplate);nameMap.colorSpace=T.SRGBColorSpace;
// Curved stern lettering follows each hull station.
for(let s of sides){
 const geo=new T.PlaneGeometry(1,1,76,6),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  let x=99.58+s*pos.getX(i)*5.69,t=.765+pos.getY(i)*.186;
  const [X,Y,Z]=shell(x,t,s);
  pos.setXYZ(i,X+.032,height12(Y),Z+.046*s)
 }
 geo.computeVertexNormals();
 const plate=new T.Mesh(geo,new T.MeshBasicMaterial({map:nameMap,transparent:true,depthWrite:false,side:T.DoubleSide}));
 S.add(plate);
 const badge=document.createElement('canvas');badge.width=256;badge.height=96;
 const c=badge.getContext('2d');c.font='bold 52px Arial';c.fillStyle='#595f63';c.fillText('HS',34,72);c.fillStyle='#337496';c.fillRect(128,6,78,82);c.fillStyle='white';c.fillText('2',152,69);
 const map=new T.CanvasTexture(badge);map.colorSpace=T.SRGBColorSpace;
 const tag=new T.Mesh(new T.PlaneGeometry(1.34,.41),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 tag.position.set(97.13,height12(14.68),s*.641);tag.rotation.y=s>0?.10:pi-.10;S.add(tag)
}


const plaque=document.createElement('canvas');plaque.width=768;plaque.height=112;
const paintCtx=plaque.getContext('2d');paintCtx.fillStyle='#153352';paintCtx.fillRect(0,0,768,112);paintCtx.strokeStyle='#e3b46e';paintCtx.lineWidth=7;paintCtx.strokeRect(4,4,760,104);paintCtx.textAlign='center';paintCtx.font='bold 86px Georgia';paintCtx.fillStyle='#efc476';paintCtx.fillText('V A L E U R',384,87);
const labelMap=new T.CanvasTexture(plaque);labelMap.colorSpace=T.SRGBColorSpace;
let plaqueMesh=new T.Mesh(new T.CylinderGeometry(6.145,6.145,.425,32,1,true,pi*1.5-.52,.488),new T.MeshStandardMaterial({map:labelMap,roughness:.65}));plaqueMesh.position.set(-25.179,8.59,0);S.add(plaqueMesh);
const mirror=cam.clone(),rt=new T.WebGLRenderTarget(1024,640),plane=new T.Plane(V(0,1,0),-.15);
const U={ref:{value:rt.texture},useRef:{value:1},screen:{value:new T.Vector2()},time:{value:0},tint:{value:new T.Color()},glint:{value:new T.Color()},seaAlpha:{value:1},uCruise:{value:0}};
let harbor=true;
const atmos={uDay:{value:1},uGold:{value:0},uNight:{value:0},ld:{value:V()},clock:{value:0}};
const basis=`
uniform float uDay,uGold,uNight,clock;uniform vec3 ld;
float rnd(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float nv(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);}
vec3 air(vec3 d){
 float y=clamp(d.y,0.,1.);float g=pow(max(0.,dot(ld,d)),7.);
 vec3 hDay=mix(vec3(.62,.705,.79),vec3(.88,.44,.22),uGold);
 vec3 horizon=mix(vec3(.036,.068,.125),hDay,uDay);
 vec3 tDay=mix(vec3(.062,.156,.32),vec3(.084,.108,.225),uGold);
 vec3 top=mix(vec3(.002,.006,.022),tDay,uDay);
 vec3 gCol=mix(vec3(.07,.11,.18),mix(vec3(.56,.48,.39),vec3(1.05,.52,.22),uGold),uDay);
 return mix(horizon,top,pow(y,.48))+g*gCol;}
`;
const dome=new T.Mesh(new T.SphereGeometry(3200,36,22),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:atmos,
vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:basis+`varying vec3 dir;
void main(){vec3 d=normalize(dir);vec2 p=d.xz*2.7/(max(.0,d.y)+.118)+clock*.0025;
float g=0.,a=.54;for(int i=0;i<6;i++){g+=nv(p)*a;p=mat2(1.75,1.1,-1.1,1.75)*p;a*=.51;}
vec3 c=air(d);float clouds=smoothstep(.35,.68,g)*smoothstep(0.,.068,d.y);
vec3 clCol=mix(vec3(.055,.078,.13),mix(vec3(.85,.87,.89),vec3(.68,.42,.31),uGold),uDay);
c=mix(c,clCol*(1.55-g),clouds*.79);
c+=pow(max(dot(d,ld),0.),1500.)*mix(vec3(.7,.82,1.),vec3(1.,.87,.64),uDay);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));
dome.renderOrder=-5;S.add(dome);

const ripples=`uniform vec4 wake;uniform vec2 trail[11];uniform float seaAlpha;
vec2 propTrail(vec2 p){
 vec2 best=vec2(100.,0.);
 for(int j=0;j<10;j++){
 vec2 d=trail[j+1]-trail[j],q=p-trail[j];float h=clamp(dot(q,d)/max(.01,dot(d,d)),0.,1.);
 float l=length(q-h*d);if(l<best.x)best=vec2(l,(float(j)+h)*3.6);
 }
 return best;
}
vec3 swell(vec2 p,float t){
 vec2 q=p-wake.xy;
 if(dot(q,q)>2401.)return vec3(0.);
 float u=dot(q,wake.zw),b=abs(dot(q,vec2(-wake.w,wake.z)));
 float v=length(vec2(u/9.,b/2.84));
 float bow=exp(-abs(v-1.07)*8.)*(1.-smoothstep(-5.,6.,u));
 vec2 tr=propTrail(p);
 float l=tr.y,dist=tr.x;
 float fade=(1.-smoothstep(12.,35.,l))*smoothstep(0.,4.,l);
 float f=dist-2.9-.245*l;
 float arms=fade*exp(-abs(f)*.74);
 float wash=exp(-dist*dist/(3.6+l*.51))*(1.-smoothstep(5.,32.,l));
 float shoulder=exp(-abs(b-2.86-.16*(u+1.))*.94)*smoothstep(-7.,-2.,u)*(1.-smoothstep(4.,14.,u));
 float wave=.24*shoulder*cos(3.*b-.55*u-t*1.82)+.32*bow+.22*arms*cos(2.9*f-t*1.33)+.155*wash*sin(2.8*l-4.2*t);
 return vec3(wave,bow+.82*arms+.67*shoulder, wash);
}`;
const sea=new T.Mesh(new T.PlaneGeometry(6200,6200,200,164),new T.ShaderMaterial({uniforms:{wake:{value:wake},trail:{value:trail},...U,...atmos},
vertexShader:ripples+`uniform float clock,uCruise;varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;
 vec2 p=world.xz;
 if(seaAlpha<.99){
 float mask=smoothstep(0.,1.8,min(124.-abs(p.x),114.-abs(p.y+29.)));
 world.y=mask*(swell(p,clock).x+.073*sin(.37*p.x+.77*p.y+clock*1.62)+.042*sin(.93*p.x-.36*p.y-clock*1.44)+.035*cos(.19*p.x+.62*p.y-clock));
 } else if(uCruise>.01){
 // Open-sea 26-knot advancing Mediterranean swells + raised 3D bow wave crest & Kelvin V-ridges!
 float flow=p.x-clock*14.2*uCruise;
 float ocean=.42*sin(flow*.042+p.y*.018)+.26*cos(flow*.075-p.y*.054)+.16*sin(flow*.13+p.y*.09);
 float uBow=p.x+107.5;
 float wBow=.34*max(0.,uBow)+2.0;
 float bowWave=smoothstep(-4.,10.,uBow)*(1.-smoothstep(90.,320.,uBow))*exp(-pow((abs(p.y)-wBow)/(6.5+max(0.,uBow)*.055),2.));
 float stemCrest=exp(-pow((p.x+103.)/14.,2.))*exp(-pow(p.y/10.5,2.));
 float nearMask=1.-smoothstep(550.,1400.,length(p));
 world.y=uCruise*(ocean*nearMask + 1.35*stemCrest + .58*bowWave*cos((abs(p.y)-wBow)*.48-clock*3.4));
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
fragmentShader:basis+ripples+`varying vec3 world;uniform sampler2D ref;uniform vec2 screen;uniform float useRef,uCruise;
vec2 slope(vec2 p){
 vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
 float a=rnd(i),b=rnd(i+vec2(1.,0.)),c=rnd(i+vec2(0.,1.)),d=rnd(i+1.);
 return 6.*f*(1.-f)*(vec2(b-a,c-a)+(a-b-c+d)*u.yx);}
void main(){
 vec3 v=normalize(cameraPosition-world);
 vec2 p=world.xz;float dist=distance(cameraPosition,world);
 float t=clock;
 // Advect open-sea surface ripples rapidly astern (+X) when cruising at 26 knots!
 vec2 pFlow=p-vec2(clock*13.8*uCruise,0.);
 vec2 q=pFlow*vec2(.31,.59);
 vec2 s=vec2(0.);mat2 m=mat2(.84,.542,-.542,.84);float amp=.096;
 for(int i=0;i<6;i++){s+=amp*slope(q+vec2(t*.48,t*.23));q=m*q*2.17;t=-t*1.41;amp*=.68;}
 s+=.032*vec2(sin(pFlow.x*.62+clock),cos(pFlow.y*.93+clock));
 vec3 sw=vec3(0.);
 if(seaAlpha<.99){
 sw=swell(p,clock);
 vec3 gn=normalize(cross(dFdx(world),dFdy(world)));
 s+=gn.xz*sign(gn.y)*.65;
 s*=1.+sw.y+sw.z*.9;
 }
 // WoWS-inspired 26-knot Battleship Kelvin V-Wake, Bow Spray & Twin-Screw Wash (open sea)
 float x=abs(p.x);float z=abs(p.y);float edge=z-(p.x<0.?15.22-.88*smoothstep(0.,20.,x)-5.12*smoothstep(15.,70.,x)-9.22*smoothstep(44.,109.,x):15.22-4.16*smoothstep(0.,78.,x)-6.07*smoothstep(58.,96.,x)-5.*smoothstep(90.,102.,x));
 float shipFoam=0., shipTurq=0.;
 if(seaAlpha>=.99 && uCruise>.01){
  float uBow=p.x+107.5;
  float wBow=.345*max(0.,uBow)+2.0;
  float dBow=abs(z-wBow);
  float bowMask=smoothstep(-3.,7.,uBow)*(1.-smoothstep(140.,520.,uBow));
  float bowArm=bowMask*exp(-dBow*dBow/(14.+max(0.,uBow)*.26));
  float bowCrests=bowArm*(.48+.52*sin(dBow*.65-clock*4.2+nv(pFlow*.22)*2.8));
  float stemSplash=smoothstep(-109.5,-105.0,p.x)*exp(-pow((p.x+100.5)/14.,2.))*exp(-pow(max(0.,edge)/4.2,2.));
  float hullSpray=smoothstep(-108.5,-96.,p.x)*(1.-smoothstep(96.,116.,p.x))*exp(-pow(max(0.,edge)/(2.4+smoothstep(-105.,95.,p.x)*3.5),2.));
  float uStn=p.x-74.;
  float wStn=10.5+.285*max(0.,uStn);
  float stnArm=smoothstep(-4.,14.,uStn)*(1.-smoothstep(160.,480.,uStn))*exp(-pow((z-wStn)/(4.2+max(0.,uStn)*.048),2.));
  float uAst=p.x-96.;
  float astFade=smoothstep(-6.,14.,uAst)*(1.-smoothstep(190.,580.,uAst));
  float propTracks=astFade*(exp(-pow((z-5.2)/(3.4+max(0.,uAst)*.028),2.)) + .65*exp(-pow(z/(7.0+max(0.,uAst)*.044),2.)));
  shipTurq=uCruise*astFade*exp(-pow(z/(11.5+max(0.,uAst)*.052),2.));
  float streak=nv(vec2(pFlow.x*.12,p.y*.36))*.46 + nv(vec2(pFlow.x*.46,p.y*1.05))*.34 + nv(vec2(pFlow.x*1.25,p.y*2.6))*.20;
  float lace=smoothstep(.28,.80,streak);
  float wakeRaw=stemSplash*1.22 + hullSpray*.78 + bowCrests*.68 + stnArm*.46 + propTracks*.84;
  shipFoam=uCruise*clamp(wakeRaw*(.26+1.18*lace) + stemSplash*.28, 0., .94);
  // Perturb surface normals dramatically inside Kelvin arms & stern wash
  float wPert=(bowArm*.62 + stnArm*.38 + propTracks*.55)*uCruise;
  s+=vec2(sin(pFlow.x*.42-z*.35), cos(z*.55-pFlow.x*.18))*wPert*.42;
 }
 s*=mix(1.,.39,smoothstep(45.,460.,dist));vec3 N=normalize(vec3(s.x,1.,s.y*1.35));
 vec3 r=reflect(-v,N);float fres=.026+.974*pow(1.-clamp(dot(N,v),0.,1.),4.7);
 vec3 deep=mix(vec3(.002,.010,.024),mix(vec3(.012,.103,.146),vec3(.012,.038,.058),uGold),uDay);
 vec3 c=mix(deep*(.72+.38*nv(pFlow*.047)+.18*nv(pFlow*.17)),air(vec3(r.x,abs(r.y),r.z))*.73,fres*.46);
 c+=mix(vec3(.75,.86,1.),mix(vec3(1.,.91,.73),vec3(1.,.74,.44),uGold),uDay)*pow(max(0.,dot(r,ld)),340.)*mix(.28,3.,uDay);
 vec2 uv=gl_FragCoord.xy/screen;
 vec4 refl=texture2D(ref,vec2(uv.x,1.-uv.y)+s*vec2(.036,.122)*min(1.,140./dist));

 if(seaAlpha<.99)c+=vec3(.0,.073,.057)*(.37+nv(p*.087+s))*(1.-fres)*mix(.16,1.,uDay*(1.-uGold*.55));
 if(shipTurq>.005)c=mix(c,vec3(.07,.38,.43)*mix(.18,mix(1.,.62,uGold),uDay),shipTurq*.52*(1.-fres*.65));
 c*=.64+.36*smoothstep(-1.,8.,edge+max(x-106.,0.));
 c=mix(c,refl.rgb*.55+deep*.32,useRef*refl.a*mix(.73,.38,smoothstep(295.,730.,dist)));
 c+=smoothstep(.59,.87,nv(pFlow*vec2(.9,3.)+s*4.))*(1.-smoothstep(.1,1.1,abs(edge)))*step(x,104.)*mix(.05,.41,uDay);
 if(shipFoam>.005){
  vec3 foamCol=mix(vec3(.45,.58,.72),mix(vec3(.93,.97,.98),vec3(1.,.82,.64),uGold),uDay);
  c=mix(c,foamCol,shipFoam*.92);
 }
 float alpha=seaAlpha;
 if(seaAlpha<.99){
 // Soft waterline occlusion and sun-side cast shadow of the launch.
 vec2 rel=p-wake.xy;
 vec2 proj=rel+ld.xz*min(6.,2.1/max(.26,ld.y));
 vec2 axis=vec2(-wake.w,wake.z);
 float shadow=1.-smoothstep(.84,1.27,length(vec2(dot(proj,wake.zw)/8.95,dot(proj,axis)/2.94)));
 float contact=1.-smoothstep(.94,1.35,length(vec2(dot(rel,wake.zw)/9.,dot(rel,axis)/2.96)));
 c*=1.-.43*max(shadow,contact);
 float churn=nv(p*.98+s*1.25+clock*.53)*.61+.39*nv(p*3.6-clock*.92);
 float veil=smoothstep(.1,.88,churn);
 float foam=clamp((sw.y*.95+sw.z*.68)*(.26+1.24*veil),0.,1.);
 c=mix(c,vec3(.75,.95,.93)*mix(.16,mix(1.,.66,uGold),uDay),foam);
 alpha=mix(.811+.155*fres,.99,foam);
 }
 gl_FragColor=vec4(mix(c,air(normalize(vec3(-v.x,.0,-v.z)))*.83,smoothstep(1050.,2700.,dist)),alpha);
#include <colorspace_fragment>
}`}));
sea.rotation.x=-pi/2;S.add(sea);

// === OPEN-SEA FUNNEL EXHAUST SMOKE PLUME (visible only when cruising at sea!) ===
const seaSmoke=new T.Group();S.add(seaSmoke);
const smokePuffs=[];
{
 const sc=document.createElement('canvas');sc.width=128;sc.height=128;
 const sctx=sc.getContext('2d');
 const g=sctx.createRadialGradient(64,64,6,64,64,62);
 g.addColorStop(0,'rgba(44,50,56,0.52)');g.addColorStop(.45,'rgba(64,72,80,0.28)');g.addColorStop(1,'rgba(80,88,96,0)');
 sctx.fillStyle=g;sctx.fillRect(0,0,128,128);
 const stex=new T.CanvasTexture(sc);stex.colorSpace=T.SRGBColorSpace;
 for(let i=0;i<28;i++){
  const sm=new T.Sprite(new T.SpriteMaterial({map:stex,transparent:true,depthWrite:false,opacity:0}));
  seaSmoke.add(sm);smokePuffs.push({s:sm,phase:i/28,drift:(i%5-2)*.35});
 }
}
function updateSeaSmoke(t){
 seaSmoke.visible=!harbor;
 if(harbor)return;
 for(let pf of smokePuffs){
  const age=(t*.17+pf.phase)%1;
  const dist=age*98;
  pf.s.position.set(20.6+dist, 28.6+Math.pow(age,.72)*17.5+Math.sin(t*1.1+pf.phase*12)*.7, pf.drift*age*4.8+Math.sin(age*5+t*.7)*1.2*age);
  const sz=2.8+age*15.5;
  pf.s.scale.set(sz*1.35,sz*.88,1);
  pf.s.material.opacity=Math.sin(age*pi)*.52*(1-age*.35);
 }
}


const $=id=>document.getElementById(id),buttons=[...document.querySelectorAll('nav button')],canvas=R.domElement;
let az=.33,el=.174,size=354,center=V(5,24,0),spin=false,paused=false,quality=0,dirty=true,last=0;

// === CONTINUOUS 24-HOUR TIME-OF-DAY SYSTEM (matching Admiral Hipper reference) ===
const timePresets=[{label:'黎明',h:5.75},{label:'正午',h:13.5},{label:'黄昏',h:18.0},{label:'蓝调',h:19.15},{label:'深夜',h:23.0}];
let hour=13.5,goalHour=null,dayCycling=false,shownMin=-1,activePreset=-1;
const smStep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const lerpN=(a,b,t)=>a+(b-a)*t;
const mixCol=(c1,c2,t)=>new T.Color(c1).lerp(new T.Color(c2),t);
const toCss=(c1,c2,t)=>'#'+mixCol(c1,c2,t).getHexString();
const beamOpacities=dioBeam?dioBeam.children.map(m=>m.material.opacity):[];

function syncClockUI(){
 const total=((Math.round(hour*60)%1440)+1440)%1440;
 if(total!==shownMin){
  shownMin=total;
  const txt=String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0');
  if($('timeRange'))$('timeRange').value=total;
  if($('timeClock'))$('timeClock').textContent=txt;
 }
 const idx=hour<4.4||hour>=20.5?4:hour<8.0?0:hour<16.3?1:hour<18.65?2:3;
 if(idx!==activePreset&&$('times')){
  activePreset=idx;
  [...$('times').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===idx)));
 }
}

function lighting(){
 const ang=(hour-12)*pi/12;
 const elev=Math.cos(ang); // +1 at 12:00 noon, 0 at 06:00/18:00, -1 at 00:00 midnight
 const day=smStep(-.26,.24,elev);
 const deepNight=1-smStep(-.62,-.05,elev); // 0 at blue hour (~19:10), 1 at deep night (~22:00-02:00)
 const night=1-day;
 const gold=Math.exp(-(((elev-.06)/.25)**2)); // golden sun at dawn (~5:45) and dusk (~18:00)
 const lit=1-smStep(-.12,.30,elev); // harbour/ship/window lights fade in through dusk and glow vividly through blue hour & night

 // Physical sun arc east (+X at dawn) -> overhead -> west (-X at dusk), blending smoothly to cool moonlight at night
 const sunX=-Math.sin(ang)*295;
 const sunY=Math.max(30,36+210*Math.max(0,elev));
 const sunZ=68+78*Math.max(0,elev);
 const sx=lerpN(128,sunX,day), sy=lerpN(178,sunY,day), sz=lerpN(94,sunZ,day);

 const nightInner=mixCol(0x132b4a,0x091527,deepNight).getHex();
 const nightOuter=mixCol(0x071120,0x03070f,deepNight).getHex();
 const bgInner=harbor?toCss(nightInner,mixCol(0x789399,0x6e423e,gold).getHex(),day):toCss(nightInner,mixCol(0x8299af,0x8f5646,gold).getHex(),day);
 const bgOuter=harbor?toCss(nightOuter,mixCol(0x172b40,0x171d2c,gold).getHex(),day):'#0c1b2c';
 document.body.style.background=`radial-gradient(ellipse at 50% 42%,${bgInner},${bgOuter} ${harbor?'88%':'96%'})`;
 document.querySelector('header').classList.toggle('night',harbor||day<.6);

 sun.position.set(sx,sy,sz);
 sun.color.copy(mixCol(mixCol(0x8bb8ff,0x7aa9f2,deepNight).getHex(),mixCol(0xfff1dc,0xff9648,gold).getHex(),day));
 sun.intensity=lerpN(lerpN(1.24,.94,deepNight),lerpN(2.85,3.25,gold),day);
 sky.intensity=lerpN(lerpN(.66,.46,deepNight),lerpN(1.08,.90,gold),day);
 rimLight.position.set(-sx*.85,sy*.65,-sz*.9);
 rimLight.color.copy(mixCol(0x4a74b0,mixCol(0x8fc0e6,0x7090c6,gold),day));
 rimLight.intensity=lerpN(lerpN(.48,.34,deepNight),lerpN(.68,.76,gold),day);
 R.toneMappingExposure=lerpN(lerpN(.96,.90,deepNight),lerpN(1.08,1.03,gold),day);

 atmos.ld.value.copy(sun.position).normalize();
 atmos.uDay.value=day;atmos.uGold.value=gold;atmos.uNight.value=night;
 nightPort.value=lit;
 daylight.value=lerpN(lerpN(.22,.11,deepNight),lerpN(1.,.58,gold),day);
 S.fog=null;

 // Smoothly fade lighthouse volumetric beam, night starfield, double-Gaussian optical bloom halos & warm ground/deck light pools!
 const nightGlow=smStep(.16,.86,lit);
 uHaloGlow.value=nightGlow;
 uHaloScale.value=innerHeight*R.getPixelRatio()*.64;
 dioHalos.visible=harbor&&nightGlow>.01;
 shipHalos.visible=nightGlow>.01;
 dioPools.visible=harbor&&nightGlow>.01;
 poolMat.opacity=nightGlow*.85;
 if(dioBeam){
  dioBeam.visible=harbor&&nightGlow>.01;
  dioBeam.children.forEach((m,i)=>{m.material.opacity=beamOpacities[i]*nightGlow});
 }
 if(dioStars){
  dioStars.visible=harbor&&night>.08;
  dioStars.material.opacity=.9*smStep(.08,.85,night);
 }
 for(let pl of dioLights){pl.intensity=harbor?240*lit*lit:0;pl.visible=pl.intensity>1}
 lamps.color.copy(mixCol(0x3a5264,mixCol(0xffd078,0xfff0b8,deepNight),smStep(.05,.82,lit)));
 U.tint.value.copy(mixCol(0x0c2c44,mixCol(0x2a626c,0x28586d,gold),day));
 U.glint.value.copy(mixCol(0x6c9cc0,mixCol(0xc0ebe5,0xffc28a,gold),day));
 syncClockUI();
 R.shadowMap.needsUpdate=dirty=true;
}

function setDayCycle(on){
 dayCycling=on;
 if($('dayCycle')){$('dayCycle').classList.toggle('on',on);$('dayCycle').setAttribute('aria-pressed',String(on))}
 if(on){goalHour=null;if(paused)$('pause').click()}
}
if($('times')){
 timePresets.forEach((p,idx)=>{
  const b=document.createElement('button');b.textContent=p.label;
  b.onclick=()=>{setDayCycle(false);goalHour=p.h;dirty=true};
  $('times').appendChild(b);
 });
}
if($('timeRange'))$('timeRange').oninput=e=>{setDayCycle(false);goalHour=null;hour=+e.target.value/60;lighting()};
if($('dayCycle'))$('dayCycle').onclick=()=>setDayCycle(!dayCycling);
function resize(){R.setPixelRatio(Math.min(Math.max(quality===2?2:1,devicePixelRatio),[2,1,2.25][quality]));R.setSize(innerWidth,innerHeight);uHaloScale.value=innerHeight*R.getPixelRatio()*.64;dirty=true}
$('quality').onclick=()=>{quality=(quality+1)%3;$('quality').textContent=['标准画质','流畅画质','高清画质'][quality];resize()};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'继续':'暂停';dirty=true};
let lens=31;
function traverse(angle){
 let first=clamp(angle,-143,143);
 mounts[0].rotation.y=first*pi/180;mounts[1].rotation.y=angle*pi/180;
 $('azimuth').value=angle;$('reading').textContent='Ⅰ '+first+'°　Ⅱ '+angle+'°';
 R.shadowMap.needsUpdate=dirty=true
}
$('azimuth').oninput=e=>traverse(+e.target.value);
$('resetGun').onclick=()=>traverse(0);
$('aftGun').onclick=()=>traverse(150);

function select(i){tracking=false;if(i>=0)$("aim").style.display=i===25?"flex":"none";document.querySelector("header").style.display=(i===-1?size<176:i!==0&&i!==4&&i!==7&&i!==8)?"none":"";buttons.forEach((b,j)=>b.classList.toggle('active',i===j));spin=i===4;dirty=true}
buttons.forEach((b,i)=>b.onclick=()=>{if(i>6&&i<13&&i!==10&&!harbor)$('port').click();select(i);let [x,y,z,a,e,w]=[[-18,14,0,-.65,.165,222],[-43.5,12,0,-.42,.235,78],[-2,25,0,-.57,.196,69],[77,10,0,2.52,.535,86],[0,14,0,az,.22,259],[-77,9,0,-.98,.43,73],[16,16,0,.16,.29,72],[0,-19,-26,-.49,.405,428],[0,-3,-28,-.04,1.26,478],[-46,10,-38,-.56,.32,101],[-32,17,0,-1.085,-.021,125],[95,11,-36,1.05,.39,94],[66,20,-85,-.42,.28,100],[-56.4,9.12,0,-2.53,.535,32],[-28.3,12.4,0,-.8,.41,34],[95,12.85,0,3.98,.45,25],[53,13,0,2.24,.53,39],[68,12,0,.82,.39,39],[20,18,0,3.04,.29,109],[-24,20.2,0,-1.570796,-.064,99],[0,20,0,0,.152,241],[-95,7.85,0,-1.03,.28,46],[-2.4,26.8,0,.017,.132,91],[-3.38,29,0,-.48,.115,49],[-9.44,20,0,-2.91,.413,65],[-38.5,10,0,0,1.505,76]][i];lens=({10:14,19:12,20:14,21:24,22:11,23:21,24:18,25:18})[i]||31;center.set(x,i<19&&(i<7||i>12)?y*.96-.6:y,z);az=a;el=e;size=w;if(spin&&paused)$('pause').click()});
let pts=new Map(),clamp=(v,l,h)=>Math.max(l,Math.min(v,h)),dist=()=>{let [a,b]=pts.values();return Math.hypot(a[0]-b[0],a[1]-b[1])};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])};
canvas.onpointerup=canvas.onpointercancel=e=>pts.delete(e.pointerId);
canvas.onpointermove=e=>{let old=pts.get(e.pointerId);if(!old)return;let d=pts.size===2?dist():0,dx=e.clientX-old[0],dy=e.clientY-old[1];pts.set(e.pointerId,[e.clientX,e.clientY]);select(-1);
 if(d)size=clamp(size*d/Math.max(1,dist()),11,1100);
 else if(e.buttons===2||e.shiftKey)center.add(V(-dx,dy,0).applyQuaternion(cam.quaternion).multiplyScalar(size/innerWidth));
 else {az-=dx*.006;el=clamp(el+dy*.005,-.12,1.54)}};
canvas.onwheel=e=>{size=clamp(size*Math.exp(clamp(e.deltaY,-200,200)*.001),11,1100);document.querySelector("header").style.display=size<215?"none":"";dirty=true};
let shadowFrame=0;
function draw(ms){
 let dt=Math.min(.05,(ms-last)/1000);if(!dirty&&(paused&&goalHour===null||dt<.008))return;last=ms;let refresh=dirty||spin;dirty=false;
 if(goalHour!==null){
  let diff=((goalHour-hour+36)%24)-12;
  if(Math.abs(diff)<.015){hour=goalHour;goalHour=null}
  else{hour=(hour+diff*Math.min(1,dt*5.5)+24)%24}
  lighting();refresh=true;
 }else if(dayCycling&&!paused){
  hour=(hour+dt*(24/120))%24;
  lighting();refresh=true;
 }
 if(touring&&!paused){cruise(dt);refresh=true}if(!paused){U.time.value+=dt;if(spin)az+=dt*.10;if(dioBeam&&dioBeam.visible)dioBeam.rotation.y+=dt*.45}
 if(tracking){let [x,z,a]=course14(U.time.value);center.set(x+7*Math.cos(a),1.42,z+49-7*Math.sin(a));az=.58+a;refresh=true}
 const ratio=innerWidth/innerHeight,w=size*Math.max(1,ratio/(size>350?1.66:1.94));
 cam.aspect=ratio;cam.fov=Math.max(lens,360/pi*Math.atan(w/(ratio*5100)));cam.updateProjectionMatrix();
 cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(w/(2*ratio*Math.tan(cam.fov*pi/360))).add(center);cam.position.y=Math.max(harbor?-12:1.45,cam.position.y);cam.lookAt(center);if(S.fog)S.fog.density=.00093*Math.min(1,370/size);
 if(!paused)for(const wave of windFlags)wave(U.time.value);
 tide.value=U.time.value;if(harbor)for(let step of harborActors)step(U.time.value);else updateSeaSmoke(U.time.value);
 const animated=!paused&&(harbor||windFlags.length>0||!harbor);
 // Update dynamic shadow map at 15Hz for moving tug/crane (saves 75% GPU shadow pass cost while staying crisp!)
 if(animated&&(++shadowFrame%4===0))R.shadowMap.needsUpdate=true;
 if(refresh||animated){
 R.getDrawingBufferSize(U.screen.value);U.useRef.value=quality===1?0:1;
 if(quality!==1){
 mirror.copy(cam);mirror.position.y*=-1;mirror.up.set(0,1,0);mirror.lookAt(center.x,-center.y,center.z);
 sea.visible=dome.visible=false;if(dioWaterWalls)dioWaterWalls.visible=false;R.clippingPlanes=[plane];R.setRenderTarget(rt);R.render(S,mirror);R.setRenderTarget(null);R.clippingPlanes=[];sea.visible=true;dome.visible=!harbor;if(dioWaterWalls)dioWaterWalls.visible=true}}
 atmos.clock.value=U.time.value;dome.position.copy(cam.position);R.render(S,cam)}
function syncHarbor(){tracking=false;
 dock.visible=harbor;dome.visible=!harbor;seaSmoke.visible=!harbor;
 if(harbor){sea.scale.set(248/6200,228/6200,1);sea.position.set(0,0,-29);sea.material.transparent=true;U.seaAlpha.value=.945;U.uCruise.value=0}
 else{sea.scale.set(1,1,1);sea.position.set(0,0,0);sea.material.transparent=false;U.seaAlpha.value=1;U.uCruise.value=1}
 $('port').textContent=harbor?'切到海上':'切到沙盘';
 document.querySelector('header div').textContent='敦刻尔克号　·　'+(harbor?'法国海军马赛军港':'海上巡航');
}
$('port').onclick=()=>{harbor=!harbor;syncHarbor();lighting();buttons[harbor?7:0].click()};
$('paint').onclick=()=>{stripes.value=1-stripes.value;$('paint').classList.toggle('active',!!stripes.value);dirty=true};
window.addEventListener('keydown',e=>{if(e.code==='KeyH')document.querySelectorAll('header,aside,nav,footer,#aim,#guide').forEach(n=>n.hidden=!n.hidden)});

let touring=false, tourTime=0;
const stops=[[0,-19,-26,-.49,.405,428],[-14,10,-4,-.82,.22,235],[-68,10,-32,-1.05,.27,138],[24,7,-47,-.38,.31,132],[64,18,-74,.22,.26,125],[86,10,-34,.92,.33,128],[22,9,1,1.02,.29,280],[0,-14,-26,.16,.48,430]];
// Smooth closed Catmull-Rom spline camera cruise (zero stop-and-go jerks!)
function catmull(p0,p1,p2,p3,t){const t2=t*t,t3=t2*t;return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)}
function cruise(dt){
 tourTime+=dt/11;const n=stops.length,i=Math.floor(tourTime)%n,t=tourTime%1;
 const p0=stops[(i-1+n)%n],p1=stops[i],p2=stops[(i+1)%n],p3=stops[(i+2)%n];
 const [x,y,z,a,e,d]=p1.map((_,k)=>catmull(p0[k],p1[k],p2[k],p3[k],t));
 center.set(x,y,z);az=a;el=e;size=d;lens=24;
}
function endCruise(){touring=false;$('sail').classList.remove('on');$('sail').textContent='▷ 巡港'}
for(let i of [7,8,9,11,12,0,1,2,3,4,5,6,10,13,14,15,16,17,18,19,20,21,22,23,24,25]){
 $('spots').add(new Option(buttons[i].textContent,i));
 buttons[i].addEventListener('click',()=>{endCruise();$('spots').value=i});
}
for(let [v,n] of [[26,'拖轮跟拍'],[27,'水下礁床'],[28,'码头水兵'],[29,'马赛老街'],[30,'灯塔岩坡'],[31,'海草与游鱼'],[32,'前舰桥基座'],[33,'艇甲板'],[34,'舰尾近景'],[35,'正艉'],[36,'舰桥俯视'],[37,'舰桥测距仪'],[38,'军港突堤'],[39,'絮库夫号潜艇'],[40,'絮库夫主炮围壳'],[41,'东岸高炮阵地']])$('spots').add(new Option(n,v));
$('spots').onchange=()=>{
 const i=+$('spots').value;if(i<26)return buttons[i].click();
 if(!harbor)$('port').click();endCruise();select(i);lens=26;
 if(i===38){center.set(-14,8,-26);size=132;az=-.62;el=.34;lens=24;return}
 if(i===39){center.set(24,4.5,-48);size=118;az=.58;el=.31;lens=24;return}
 if(i===40){center.set(27,5.8,-48);size=46;az=1.28;el=.25;lens=22;return}
 if(i===41){center.set(112,5.5,-50);size=26;az=.72;el=.38;lens=24;return}
 if(i===33){center.set(20,11,2);size=47;az=.06;el=.79;lens=24;return}
 if(i===34){center.set(94,7.5,0);size=34;az=2.38;el=.117;lens=24;return}
 if(i===36){center.set(-4,21,0);size=48;az=pi;el=1.36;lens=13;return}
 if(i===37){center.set(-1,31,0);size=29;az=-.54;el=.43;lens=13;return}
 if(i===35){center.set(94,7.5,0);size=33;az=pi/2;el=.05;lens=24;return}
 if(i===32){center.set(-6.6,12.2,6.1);size=28;az=-.21;el=.66;lens=24;return}
 if(i===29){center.set(-56,13,-82);size=61;az=-.29;el=.39;return}
 if(i===30){center.set(-112,17.4,-35);size=79;az=.77;el=.52;return}
 if(i===31){center.set(12,-11.25,79);size=14.5;az=-.09;el=.145;return}
 if(i===28){center.set(-27.55,4.92,-27.14);size=9.3;el=.195;az=.25;lens=24;return}
 tracking=i===26;size=tracking?68:48;el=tracking?.32:.105;az=0;center.set(10,-7.2,76)
};
$('home13').onclick=()=>buttons[7].click();
$('sail').onclick=()=>{if(touring)return endCruise();buttons[7].click();if(paused)$('pause').click();touring=true;tourTime=0;$('sail').classList.add('on');$('sail').textContent='Ⅱ  停镜'};
for(let evt of ['pointerdown','wheel'])canvas.addEventListener(evt,endCruise);

$('paint').classList.add('active');harbor=true;syncHarbor();window.onresize=resize;lighting();resize();R.setAnimationLoop(draw);buttons[7].click();

