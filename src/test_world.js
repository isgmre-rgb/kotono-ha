import * as T from 'three'; import {buildWorld,H} from './world.js';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(innerWidth,innerHeight); r.shadowMap.enabled=true; r.shadowMap.type=T.PCFSoftShadowMap; document.body.appendChild(r.domElement);
const s=new T.Scene(); s.fog=new T.Fog('#cfe8ee',50,200); s.add(new T.HemisphereLight('#fff6e8','#88a0a8',1.5)); const d=new T.DirectionalLight('#fff0d0',2.5); d.position.set(30,50,25); d.castShadow=true; Object.assign(d.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:200}); d.shadow.mapSize.set(4096,4096); d.shadow.normalBias=.05; s.add(d);
const t0=performance.now(); const W=buildWorld(s,1); W.sky.uniforms.a.value.set('#4fa3e0'); W.sky.uniforms.b.value.set('#d4eef0'); W.tick(3,.1); console.log(performance.now()-t0);
const c=new T.PerspectiveCamera(48,innerWidth/innerHeight,.1,600);
window.cam=(x,y,z,a,b,e)=>{c.position.set(x,y,z);c.lookAt(a,b,e);r.render(s,c);return JSON.stringify(r.info.render)};
cam(0,62,72,0,0,4);
