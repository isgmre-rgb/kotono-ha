import * as T from 'three'; import {Char,Moya} from './chars.js'; import {CAST} from './cast.js';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(1500,900); document.body.appendChild(r.domElement);
const s=new T.Scene(); s.background=new T.Color('#a8d8c8'); s.add(new T.HemisphereLight('#fff6e8','#88a0c0',1.6)); const d=new T.DirectionalLight('#fff2d8',2.6); d.position.set(3,5,6); s.add(d);
const c=new T.PerspectiveCamera(26,1500/900,.1,60); c.position.set(0,2.2,11.5); c.lookAt(0,1.35,0);
const L=[...Object.values(CAST).map(o=>new Char(o))]; L.forEach((k,i)=>{k.root.position.set((i%6-2.5)*1.45,i<6?1.75:0,i<6?0:1);k.root.rotation.y=(i%3-1)*.35+(i==1?2.6:0);s.add(k.root);k.emote(['normal','happy','wow','sad','angry','smile','talk'][i%7],99);for(let j=0;j<20;j++)k.update(.05)});
['small','dusk','thorn','boss'].forEach((k,i)=>{const m=new Moya(k);if(k=='boss')m.root.scale.setScalar(1.6);m.root.position.set(1.2+i*1,-.1,2);s.add(m.root);m.update(.01)});
r.render(s,c); document.title='ok';
