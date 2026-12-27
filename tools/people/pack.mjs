// p0.json〜p3.json を軽くして people.bin にまとめる。meshoptimizer が必要。できた people.bin を src/ に置く
import fs from 'fs';import {MeshoptSimplifier as S} from 'meshoptimizer';await S.ready;
export const SLOT=['skin','cheek','eye','white','hair','mouth','a','b','c','d','p','shoe','sole','hat','band','metal','brow'];
const G={skull:'skin',ears:'skin',cheeks:'cheek',freckle:'cheek',eyes:'eye',glints:'white',lash:'eye',brows:'brow',mouth:'mouth',beard:'hair',moustache:'hair',rim:'metal',hair:'hair',ribbons:'band',hat_band:'band',hat:'hat',hat_ribbon:'band',leaf_pin:'band',fold:'band',pom:'band',flower:'hat',leaf:'band',band:'band',badge:'metal',lamp:'metal',
 tunic:'a',trim:'b',belt:'d',buckle:'metal',shirt:'a',overalls:'p',straps:'p',buttons:'metal',pocket:'p',dress:'a',neck_skin:'skin',hem:'b',apron:'b',sash:'c',collar:'b',sweater:'a',stripe:'b',hipP:'p',vest:'c',robe:'a',coat:'a',line:'b',blouse:'b',skirt:'c',obi:'c',tee:"a",mark:'c',epaulet:'metal',
 scarf:'c',neckerchief:'c',strap:'d',satchel:'d',flap:'d',tie:'c',pack:'d',shawl:'c',edge:'b',string:'d',sleeve:'a',cuff:'b',hand:'skin',leg:'p',boot:'shoe',sole:'sole',skin:'skin'};
const O={'b_tee.mark':'a', 'b_skirt.collar':'a','b_child.flower':'c','l_sock.cuff':'white','l_boot.cuff':'d','l_farm.cuff':'c','b_overall.straps':'p','x_apron.apron':'b','b_robe.collar':'b'};
const DROP={face:['skull'],brow2:['skull'],mouth2:['skull'],mouth3:['skull'],eyes2:['skull'],lash:['skull'],freckle:['skull'],beard:['skull'],stache:['skull'],goatee:['skull'],longbeard:['skull'],x_satchel:['tunic']};
const dec=(s,T)=>{const b=Buffer.from(s,'base64');return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const parts={},P=[],N=[],C=[],I=[];let tv=0,ti=0;
const emit=(name,g,e)=>{const n=g.s.length,at=new Float32Array(n*4),pos=new Float32Array(g.p),idx=new Uint32Array(g.i);for(let i=0;i<n;i++){at[i*4]=g.n[i*3];at[i*4+1]=g.n[i*3+1];at[i*4+2]=g.n[i*3+2];at[i*4+3]=g.s[i]}
 const run=(ix,err,w)=>S.simplifyWithAttributes(ix,pos,3,at,4,[w,w,w,1],null,0,err,['ErrorAbsolute'])[0];
 const fine=/face|mouth|eyes2|brow|lash|freckle|glasses|goatee|stache/.test(name),hi=run(idx,fine?1:e,fine?.3:.55),lo=run(hi,fine?2.6:13,.6);
 const m=new Map(),rm=ix=>Array.from(ix,v=>{let j=m.get(v);if(j===undefined){j=m.size;m.set(v,j)}return j}),A=rm(hi),B=rm(lo);
 for(const v of m.keys()){for(let k=0;k<3;k++){P.push(Math.round(pos[v*3+k]*10));}const l=Math.hypot(g.n[v*3],g.n[v*3+1],g.n[v*3+2])||1;for(let k=0;k<3;k++)N.push(Math.round(g.n[v*3+k]/l*127));C.push(g.s[v])}
 parts[name]=[tv,m.size,ti,A.length,ti+A.length,B.length];tv+=m.size;I.push(...A,...B);ti+=A.length+B.length;return[A.length/3,B.length/3]};
const stat=[];for(let k=0;k<4;k++){const J=JSON.parse(fs.readFileSync(`p${k}.json`));for(const o of J.bodies){const name=o.id.replace(/.*[#.]/,''),s=J.shapes[o.shape],pp=dec(s.positions,Float32Array),nn=dec(s.normals,Float32Array),ii=dec(s.indices,Uint32Array);
 const grab=pick=>{const g={p:[],n:[],s:[],i:[]},m=new Map();s.faces.forEach((f,fi)=>{const ft=o.faces[fi].features[0];if(DROP[name]?.includes(ft)||!pick(ft))return;const sl=SLOT.indexOf(O[name+'.'+ft]||(ft==='collar'&&name==='b_coat'?'c':G[ft]));if(sl<0)throw name+ft;for(let i=f.first*3;i<(f.first+f.count)*3;i++){const v=ii[i],K=v+':'+fi;let j=m.get(K);if(j===undefined){j=g.s.length;m.set(K,j);g.p.push(pp[v*3],pp[v*3+2],-pp[v*3+1]);g.n.push(nn[v*3],nn[v*3+2],-nn[v*3+1]);g.s.push(sl)}g.i.push(j)}});return g};
 if(name==='face'){for(const f of['cheeks','brows','mouth'])stat.push([f,...emit(f,grab(q=>q===f),1)]);stat.push(['eyes',...emit('eyes',grab(q=>q==='eyes'||q==='glints'),1)])}else stat.push([name,...emit(name,grab(()=>true),name==='h_afro'?7:name[0]==='h'?2.6:1.9)])}}
const head=Buffer.from(JSON.stringify({nv:tv,ni:ti,parts}));const pad=(4-head.length%4)%4,H=Buffer.alloc(4);H.writeUInt32LE(head.length+pad);
const b=a=>Buffer.from(a.buffer);fs.writeFileSync('people.bin',Buffer.concat([H,head,Buffer.alloc(pad,32),b(new Int16Array(P)),b(new Uint16Array(I)),b(new Int8Array(N)),b(new Uint8Array(C))]));
console.log(stat.map(s=>s.join(':')).join('  '),fs.statSync('people.bin').size/1024|0,'KB');
