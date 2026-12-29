// 物語の人の衣装の部品4種 (きのこの帽子、マント、胸当てつき前掛け、ターバン) の形を書き出す。使い方は gen.mjs と同じで、できたメッシュは `node pack.mjs npc.bin` にかける
import fs from 'fs';
const L='../live/',D='src/project/';fs.rmSync('src',{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});
const n=v=>`${+(+v).toFixed(1)} mm`,p=a=>Array.isArray(a)?`[${a.map(n).join(', ')}]`:n(a),ds=d=>Array.isArray(d)&&Array.isArray(d[0])||Array.isArray(d)&&d.ls?`[${d.map(p).join(', ')}]`:p(d);
const opt=(o={})=>Object.entries(o).map(([k,v])=>`, ${k}: ${typeof v==='number'?n(v):Array.isArray(v)?(k==='turn'?`[${v.map(x=>x+' deg').join(', ')}]`:p(v)):v}`).join('');
const ball=(a,d,o)=>`ball(${p(a)}, d: ${p(d)}${opt(o)})`;
const limb=(pts,d,o)=>`limb([${pts.map(p).join(', ')}], d: ${typeof d==='number'?n(d):`[${d.map(p).join(', ')}]`}${opt(o)})`;
const box=(w,h,t,at,on='xz',o)=>`slab(rect(${n(w)}, ${n(h)}${o?.corner?`, corner: ${n(o.corner)}`:''}), ${n(t)}, on: ${on}, at: ${p(at)}${o?.turn?`, turn: [${o.turn.map(x=>x+' deg').join(', ')}]`:''}${o?.round?`, round: ${n(o.round)}`:''})`;
const cut=s=>`cut(${s})`,keep=s=>`keep(${s})`,group=(s,o)=>`group([${s.join(', ')}]${opt(o)})`;
const sc=(s,b=8,d=6)=>({s,b,d});
const ring=(rx,ry,z,o={})=>{const N=o.n||16,r=[];for(let i=0;i<=N;i++){const a=i/N*Math.PI*2;r.push([rx*Math.sin(a),(o.y||0)-ry*Math.cos(a),z+(o.tilt||0)*Math.cos(a)])}return r};
const files=[];
const part=(f,feats)=>{let s=`partdown 3\npart "${f}" {\n  material "PLA"\n`;for(const k in feats){const v=feats[k];s+=typeof v==='string'?`  ${v}\n`:`  ${k} = sculpt([\n    ${v.s.join(',\n    ')}\n  ], blend: ${n(v.b)}, detail: ${n(v.d)})\n`}
 fs.writeFileSync(D+f+'.part.txt',s+`  frame o = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])\n}\n`);files.push(f)};
const ringL=(rx,ry,z,d,o)=>limb(ring(rx,ry,z,o),typeof d==='number'?d:[d]);
part('t_mush',{hat:sc([group([ball([0,14,262],[520,480,300]),cut(box(700,300,700,[0,0,108]))]),limb(ring(212,196,262,{y:14}),[[60,60,40]])],14),band:sc([[0,-150,372],[-130,-120,330],[128,-128,326],[-60,40,408],[84,20,402],[-190,40,310],[192,40,308],[-110,160,350],[110,164,346],[0,214,322]].map(q=>ball(q,[64,64,50],{on_surface:'0'})),2,5)});
part('x_cape',{gear:sc([group([limb([[0,58,150],[0,52,300],[0,38,450],[0,16,575],[0,6,612]],[[312,176,30],[284,166,30],[250,168,30],[214,156,40],[140,130,40]]),cut(box(700,900,300,[0,-140,350])),...[-96,-32,32,96].map(x=>cut(limb([[x,170,120],[x*.9,160,300],[x*.6,140,430]],[[22,30,30],[16,26,30],[3,4,30]])))])],9,6),edge:sc([limb(ring(62,56,612,{y:4}),[[26,26,34]])],4,5),buckle:sc([ball([0,-56,606],[34,20,34])],1,4)});
part('x_bib',{gear:sc([group([limb([[0,0,235],[0,0,335],[0,0,430],[0,0,540]],[[300,258,20],[288,250,20],[246,214,20],[226,196,20]]),cut(box(700,1000,300,[0,150,300])),keep(group([box(224,240,500,[0,-100,335],'xz',{corner:30}),box(140,200,500,[0,-100,460],'xz',{corner:20})]))])],3,5),string:sc([ringL(120,104,440,[14,14,22]),limb([[56,-88,540],[60,-66,600],[56,0,628],[50,66,600],[20,98,520],[0,104,446]],[[20,12,14]],{pair:'true'})],2,5),pocket:sc([box(90,60,14,[0,-122,330],'xz',{corner:14,round:5})],2,4)});
part('t_turban',{hat:sc([group([ball([0,20,232],[392,364,270]),cut(box(700,240,700,[0,0,90],'xz',{turn:[-8,0,0]}))]),limb([[-150,-70,214],[-60,-164,262],[70,-150,316],[160,-40,330]],[60,76,76,50]),limb([[150,-70,214],[60,-164,262],[-70,-150,316],[-160,-40,330]],[60,76,76,50])],7),badge:sc([ball([0,-196,270],[40,26,48])],1,4)});
const asm=files.map((f,i)=>`  use ${f} = part("${f}.part")\n  frame f${i} = place(origin: [${i*900} mm, 0, 0], z: [0, 0, 1], x: [1, 0, 0])\n  joint j${i} = fixed(f${i}, ${f}.o, same_way: true)`);
const K=4,size=Math.ceil(files.length/K);for(let k=0;k<K;k++){fs.rmSync('p'+k,{recursive:true,force:true});fs.mkdirSync(`p${k}/project`,{recursive:true});const F=files.filter((_,i)=>i%K===k);F.forEach(f=>fs.copyFileSync(D+f+'.part.txt',`p${k}/project/${f}.part.txt`));fs.writeFileSync(`p${k}/project/main.asm.txt`,`partdown 3\nassembly "lib" {\n${F.map(f=>asm[files.indexOf(f)]).join('\n')}\n}\n`);fs.writeFileSync(`p${k}/project/manifest.txt`,fs.readFileSync(L+'manifest.txt'));fs.writeFileSync(`p${k}/project/design.json`,fs.readFileSync(L+'design.json'))}
console.log(files.length);
