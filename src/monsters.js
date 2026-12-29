// モンスター50種類。姿と動きは src/monsters/*.glb、名前・すみか・強さ・図鑑の文はこの表にある。
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import { HD as FINE } from './look.js'; import { TX, DETP, SKY } from './real.js';
// 「最高」のとき: 目はつやつや、体は短い毛やざらつきを感じる質感にする
function fineMat(m) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, TX, { skS: SKY.skS, skC: SKY.skC }); s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = 'varying vec3 vO;uniform vec3 skS,skC;\n' + DETP + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float hg=0.,ey=0.;{vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),px=length(fwidth(vO)),far=clamp(1.5-px*70.,0.,1.);ey=1.-smoothstep(.015,.05,mx);vec3 n=normalize(cross(dFdx(vO),dFdy(vO))),w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec4 t=texture(tA,vec3(vO.zy*2.6,5.))*w.x+texture(tA,vec3(vO.xz*2.6,5.))*w.y+texture(tA,vec3(vO.xy*2.6,5.))*w.z;float f=n2(vec2(vO.x*34.+vO.z*27.,vO.y*13.))*.6+n2(vO.xy*61.+vO.z*37.)*.4,g=n2(vO.xy*3.+vO.z*2.3);diffuseColor.rgb*=1.+((f-.5)*.30+(g-.5)*.16+(t.a-.5)*.2)*far*(1.-ey);hg=(f*.0035+t.a*.003)*far*(1.-ey);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.08,ey);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(hg>0.)normal=bumpN(-vViewPosition,normal,hg,faceDirection);')
      .replace('#include <opaque_fragment>', `{vec3 V=normalize(vViewPosition),l=normalize((viewMatrix*vec4(skS,0.)).xyz);float rm=1.-abs(dot(normal,V));outgoingLight+=diffuseColor.rgb*(skC*(.18+.6*pow(max(0.,dot(-V,l)),3.))+.15)*pow(rm,2.4)*(1.-ey);}
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'monh';
}
// id|名前|英語名|タイプ|タイプの英語|すみか|レベル|弱点|落とすもの 確率 個数|色|図鑑の英文|訳
const TABLE = {
  island: `
slime|ぷるりん|Jelly Slime|スライム|slime|forest|1|fire|herb .6 1|#6fd3a8|It shakes when it is happy, and it is always happy.|うれしいと、ぷるぷるゆれる。そして、いつもうれしい。
leaffox|はっぱぎつね|Leaf Fox|草|grass|forest|2|fire|herb .8 1|#7dbb4f|It hides its lunch under leaves and forgets where.|お昼ごはんを葉っぱの下にかくして、場所を忘れてしまう。
mushroom|きのまる|Mushroom Pup|きのこ|mushroom|forest|2|fire|apple .6 1|#d9563f|After rain, it grows a little taller and brags about it.|雨のあとは少し背がのびて、それを自慢する。
hornbeetle|かぶとまる|Horn Beetle|甲虫|beetle|forest|4|fire|oak .5 1|#8a5a34|It can lift a rock ten times its own weight.|自分の10倍の重さの岩を持ち上げられる。
oldtree|もくじい|Old Tree|木|tree|forest|5|fire|oak .8 1|#8a6a45|It has stood here so long that birds call it Grandpa.|とても長くここに立っているので、鳥たちはおじいちゃんと呼ぶ。
bigfrog|げこぼう|Big Frog|カエル|frog|lake|2|ice|trout .5 1|#79b84a|It practices the same song every night.|毎晩、同じ歌を練習している。
wavefish|なみうお|Wave Fish|水|water|lake|3|wind|trout .8 1|#4aa3d8|It carries a small wave wherever it goes.|どこへ行くにも、小さな波を連れていく。
spiralsnail|ぐるつむり|Spiral Snail|カタツムリ|snail|lake|3|fire|herb .8 1|#c98a5a|It is never late, because it never makes plans.|予定を立てないので、遅刻したことがない。
kappa|かわたろう|Kappa|河童|kappa|lake|5|fire|salmon .5 1|#5fa86a|It loves cucumbers and always returns a favor.|きゅうりが大好きで、受けた恩は必ず返す。
snapcrab|ちょきがに|Snap Crab|カニ|crab|dock|3|ice|trout .6 1|#e0604a|It always chooses scissors, so you can win with rock.|いつもチョキを出すので、グーなら勝てる。
cloudling|もくもん|Little Cloud|雲|cloud|meadow|3|wind|wisp 1 2|#cfe0ee|When it feels lonely, it rains a little.|さびしくなると、少しだけ雨を降らせる。
windbird|そよかぜどり|Breeze Bird|風|wind|meadow|4|ice|apple .7 1|#7fd0b0|It borrows the wind and returns it in the evening.|風を借りて、夕方に返す。
nightbat|よるこうもり|Night Bat|闇|darkness|mine|4|light|ore .7 1|#6a5a9a|It sleeps all day and complains about the morning.|一日中寝ていて、朝に文句を言う。
rockgolem|いわごろう|Rock Golem|岩|rock|mine|6|wind|ore 1 2|#9a8f88|It speaks once a year, and the word is "good".|年に一度だけ話す。その言葉は「よし」。
crystalcrab|きらりん|Crystal Crab|宝石|jewel|mine|6|fire|crystal .4 1|#a78bea|It polishes its crystals before it goes to bed.|寝る前に、背中の水晶をみがく。
paperlantern|ちょうちんべえ|Paper Lantern|ちょうちん|lantern|light|6|wind|wisp 1 2|#f0a04a|It leads lost people home, but it likes the long way.|迷った人を家まで案内するが、遠回りが好き。
candlewisp|ろうそくぼうや|Candle Boy|ろうそく|candle|light|7|wind|wisp 1 3|#ffd27a|It is afraid of birthdays because people blow it out.|吹き消されるので、誕生日がこわい。`,
  main: `
alarmclock|じりりん|Alarm Clock|時計|clock|city|12|wind|feather .7 1|#e0705a|It has never let anyone sleep for five more minutes.|「あと5分」を許したことが一度もない。
pumpkinhead|かぼちゃん|Pumpkin Head|かぼちゃ|pumpkin|farm|12|fire|corn .8 1|#ee8f3a|It is sweet on the inside and proud of it.|中身は甘い。そして、それが自慢。
darumaroll|だるまる|Rolling Daruma|だるま|daruma|farm|13|wind|wheat .9 2|#d8483c|If it falls seven times, it gets up eight times.|七回転んだら、八回起き上がる。
puddingprince|ぷりんおうじ|Pudding Prince|お菓子|sweets|village|13|ice|milk .8 1|#f2c45a|He wants to be loved, but not eaten.|愛されたいが、食べられたくはない。
onelegumbrella|からかさどん|Hopping Umbrella|かさ|umbrella|village|14|fire|cloth .4 1|#c9566f|Somebody left it on a train, and it walked home.|だれかに置き忘れられて、歩いて帰ってきた。
honeybee|はちみつぶん|Honey Bee|虫|insect|hills|13|fire|honey .7 1|#f0b52e|It remembers every flower that it has met.|出会った花を、すべて覚えている。
flowerfairy|はなこまち|Flower Fairy|花|flower|hills|14|fire|lavender .8 1|#f08fb0|Flowers open a little faster when she sings.|彼女が歌うと、花が少し早く開く。
hopstar|ほしぴょこ|Hopping Star|星|star|hills|15|ice|feather .8 1|#ffd95e|It fell from the sky and decided to stay.|空から落ちてきて、そのまま住むことにした。
dreamtapir|ゆめばく|Dream Tapir|夢|dream|hills|16|light|moonflower .4 1|#b79be0|It eats bad dreams and leaves the good ones for you.|悪い夢を食べて、よい夢は残しておいてくれる。
inkoctopus|たこぼん|Ink Octopus|タコ|octopus|beach|15|ice|ink .7 1|#d8607a|It can shake hands with eight people at once.|一度に8人と握手できる。
moonjelly|くらげひめ|Jellyfish Princess|クラゲ|jellyfish|beach|16|light|seaweed .8 1|#a9c4ff|She floats wherever the tide takes her.|潮の向くまま、どこへでもただよっていく。
landshark|さめのしん|Land Shark|サメ|shark|beach|18|ice|shell .9 2|#6f94b0|It learned to walk because it was tired of swimming.|泳ぐのにあきて、歩くことを覚えた。
islandturtle|しまがめ|Island Turtle|カメ|turtle|lake|18|ice|silver .4 1|#6aa87a|A small island grows on its back.|背中に、小さな島が育っている。
thundereel|ビリビリうなぎ|Thunder Eel|雷|thunder|lake|19|wind|salmon .5 1|#f5d742|Do not touch it before you count to three.|3つ数えるまでは、さわってはいけない。
sheetghost|ふわりん|Sheet Ghost|おばけ|ghost|moonwood|19|light|wisp 1 2|#e8ecf5|It is more afraid of you than you are of it.|あなたがこわがるよりも、もっとあなたをこわがっている。
silkspider|くものすけ|Silk Spider|クモ|spider|moonwood|20|fire|cloth .5 1|#7a6aa8|It never throws away a single thread.|糸を一本もむだにしない。
eyeball|ぎょろりん|One Eye|一つ目|one-eyed|moonwood|21|light|amber .3 1|#9fd0e8|It wins every staring contest.|にらめっこでは負け知らず。
witchcat|まじょねこ|Witch Cat|魔法|magic|moonwood|22|light|moonflower .6 1|#7a5ac0|Her spells work better after a nap.|お昼寝のあとは、魔法がよく効く。
sleepmoon|みかづきん|Sleepy Moon|月|moon|moonwood|23|light|moonflower .8 1|#f3dd8a|It works at night and yawns until morning.|夜に働いて、朝まであくびをしている。
icepenguin|つららペン|Icicle Penguin|氷|ice|snow|25|fire|ice .7 1|#8fd0f0|It slides everywhere, even when it could walk.|歩けるときでも、どこへでもすべっていく。
snowyeti|ゆきもじゃ|Snow Yeti|雪男|yeti|snow|28|fire|silver .7 1|#dfeaf5|Its hugs are cold, but its heart is warm.|抱きしめられると冷たいが、心は温かい。
cactusdancer|さぼたん|Cactus Dancer|サボテン|cactus|canyon|30|fire|cactus .8 1|#6fb05a|It dances all day, but nobody holds its hand.|一日中おどっているが、だれも手をつないでくれない。
hoodsnake|とぐろまき|Coiled Snake|ヘビ|snake|canyon|31|ice|sand 1 2|#b89a4a|It listens to music with its whole body.|体全体で音楽を聴く。
emberlizard|ひだねトカゲ|Ember Lizard|炎|fire|canyon|32|ice|clay 1 2|#ff7a45|Its tail keeps the whole camp warm.|しっぽの火で、野営地がみんな暖まる。
wrapmummy|ぐるぐるマミー|Wrapped Mummy|ミイラ|mummy|canyon|33|fire|cloth .7 1|#d9cba6|It spends two hours getting dressed.|着がえに2時間かかる。
redoni|あかおにくん|Red Oni|鬼|oni|canyon|34|ice|gold .4 1|#d84a3c|It looks scary, but it cries at sad movies.|こわそうに見えるが、悲しい映画で泣く。
sunface|おひさまる|Little Sun|太陽|sun|canyon|35|ice|glass .5 1|#ffb52e|It has never seen the night, so it asks everyone about it.|夜を見たことがないので、みんなに聞いて回る。
babydragon|ちびりゅう|Baby Dragon|竜|dragon|canyon|36|ice|gold .6 1|#7ab86a|It wants to breathe fire, but it only sneezes.|火をふきたいのに、くしゃみしか出ない。
flutterbook|ぱたぱたブック|Flying Book|本|book|ruins|34|fire|paper .8 1|#a8604a|It opens only to people who read to the end.|最後まで読む人にだけ、ページを開く。
bonekid|ほねまる|Bone Kid|ガイコツ|skeleton|ruins|35|light|clay 1 2|#eae4d4|It drinks a lot of milk, but it goes right through.|牛乳をたくさん飲むが、全部すりぬけてしまう。
inkbrush|ふでじい|Old Brush|筆・文字|writing|ruins|36|light|ink .9 2|#4a4768|It corrects your spelling, even in the sand.|砂に書いた字のつづりまで直してくれる。
gearrobot|ガチャロボ|Gear Robot|機械|machine|ruins|37|wind|silver .7 1|#8fa3b5|It was built to help, and it still remembers how.|人を助けるために作られ、今もそのやり方を覚えている。
chestmimic|たからばくん|Treasure Mimic|宝箱|treasure chest|ruins|38|fire|gold .7 1|#c98a3c|It is not a real treasure chest, but please do not tell it.|本物の宝箱ではない。でも、本人には言わないで。`,
};
const E = [[1, 34, 11, 2, 8, 6], [3, 54, 16, 4, 8, 12], [5, 74, 18, 6, 8, 16], [8, 82, 21, 8, 8, 18], [13, 92, 24, 10, 8, 18], [19, 135, 33, 15, 8, 20], [26, 175, 43, 20, 7.5, 22], [33, 215, 53, 27, 7.5, 24], [38, 250, 60, 32, 7, 28]]; // これまでの敵と同じ強さのめやす [Lv, HP, 攻撃, 守り, 秒, コイン]
const at = (lv, k) => { let i = 0; while (i < E.length - 2 && E[i + 1][0] < lv) i++; const a = E[i], b = E[i + 1]; return a[k] + (b[k] - a[k]) * (lv - a[0]) / (b[0] - a[0]); };
export const MONS = [], MON = {}, MONK = {}, MONT = {}; // 一覧、id で引く表、data2 の MK と同じ形、data3 の ST と同じ形
for (const region in TABLE) for (const l of TABLE[region].trim().split('\n')) {
  const [id, ja, en, type, typeEn, place, lv, weak, drop, col, line, lineJa] = l.split('|'), [k, p, n] = drop.split(' ');
  MONS.push(MON[id] = { id, ja, en, type, typeEn, region, place, lv: +lv, weak, col, line, lineJa, drop: k });
  const v = i => Math.round(at(+lv, i)); MONK[id] = [ja, en, 4, 12, v(5), k === 'wisp' ? [['wisp', 1, +n]] : [[k, +p, +n], ['wisp', .6, 1]], col]; MONT[id] = [+lv, v(1), v(2), v(3), weak, Math.round(at(+lv, 4) * 2) / 2, v(5)];
}
// ---------- 姿。1種類ずつ別のファイル (mon/id.js) にしてあり、近づいたときに初めて読み込む
const cache = {}, wait = {}, bin = window.MONBIN = {}, CLIP = { atk: 'attack', hit: 'hurt', die: 'down' };
const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; };
const load = id => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `mon/${id}.js`; s.onload = () => { s.remove(); const b = bin[id]; delete bin[id]; b ? ok(b) : no(new Error('empty ' + id)); }; s.onerror = () => { s.remove(); no(new Error('no model ' + id)); }; document.head.append(s); });
// 読み終わっていれば姿を返す。まだなら読み込みを始めて null を返す
// sc を渡すと、島のぬし用の大きな姿を別に作る
export function monster(id, sc) {
  const key = sc ? id + '*' : id; if (cache[key]) return cache[key].fresh(); wait[key] ||= load(id).then(b => new GLTFLoader().parseAsync(gunzipSync(bytes(b)).buffer, '')).then(g => { const m = cache[key] = new Monster(id, g); if (sc) { m.mon = null; m.root.scale.setScalar(sc); m.slow = .6; } }).catch(e => console.error(e)); return null;
}
// 戦いの中では「もや」(chars.js の Moya) と同じように扱う
class Monster {
  constructor(id, g) {
    this.kind = this.kind2 = id; this.mon = MON[id]; this.sc = 1; this.root = new T.Group(); this.m = g.scene; this.root.add(this.m); this.mix = new T.AnimationMixer(this.m); this.act1 = {}; for (const c of g.animations) this.act1[c.name] = this.mix.clipAction(c); this.mesh = [];
    this.m.traverse(o => { if (o.isMesh) { o.geometry.userData.keep = true; o.frustumCulled = false; o.castShadow = true; this.mesh.push(o); if (FINE) fineMat(o.material); } });
  }
  fresh() { this.mix.stopAllAction(); this.now = null; this.act = null; this.actT = 0; this.hop = this.busy = false; this.m.scale.setScalar(1); this.clip('idle'); this.mix.update(Math.random() * 2); return this; }
  clip(k, fade = .15) { const a = this.act1[k], loop = k === 'idle' || k === 'move'; if (!a || a === this.now && loop) return; if (this.now && this.now !== a) this.now.fadeOut(fade); a.reset().setLoop(loop ? T.LoopRepeat : T.LoopOnce, Infinity); a.clampWhenFinished = !loop; if (this.now) a.fadeIn(fade); a.play(); this.now = a; }
  play(a) { this.act = a; this.actT = 0; this.clip(CLIP[a], .08); }
  emote() { }
  shade(on) { for (const m of this.mesh) m.castShadow = on; }
  update(dt) {
    if (this.act) { this.actT += dt; if (this.act === 'die') this.m.scale.setScalar(Math.max(.001, 1 - Math.max(0, this.actT - 1) * 2.4)); else if (this.actT > this.now.getClip().duration) this.act = null; }
    if (!this.act) this.clip(this.hop ? 'move' : 'idle', .2); this.mix.update(dt * (this.act ? 1 : this.slow || 1));
  }
}
