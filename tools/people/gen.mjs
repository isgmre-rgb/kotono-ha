// 住人の部品80種の形を Partdown の下書きとして p0〜p3 に書き出す。3D Builds の道具でメッシュ p0.json〜p3.json に変換し、pack.mjs にかける（../live/ には「ことのは島の住人」の manifest.txt と design.json を置く）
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
// 既存4人の部品を機能ごとに抜き出す
const take=(file,name)=>{const s=fs.readFileSync(L+file+'.part.txt','utf8');const m=s.match(new RegExp(`  (${name} = sculpt\\(\\[[\\s\\S]*?\\n  \\], [^\\n]*\\))`));if(!m)throw file+name;return m[1]};
const T=(f,file,names)=>part(f,Object.fromEntries(names.map(k=>[k,take(file,k)])));
const SK=take('hero_head','skull');
// ---- 頭
part('skull',{skull:take('girl_head','skull'),ears:sc([ball([163,6,128],[34,52,66],{pair:'true'})],4)});
T('face','girl_head',['skull','cheeks','eyes','glints','brows','mouth']);
T('brow2','farmer_head',['skull','brows']);
part('mouth2',{skull:SK,mouth:sc([ball([0,-150,82],[44,18,26])],1,3)});
part('mouth3',{skull:SK,mouth:sc([ball([0,-151,84],[18,14,16])],1,3)});
part('eyes2',{skull:SK,eyes:sc([limb([[42,-146,130],[62,-138,146],[84,-124,130]],[6,10,6],{pair:'true',on_surface:'0'})],1,3)});
part('lash',{skull:SK,lash:sc([limb([[78,-128,166],[90,-120,160],[102,-112,168]],[9,9,4],{pair:'true',on_surface:'0'})],1,3)});
part('freckle',{skull:SK,freckle:sc([[34,108],[50,100],[44,114]].map(([x,z])=>ball([x,-146,z],[8,8,8],{pair:'true',on_surface:'0'})),.5,2.5)});
T('beard','farmer_head',['skull','beard','moustache']);
part('stache',{skull:SK,moustache:sc([limb([[0,-160,102],[30,-158,98],[62,-138,106]],[24,26,8],{pair:'true'})],5,4)});
part('goatee',{skull:SK,beard:sc([limb([[-52,-128,52],[0,-148,42],[52,-128,52]],[16,48,16]),limb([[0,-138,36],[0,-140,4]],[50,16])],8,5)});
part('longbeard',{skull:SK,beard:sc([limb([[-148,-40,110],[-112,-108,48],[0,-146,40],[112,-108,48],[148,-40,110]],[34,70,88,70,34]),limb([[0,-130,20],[0,-150,-70],[0,-140,-170]],[[170,100,110],[130,70,100],[20,20,30]])],20,6),moustache:sc([limb([[0,-164,102],[36,-162,94],[80,-140,70]],[26,30,10],{pair:'true'})],5,4)});
part('glasses',{rim:sc([limb(Array.from({length:17},(_,i)=>{const a=i/16*Math.PI*2;return[64+37*Math.sin(a),-165+(64+37*Math.sin(a)-64)*.42,136+38*Math.cos(a)]}),8,{pair:'true'}),limb([[-27,-181,142],[0,-184,148],[27,-181,142]],7),limb([[101,-149,142],[160,-70,144],[176,10,140]],7,{pair:'true'})],1,3.5)});
// ---- 髪
const FACE=cut(ball([0,-178,98],[300,236,262])),CAP=(d=[358,326,336])=>group([ball([0,14,166],d),FACE]);
const bang=(x,w=56)=>limb([[x*.5,-90,280],[x,-140+Math.abs(x)*.22,236],[x*1.12,-156+Math.abs(x)*.32,190]],[76,w,24]);
const hair=(f,s,b=8,d=6.5)=>part('h_'+f,{hair:sc(s,b,d)});
T('h_spiky','hero_head',['hair']);T('h_part','baker_head',['hair']);T('h_braids','girl_head',['hair']);T('h_bald','farmer_head',['hair']);
part('braidtie',{ribbons:sc([ball([180,86,-40],[50,50,20],{pair:'true'})],2,5)});
hair('bob',[CAP(),...[-100,-52,0,52,100].map(x=>bang(x)),limb([[140,-30,220],[172,-10,130],[158,-26,46]],[90,90,60],{pair:'true'}),limb([[-120,90,90],[0,140,60],[120,90,90]],[110,120,110])],12);
hair('long',[CAP(),...[-90,-40].map(x=>bang(x)),limb([[10,-90,290],[84,-130,240],[134,-100,170]],[80,66,20]),limb([[140,-20,210],[168,10,100],[150,44,-40]],[80,70,40],{pair:'true'}),limb([[0,110,160],[0,140,20],[0,136,-120]],[[290,130,160],[290,100,160],[240,60,90]])],12);
hair('pony',[CAP(),limb([[0,-90,300],[-70,-128,250],[-130,-90,180]],[80,64,20]),limb([[0,-90,300],[70,-128,250],[130,-90,180]],[80,64,20]),limb([[0,150,250],[0,226,250],[0,258,160],[0,222,30]],[70,92,100,14])],8);
hair('afro',[group([ball([0,20,190],[452,412,412]),cut(ball([0,-210,92],[330,300,270])),`raise(ball([0, 20 mm, 190 mm], d: 600 mm), by: 12 mm, rough: 46 mm)`])],6,8);
hair('buzz',[group([ball([0,10,160],[344,312,322]),cut(ball([0,-170,100],[316,230,250]))])],4);
hair('side',[CAP(),limb([[90,-80,290],[0,-138,262],[-112,-118,206]],[90,84,24]),limb([[90,-80,290],[110,-118,240],[140,-80,176]],[80,56,18]),limb([[60,-60,310],[-60,-80,310],[-150,-30,250]],[80,70,30])],10);
hair('tails',[CAP(),...[-90,-45,0,45,90].map(x=>bang(x,50)),ball([178,50,206],[70,70,70],{pair:'true'}),limb([[190,54,200],[236,70,130],[226,66,10]],[60,96,12],{pair:'true'})],8);
part('tailtie',{ribbons:sc([ball([188,52,206],[30,62,62],{pair:'true'})],2,5)});
hair('buns',[CAP(),limb([[0,-90,300],[-74,-130,244],[-122,-104,186]],[70,60,18]),limb([[0,-90,300],[74,-130,244],[122,-104,186]],[70,60,18]),ball([110,20,322],[120,116,112],{pair:'true',blend:4})],8);
hair('topknot',[CAP(),ball([0,40,352],[96,96,84],{blend:4}),limb([[-60,-120,262],[0,-134,266],[60,-120,262]],[50,56,50])],8);
hair('wavy',[CAP(),limb([[20,-90,290],[-70,-138,240],[-134,-108,170]],[80,72,24]),limb([[20,-90,290],[92,-124,238],[136,-100,170]],[80,66,22]),limb([[150,-30,190],[190,0,110],[160,20,40],[196,30,-30],[170,26,-90]],[80,80,72,60,14],{pair:'true'}),limb([[0,120,140],[0,160,40],[0,140,-70]],[[280,120,140],[270,90,120],[180,50,60]]),limb([[80,140,100],[110,164,20],[80,150,-60],[104,150,-100]],[80,80,66,12],{pair:'true'})],10);
hair('bowl',[group([ball([0,14,166],[376,346,346]),cut(box(320,210,300,[0,-190,78])),cut(box(600,200,600,[0,0,-20]))])],10);
hair('curly',[CAP([340,310,320]),...Array.from({length:34},(_,i)=>{const t=Math.acos(1-1.25*(i+.5)/34),a=i*2.4,x=168*Math.sin(t)*Math.sin(a),y=14-152*Math.sin(t)*Math.cos(a),z=166+158*Math.cos(t);return y<-60&&z<205?null:ball([x,y,z],78)}).filter(Boolean)],9,7);
hair('quiff',[group([ball([0,10,162],[348,316,326]),cut(ball([0,-170,100],[316,230,250]))]),limb([[0,20,320],[10,-110,336],[30,-168,300]],[[170,110,70],[180,90,90],[90,30,40]])],14);
hair('sidebraid',[CAP(),limb([[60,-90,300],[-40,-140,250],[-126,-108,180]],[80,76,24]),limb([[60,-90,300],[110,-116,240],[140,-86,170]],[70,56,18]),ball([150,20,90],80),ball([164,-30,46],72,{blend:4}),ball([160,-76,4],66,{blend:4}),ball([150,-104,-40],58,{blend:4}),limb([[146,-114,-76],[142,-116,-108]],[44,10],{blend:4})],9);
// ---- 帽子
T('t_chef','baker_head',['hat_band','hat']);T('t_straw','farmer_head',['hat','hat_ribbon']);T('t_leaf','hero_head',['leaf_pin']);part('t_bow',{hat:take('girl_head','ribbons').replace(/^ribbons/,'hat').replace(/\n[^\n]*pair: true\),(?=\n    limb)/,'')});
part('t_beret',{hat:sc([ball([-24,14,306],[400,370,110],{turn:[0,-9,0]}),ball([-20,14,366],[22,22,34])],10)});
part('t_knit',{hat:sc([group([ball([0,14,200],[378,348,330]),cut(box(600,200,600,[0,0,150]))])],4),fold:sc([limb(ring(178,164,262,{y:14,tilt:8}),[[28,28,62]])],4,6),pom:sc([ball([0,16,380],72)],2,6)});
part('t_flower',{leaf:sc([limb(ring(166,154,262,{y:10,tilt:16}),20)],2,5),flower:sc(Array.from({length:11},(_,i)=>{const a=i/11*6.283;return ball([172*Math.sin(a),10-160*Math.cos(a),264+16*Math.cos(a)],[50,50,46])}),2,5.5)});
part('t_cap',{hat:sc([group([ball([0,14,214],[376,346,290]),cut(box(600,220,600,[0,0,140]))]),group([ball([0,-150,250],[290,200,30],{turn:[14,0,0]})])],8),band:sc([limb(ring(180,166,256,{y:14}),[[20,20,34]])],2,5)});
part('t_captain',{hat:sc([ball([0,8,322],[430,400,96])],8),band:sc([limb(ring(168,155,272,{y:12}),[[36,36,60]]),ball([0,-168,256],[270,130,20],{turn:[18,0,0]})],4,6),badge:sc([ball([0,-176,286],[40,20,40])],1,4)});
part('t_bandana',{hat:sc([group([ball([0,14,170],[378,346,350]),cut(box(700,220,700,[0,0,122],'xz',{turn:[-14,0,0]}))]),ball([0,190,212],56),limb([[0,196,206],[40,216,150],[54,214,100]],[40,40,16]),limb([[0,196,206],[-34,216,156],[-40,214,112]],[40,40,16])],8)});
part('t_sun',{hat:sc([`slab(ellipse(620 mm, 580 mm), 18 mm, on: xy, round: 14 mm, turn: [-6 deg, 0, 0], at: [0, 10 mm, 250 mm])`,group([ball([0,14,250],[330,306,220]),cut(box(700,300,700,[0,0,90]))])],16),band:sc([limb(ring(166,154,276,{y:14,tilt:14}),[[18,18,46]])],2,5)});
part('t_bowler',{hat:sc([`slab(ellipse(440 mm, 410 mm), 22 mm, on: xy, round: 18 mm, at: [0, 10 mm, 258 mm])`,group([ball([0,14,264],[330,306,250]),cut(box(700,300,700,[0,0,100]))])],10),band:sc([limb(ring(166,154,286,{y:14}),[[16,16,40]])],2,5)});
part('t_helmet',{hat:sc([group([ball([0,14,206],[386,356,310]),cut(box(700,200,700,[0,0,134]))]),limb(ring(190,176,240,{y:12}),[[34,34,18]]),limb([[0,-150,300],[0,14,368],[0,180,290]],[[40,24,24]])],6),lamp:sc([ball([0,-172,284],[70,50,70])],2,5)});
// ---- 胴
const ringL=(rx,ry,z,d,o)=>limb(ring(rx,ry,z,o),typeof d==='number'?d:[d]);
const torso=(b=262,o={})=>[limb([[0,0,335],[0,0,430],[0,0,530],[0,0,596]],[[b,b*.82,30],[o.w||208,(o.w||208)*.85,30],[200,164,30],[140,122,50]]),limb([[-92,0,575],[92,0,575]],84,{blend:20}),limb([[0,0,600],[0,0,640]],70)];
T('b_tunic','hero_body',['tunic','trim','belt','buckle']);
T('b_overall','farmer_body',['shirt','overalls','straps','buttons','pocket']);
T('b_dress','baker_body',['dress','neck_skin','hem','apron','sash','collar']);
T('b_child','girl_body',['dress','neck_skin','hem','sash','collar','flower']);
part('b_sweater',{sweater:sc([limb([[0,0,350],[0,-4,430],[0,0,530],[0,0,596]],[[240,204,40],[250,212,40],[214,178,40],[146,128,50]]),limb([[-92,0,575],[92,0,575]],88,{blend:20}),limb([[0,0,600],[0,0,640]],74)],14),band:sc([ringL(112,95,342,[24,24,40]),ringL(48,46,626,[30,30,44])],3),stripe:sc([limb(ring(118,100,470),[[14,14,30]],{on_surface:'0'})],2,5),hipP:sc([limb([[0,0,318],[0,0,330]],[[206,172,60]])],4)});
part('b_vest',{shirt:sc(torso(224,{w:206}),14),vest:sc([group([limb([[0,0,350],[0,0,430],[0,0,530],[0,0,590]],[[246,206,30],[226,194,30],[222,186,30],[164,142,40]]),cut(limb([[0,-120,640],[0,-140,520],[0,-140,470]],[120,60,10])),cut(ball([0,0,625],[170,180,80])),limb([[-88,0,572],[88,0,572]],98,{blend:12})],{blend:4})],3),buttons:sc([436,404,372].map(z=>ball([0,-104,z],[18,18,18],{on_surface:'0'})),1,3.5),collar:sc([limb([[0,-58,612],[30,-74,600],[58,-60,596]],[26,30,20],{pair:'true'}),ringL(50,46,620,[24,24,28])],5,5),hipP:sc([limb([[0,0,322],[0,0,338]],[[212,178,60]])],4)});
part('b_robe',{robe:sc([limb([[0,0,80],[0,0,250],[0,0,430],[0,0,530],[0,0,596]],[[320,290,30],[272,240,30],[214,182,30],[200,164,30],[140,122,50]]),limb([[-92,0,575],[92,0,575]],88,{blend:20}),limb([[0,0,600],[0,0,640]],70)],14,6.5),hem:sc([ringL(160,145,74,24,{n:20})],2,6),sash:sc([ringL(105,90,440,[18,18,40]),limb([[40,-100,434],[52,-122,370],[56,-136,310]],[[34,16,34]])],4,5),collar:sc([limb([[-52,-40,622],[-34,-86,580],[20,-94,520],[44,-92,456]],[[34,20,34]],{on_surface:'0'}),limb([[52,-40,622],[34,-86,580],[6,-92,540]],[[34,20,34]],{on_surface:'0'}),ringL(52,48,620,[26,26,34])],3,5)});
part('b_coat',{coat:sc([limb([[0,0,200],[0,0,330],[0,0,440],[0,0,530],[0,0,596]],[[300,262,30],[254,218,30],[222,190,30],[212,176,30],[150,130,50]]),limb([[-94,0,575],[94,0,575]],92,{blend:20}),limb([[0,0,600],[0,0,636]],72)],14,6.5),line:sc([limb([[0,-90,570],[0,-100,440],[0,-116,320],[0,-132,206]],[[9,10,20]],{on_surface:'0'})],1,4),buttons:sc([530,470,410].map(z=>ball([30,-100,z],[24,20,24],{on_surface:'0'})),1,4),collar:sc([limb([[20,-88,540],[60,-76,590],[70,0,620],[48,56,624],[0,72,626]],[[24,18,30],[56,24,56],[40,30,50],[40,30,44],[40,30,44]],{pair:'true'})],5,5),belt:sc([ringL(114,98,432,[16,16,26])],2,5)});
part('b_skirt',{blouse:sc(torso(200,{w:196}),14),neck_skin:sc([limb([[0,0,606],[0,0,646]],64)],2),skirt:sc([limb([[0,0,215],[0,0,320],[0,0,440]],[[330,296,30],[270,236,30],[202,170,24]])],8,6.5),hem:sc([ringL(164,148,240,[14,14,20],{n:20}),ringL(166,150,206,18,{n:20})],2,6),sash:sc([ringL(100,85,446,[18,18,32])],2,5),collar:sc([limb([[0,-62,606],[34,-82,590],[72,-54,592],[78,0,600],[50,56,606],[0,70,608]],[[34,24,34],[44,24,44],[40,30,36],[36,36,30],[36,36,30],[36,36,30]],{pair:'true'})],5,5)});
part('b_yukata',{robe:sc([limb([[0,0,60],[0,0,250],[0,0,430],[0,0,530],[0,0,596]],[[232,206,30],[226,192,30],[210,176,30],[204,166,30],[140,122,50]]),limb([[-92,0,575],[92,0,575]],88,{blend:20})],14,6.5),neck_skin:sc([limb([[0,0,600],[0,0,646]],64)],2),obi:sc([ringL(103,87,436,[22,22,74]),limb([[-56,104,452],[0,112,440],[56,104,452]],[[70,34,64],[30,34,34],[70,34,64]])],4,5.5),collar:sc([limb([[0,66,618],[-54,20,620],[-46,-70,590],[10,-90,520],[34,-90,478]],[[30,20,36]],{on_surface:'0'}),limb([[0,66,618],[54,20,620],[46,-70,590],[6,-90,528]],[[30,20,36]],{on_surface:'0'})],3,5),line:sc([limb([[40,-90,390],[30,-100,250],[34,-104,80]],[[9,10,20]],{on_surface:'0'})],1,4.5)});
part('b_tee',{tee:sc([limb([[0,0,352],[0,0,430],[0,0,530],[0,0,596]],[[224,190,30],[212,180,30],[208,170,30],[146,126,50]]),limb([[-90,0,572],[90,0,572]],92,{blend:20})],14),neck_skin:sc([limb([[0,0,600],[0,0,646]],66)],2),collar:sc([ringL(48,45,618,[22,22,24])],2,5),mark:sc([ball([0,-94,498],[64,14,64],{on_surface:'0'})],1,4),hipP:sc([limb([[0,0,318],[0,0,340]],[[214,180,60]])],4)});
part('b_jacket',{coat:sc(torso(252,{w:212}),14),trim:sc([ringL(126,104,326,18)],2,5),belt:sc([ringL(107,90,430,[16,16,30])],2,5),buttons:sc([...[548,510,472].flatMap(z=>[ball([34,-96,z],[20,20,20],{on_surface:'0',})]),...[548,510,472].map(z=>ball([-34,-96,z],[20,20,20],{on_surface:'0'})),ball([0,-98,430],[36,16,32])],1,4),collar:sc([ringL(56,52,618,[22,22,48])],2,5),epaulet:sc([ball([104,0,612],[76,70,22],{turn:[0,18,0],pair:'true'})],2,5)});
// ---- 小物
T('x_scarf','hero_body',['scarf']);T('x_kerchief','farmer_body',['neckerchief']);
T('x_satchel','hero_body',['tunic','strap','satchel','flap']);
part('x_tie',{tie:sc([ball([0,-86,592],[34,26,30]),limb([[0,-90,580],[0,-104,520],[0,-108,480]],[[24,14,20],[42,14,30],[14,12,14]])],4,4.5)});
part('x_bow',{tie:sc([ball([0,-88,596],[28,26,28]),limb([[0,-88,596],[36,-92,612],[54,-88,598]],[14,34,44],{pair:'true'})],4,4.5)});
part('x_pack',{pack:sc([box(190,220,100,[0,158,480],'xz',{corner:46,round:34}),],10,6),flap:sc([box(200,90,112,[0,160,560],'xz',{corner:40,round:30}),box(120,70,40,[0,214,430],'xz',{corner:20,round:14})],8,6),strap:sc([limb([[60,120,590],[70,40,626],[72,-50,600],[82,-84,540],[92,-60,460],[90,60,420]],22,{pair:'true'})],3,5)});
part('x_shawl',{shawl:sc([group([limb([[0,0,470],[0,0,540],[0,0,622]],[[330,250,24],[300,220,40],[130,124,40]]),cut(box(400,300,400,[0,0,300]))])],10),edge:sc([ringL(158,122,462,20)],2,5)});
part('x_apron',{apron:sc([group([limb([[0,0,250],[0,0,335],[0,0,440]],[[290,240,20],[278,232,20],[222,190,20]]),cut(box(700,1000,300,[0,150,300])),keep(box(210,230,500,[0,-100,345],'xz',{corner:30}))])],3,5),string:sc([ringL(110,94,446,[14,14,22])],2,5)});
// ---- 腕（肩が原点）
T('a_long','hero_arm',['sleeve','cuff','hand']);T('a_puff','baker_arm',['sleeve','cuff','hand']);T('a_roll','farmer_arm',['sleeve','cuff','hand']);T('a_child','girl_arm',['sleeve','cuff','hand']);
const HAND=sc([ball([70,-14,-205],[62,58,72]),limb([[60,-34,-190],[58,-52,-206]],[28,22])],8,5),BARE=sc([limb([[26,0,-60],[44,-4,-120],[62,-10,-180]],[60,54,46]),ball([70,-14,-205],[62,58,72]),limb([[60,-34,-190],[58,-52,-206]],[28,22])],8,5.5);
part('a_tee',{sleeve:sc([limb([[0,0,0],[24,0,-56],[32,0,-78]],[90,86,88])],8),hand:BARE});
part('a_wide',{sleeve:sc([limb([[0,0,0],[34,0,-70],[58,0,-140],[64,0,-160]],[88,[84,96,84],[92,150,60],[92,160,40]])],10),hand:HAND});
// ---- 脚（腰が原点）
T('l_boot','hero_leg',['leg','cuff','boot','sole']);T('l_farm','farmer_leg',['leg','cuff','boot','sole']);T('l_shoe','baker_leg',['leg','boot','sole']);T('l_child','girl_leg',['leg','boot','sole']);
const SOLE=sc([`slab(ellipse(104 mm, 158 mm), 22 mm, on: xy, round: 8 mm, at: [4 mm, -26 mm, -324 mm])`],2,5.5),SHOE=sc([limb([[0,0,-262],[0,-6,-285]],[84,88]),ball([4,-28,-292],[100,152,76])],10);
part('l_trouser',{leg:sc([limb([[0,0,0],[0,0,-150],[0,0,-250]],[100,92,102])],6,6.5),boot:SHOE,sole:SOLE});
part('l_short',{leg:sc([limb([[0,0,0],[0,0,-110]],[104,108])],6,6.5),skin:sc([limb([[0,0,-110],[0,0,-290]],[76,66]),ball([4,-26,-300],[84,138,54])],10),strap:sc([limb([[-44,-30,-306],[-20,-46,-272],[28,-46,-272],[52,-30,-306]],[20])],2,5),sole:SOLE});
part('l_sock',{leg:sc([limb([[0,0,0],[0,0,-120]],[80,72])],6,6.5),cuff:sc([limb([[0,0,-120],[0,0,-250]],[78,74]),limb([[0,0,-128],[0,0,-136]],84)],4),boot:SHOE,sole:SOLE});
part('l_geta',{leg:sc([limb([[0,0,0],[0,0,-220]],[84,68])],6,6.5),skin:sc([limb([[0,0,-210],[0,0,-290]],[64,62]),ball([4,-26,-300],[82,134,54])],10),strap:sc([limb([[-40,0,-306],[0,-56,-276],[4,-76,-296]],14),limb([[48,0,-306],[8,-56,-276],[4,-76,-296]],14)],2,4.5),sole:SOLE});
const asm=files.map((f,i)=>`  use ${f} = part("${f}.part")\n  frame f${i} = place(origin: [${i*900} mm, 0, 0], z: [0, 0, 1], x: [1, 0, 0])\n  joint j${i} = fixed(f${i}, ${f}.o, same_way: true)`);
const K=4,size=Math.ceil(files.length/K);for(let k=0;k<K;k++){fs.rmSync('p'+k,{recursive:true,force:true});fs.mkdirSync(`p${k}/project`,{recursive:true});const F=files.filter((_,i)=>i%K===k);F.forEach(f=>fs.copyFileSync(D+f+'.part.txt',`p${k}/project/${f}.part.txt`));fs.writeFileSync(`p${k}/project/main.asm.txt`,`partdown 3\nassembly "lib" {\n${F.map(f=>asm[files.indexOf(f)]).join('\n')}\n}\n`);fs.writeFileSync(`p${k}/project/manifest.txt`,fs.readFileSync(L+'manifest.txt'));fs.writeFileSync(`p${k}/project/design.json`,fs.readFileSync(L+'design.json'))}
console.log(files.length);
