// 主人公の部品22種の形を書き出す。使い方は gen.mjs と同じで、できたメッシュは `node pack.mjs hero.bin` にかける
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
const take=(file,name)=>{const s=fs.readFileSync(L+file+'.part.txt','utf8');const m=s.match(new RegExp(`  (${name} = sculpt\\(\\[[\\s\\S]*?\\n  \\], [^\\n]*\\))`));if(!m)throw file+name;return m[1]};
// 主人公の部品。住人より体が長く (腰430・首790)、頭は同じ大きさのまま。足もとが原点
const PAIR={pair:'true'},ON={on_surface:'0'},PON={pair:'true',on_surface:'0'};
// ---- 頭
const SK=sc([ball([0,2,154],[322,298,306]),ball([0,-34,84],[212,196,146],{blend:46}),limb([[0,6,40],[0,6,-14]],64),ball([0,-152,112],[22,25,21],{blend:12})],11,3.4);
part('h_skull',{skull:SK});
part('h_cheeks',{skull:SK,cheeks:sc([ball([97,-108,90],[44,14,24],{turn:[0,0,41],pair:'true'})],1,3.5)});
part('h_eyes',{skull:SK,eyes:sc([ball([61,-135,137],[38,22,55],{turn:[0,0,20],pair:'true'}),limb([[40,-146,148],[60,-141,164],[86,-124,155]],[6,9,6],PON)],1,2.6),iris:sc([ball([61,-140,131],[28,19,36],{turn:[0,0,20],pair:'true'})],.6,2.2),pupil:sc([ball([61,-145,133],[14,14,21],{turn:[0,0,20],pair:'true'})],.5,2),glints:sc([ball([55,-150,148],[13,8,15]),ball([-67,-147,148],[13,8,15]),ball([69,-147,122],[7,6,8]),ball([-54,-151,122],[7,6,8])],.5,1.8)});
part('h_eyes2',{skull:SK,eyes:sc([limb([[40,-146,128],[61,-138,145],[84,-124,130]],[6,9,6],PON)],1,2.5)});
part('h_brow',{skull:SK,brows:sc([limb([[38,-146,186],[62,-138,195],[88,-122,187]],[8,11,6],PON)],1,2.8)});
part('h_m1',{skull:SK,mouth:sc([limb([[-22,-150,84],[-9,-152,77],[9,-152,77],[22,-150,84]],[4.5,7.5,7.5,4.5],ON)],1,2.2)});
part('h_m2',{skull:SK,mouth:sc([group([ball([0,-138,86],[46,22,44],ON),cut(box(90,60,40,[0,-140,106]))])],1,2.4)});
part('h_m3',{skull:SK,mouth:sc([ball([0,-140,78],[17,12,19],ON)],1,2.2)});
// ---- 新しい帽子
part('t_wizard',{hat:sc([`slab(ellipse(560 mm, 520 mm), 18 mm, on: xy, round: 14 mm, turn: [-6 deg, 0, 0], at: [0, 10 mm, 256 mm])`,limb([[0,14,266],[0,18,360],[12,34,452],[44,66,520],[96,82,540]],[[328,304,40],226,136,72,22])],16),band:sc([limb(ring(166,153,284,{y:14,tilt:6}),[[18,18,44]])],2,5),star:sc([ball([-40,-128,372],[34,14,34],ON),ball([54,-92,420],[24,12,24],ON),ball([0,-154,286],[40,26,40])],1,4)});
part('t_crown',{hat:sc([limb(ring(118,108,330,{y:8}),[[16,16,50]]),...Array.from({length:7},(_,i)=>{const a=i/7*6.283;return limb([[118*Math.sin(a),8-108*Math.cos(a),340],[126*Math.sin(a),8-116*Math.cos(a),392]],[[34,20,40],10])})],4,4.5),star:sc([ball([0,-108,334],[26,16,28])],1,3)});
// ---- 胴 (m: まっすぐ、f: 腰が細くすそが広い)
for(const [t,w] of [['m',{hem:[246,204],hz:402,wa:[178,146],ch:[206,164],sh:88,rx:92,ry:76}],['f',{hem:[294,250],hz:380,wa:[154,128],ch:[188,156],sh:78,rx:80,ry:67}]]){
 const W=(a,h=30)=>[...a,h],tun=sc([limb([[0,0,w.hz],[0,0,470],[0,0,548],[0,0,652],[0,0,732]],[W(w.hem),W([(w.hem[0]+w.wa[0])/2-4,(w.hem[1]+w.wa[1])/2-3]),W(w.wa),W(w.ch),[132,114,46]]),limb([[-w.sh,0,722],[w.sh,0,722]],80,{blend:22})],14,5.5);
 part('hb_'+t,{tunic:tun,neck_skin:sc([limb([[0,2,742],[0,4,800]],66)],2),hem:sc([ringL(w.hem[0]/2-1,w.hem[1]/2-1,w.hz-8,17,{n:20})],2,4.5),placket:sc([limb([[0,-70,744],[0,-84,690],[0,-84,612]],[[40,14,20],[34,14,24],[14,10,12]],ON)],2,4),lace:sc([714,686,658].flatMap(z=>[limb([[-15,-86,z],[15,-86,z-13]],6,ON),limb([[15,-86,z],[-15,-86,z-13]],6,ON)]),1,3),belt:sc([ringL(w.rx,w.ry,546,[15,15,30],{n:18})],2,4.5),buckle:sc([group([ball([0,-w.ry-4,546],[44,18,40]),cut(ball([0,-w.ry-14,546],[22,20,20]))])],1.5,3),hipP:sc([limb([[0,0,406],[0,0,440]],[[200,160,60]])],4)});
 part('hs_'+t,{tunic:tun,strap:sc([limb([[-58,-56,734],[-18,-88,660],[62,-80,548],[112,-50,466],[112,56,466],[58,88,560],[-18,84,660],[-60,52,734],[-66,0,750],[-58,-56,734]],17,ON)],2,4.5),satchel:sc([box(116,92,50,[t==='f'?104:98,104,448],'xz',{corner:22,turn:[0,0,40]})],9,4.5),flap:sc([box(124,48,60,[t==='f'?104:98,104,474],'xz',{corner:19,turn:[0,0,40]})],5,4.5),buckle:sc([ball([t==='f'?124:118,130,452],[22,22,24])],1,3.5)});
}
part('h_scarf',{scarf:sc([limb(ring(76,68,768,{tilt:-6}),[[46,46,52]]),limb([[46,-66,756],[60,-98,704],[64,-102,636],[60,-98,596]],[[42,28,38],[50,20,40],[58,16,40],[62,12,20]])],8,4.5)});
part('h_tail',{scarf:sc([limb([[-20,72,768],[-38,116,706],[-54,140,622],[-62,146,556]],[[48,34,42],[58,24,44],[68,18,44],[74,14,22]])],8,4.5)});
// ---- 上に重ねる防具 (布や板を重ねた、丸くやわらかい形)
part('hg_guard',{vest:sc([group([limb([[0,0,574],[0,0,648],[0,0,722]],[[212,180,30],[236,196,30],[186,160,40]]),cut(limb([[0,-20,790],[0,-20,752]],[130,120])),cut(ball([128,0,716],[92,112,130],PAIR))],{blend:5})],4,5),trim:sc([ringL(105,89,566,[13,13,18],{n:20}),limb([[0,-100,716],[0,-106,650],[0,-98,572]],[[16,10,20]],ON)],2,4)});
part('hg_cap',{vest:sc([group([ball([6,0,4],[108,106,92]),cut(box(200,200,80,[0,0,-52]))])],5,4.5),trim:sc([limb(Array.from({length:17},(_,i)=>{const a=i/16*6.283;return[6+51*Math.sin(a),50*Math.cos(a),-12]}),10)],2,4)});
part('hg_fur',{coat:sc([group([limb([[0,0,540],[0,0,630],[0,0,716],[0,0,756]],[[342,262,24],[324,244,40],[262,190,50],[138,130,30]]),limb([[-96,0,712],[96,0,712]],100,{blend:24}),cut(box(500,400,300,[0,0,345]))])],10,5),fur:sc([...Array.from({length:12},(_,i)=>{const a=i/12*6.283;return ball([78*Math.sin(a),-70*Math.cos(a),754+(i%2)*5],[56,56,50])}),...Array.from({length:24},(_,i)=>{const a=i/24*6.283;return ball([168*Math.sin(a),-128*Math.cos(a),544+(i%2)*5],[50,46,42])})],7,5)});
part('hh_spiky',{hair:take('hero_head','hair').replace(/detail: [\d.]+ mm/,'detail: 3.6 mm')});
// ---- 腕と脚。腕はまっすぐ下ろした形 (肩・腰が原点)
part('ha',{sleeve:sc([limb([[0,0,0],[8,0,-108],[12,-5,-204]],[78,64,68])],8,5),cuff:sc([limb([[12,-6,-206],[13,-7,-222]],[76,77])],3,4),hand:sc([limb([[13,-6,-226],[14,-8,-246]],[44,46]),ball([16,-8,-262],[42,60,54]),...[-29,-12,5,20].map((y,i)=>limb([[22,y,-272],[21,y,-298+(i===3?6:i===0?3:0)],[7,y,-305+(i===3?7:i===0?3:0)]],[19,18,16],{blend:2.5})),limb([[8,-28,-250],[0,-42,-272],[1,-40,-288]],[23,19,16],{blend:5})],5,3)});
part('hl',{leg:sc([limb([[0,0,0],[0,2,-150],[0,2,-262]],[98,80,76])],6,5.5),cuff:sc([limb([[0,2,-250],[0,2,-268]],[[96,94,30]])],3,4.5),boot:sc([limb([[0,2,-262],[0,4,-340],[0,2,-384]],[84,76,80]),ball([3,-26,-392],[92,154,72])],14,5),strap:sc([limb(Array.from({length:13},(_,i)=>{const a=i/12*6.283;return[42*Math.sin(a),2+42*Math.cos(a),-338]}),[[9,9,18]])],1.5,4),sole:sc([`slab(ellipse(98 mm, 162 mm), 20 mm, on: xy, round: 7 mm, at: [3 mm, -25 mm, -420 mm])`],2,4.5)});
const asm=files.map((f,i)=>`  use ${f} = part("${f}.part")\n  frame f${i} = place(origin: [${i*900} mm, 0, 0], z: [0, 0, 1], x: [1, 0, 0])\n  joint j${i} = fixed(f${i}, ${f}.o, same_way: true)`);
const K=4,size=Math.ceil(files.length/K);for(let k=0;k<K;k++){fs.rmSync('p'+k,{recursive:true,force:true});fs.mkdirSync(`p${k}/project`,{recursive:true});const F=files.filter((_,i)=>i%K===k);F.forEach(f=>fs.copyFileSync(D+f+'.part.txt',`p${k}/project/${f}.part.txt`));fs.writeFileSync(`p${k}/project/main.asm.txt`,`partdown 3\nassembly "lib" {\n${F.map(f=>asm[files.indexOf(f)]).join('\n')}\n}\n`);fs.writeFileSync(`p${k}/project/manifest.txt`,fs.readFileSync(L+'manifest.txt'));fs.writeFileSync(`p${k}/project/design.json`,fs.readFileSync(L+'design.json'))}
console.log(files.length);
