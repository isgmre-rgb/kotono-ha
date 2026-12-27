export const ITEMS = {
  timber: ['木材', 'timber', 6, '#b9804f'], oak: ['上等な木材', 'hardwood', 22, '#7a4a30'], apple: ['りんご', 'apple', 8, '#e8483f'], herb: ['薬草', 'herb', 7, '#5fae50'],
  ore: ['鉄鉱石', 'iron ore', 9, '#c98a5c'], crystal: ['水晶', 'crystal', 34, '#66c8ec'], trout: ['ます', 'trout', 12, '#5b9fb5'], salmon: ['大きなさけ', 'salmon', 32, '#e8806a'], wisp: ['霧のしずく', 'wisp', 14, '#8a78d8'],
  tea: ['ハーブティー', 'herbal tea', 10, '#8fce4a', 2], grill: ['焼き魚', 'grilled trout', 32, '#d98f3a', 3], soup: ['薬草スープ', 'herb soup', 30, '#8fbf4a', 3], pie: ['アップルパイ', 'apple pie', 48, '#e9a84a', 5], steak: ['さけのステーキ', 'salmon steak', 88, '#e8705a', 9],
};
export const RECIPES = [['grill', { trout: 1 }], ['soup', { herb: 2 }], ['pie', { apple: 3 }], ['steak', { salmon: 1, herb: 1 }]];
export const HATS = [['straw', '麦わら帽子', 'straw hat', 90], ['ribbon', 'リボン', 'ribbon', 120], ['beret', 'ベレー帽', 'beret', 140], ['helm', '鉱夫のヘルメット', 'miner\'s helmet', 220], ['wizard', '魔法使いの帽子', 'wizard hat', 320], ['crown', '小さな王冠', 'little crown', 1200]];
export const JOBS = { wood: ['きこり', 'Woodcutter', 'axe', '英語を見て、意味を選ぶ'], mine: ['鉱夫', 'Miner', 'pick', '意味を見て、英語を選ぶ'], fish: ['釣り人', 'Angler', 'rod', '発音を聞いて、意味を選ぶ'], sword: ['剣士', 'Swordfighter', 'sword', 'いろいろな問題に答えて戦う'], cook: ['料理人', 'Cook', 'pan', '文字を並べて、つづる'], magic: ['詠唱士', 'Chanter', 'staff', '英文を正しい語順に並べる'] };
export const TOOLS = { axe: '斧', pick: 'つるはし', rod: '釣りざお', sword: '剣', staff: '杖' };
export const UPG = [null, null, { ore: 5, timber: 5, coin: 120 }, { crystal: 3, oak: 3, wisp: 4, coin: 350 }];
export const NPC = {
  maron: ['マロン長老', 'Elder Maron', 2.0, -4.6, .1], bram: ['きこりのブラム', 'Bram', -23.8, -6.9, 1.2], dotta: ['鉱夫のドッタ', 'Dotta', 21.6, -21.3, -.7], nerin: ['釣り人のネリン', 'Nerin', -12.4, 21.8, 1.9], kayle: ['剣士ケイル', 'Kayle', 28.6, 7.4, -1.2],
  poppo: ['料理人ポッポ', 'Poppo', -6.1, -2.7, .8], lulu: ['道具屋のルル', 'Lulu', 4.2, -5.9, .1], gant: ['鍛冶屋ガント', 'Gant', 8.2, -.2, -1.1], mio: ['詠唱士ミオ', 'Mio', 3.4, -19.6, -.9], toto: ['トト', 'Toto', -3.2, 4.4, .9],
};
const l = (en, ja, ex) => ({ en, ja, ex });
export const QUESTS = {
  forest: { npc: 'bram', act: 'tree', n: 3, title: 'ささやきの森の灯', job: 'wood', goal: '森の木を切る',
    start: [l('Hey! You came at a good time.', 'おう！ いいところに来たな。', 'happy'), l('The fog stole the names of my trees. Without names, my axe just bounces off.', '霧が木の名前を盗んじまった。名前がないと、斧がはね返されるんだ。', 'sad'), l('Say what each word means, and the axe will cut. Bring down three trees!', '言葉の意味を言い当てれば、斧が入る。3本切ってくれ！', 'angry')],
    wait: [l('Look for the trees that stand near the lamp.', '灯のそばに立っている木を探してみな。')], end: [l('Look! The lamp of the forest is burning again!', '見ろ！ 森の灯がまた燃えている！', 'wow'), l('You earned this. Come back whenever you need wood.', 'これは礼だ。木が必要ならいつでも来な。', 'happy')] },
  mine: { npc: 'dotta', act: 'rock', n: 3, title: 'きらめき鉱山の灯', job: 'mine', goal: '岩をくだく',
    start: [l('Careful! These rocks are harder than they look.', '気をつけて！ ここの岩は見た目より硬いよ。', 'wow'), l('I know what I want to say, but the English word never comes out.', '言いたいことは分かるのに、英語の単語が出てこないの。', 'sad'), l('Call each thing by its English name and the rock will crack. Try three!', '英語の名前で呼べば、岩が割れるよ。3つお願い！', 'smile')],
    wait: [l('The blue rocks are tough, but they hide crystals.', '青い岩は硬いけど、水晶が隠れてるよ。', 'smile')], end: [l('The mine is bright again! I can finally see my lunch.', '鉱山がまた明るくなった！ やっとお弁当が見えるよ。', 'happy'), l('Take this. You have strong arms and a strong memory.', 'これ、あげる。腕も記憶力も強いんだね。', 'smile')] },
  lake: { npc: 'nerin', act: 'fish', n: 3, title: 'しずく湖の灯', job: 'fish', goal: '魚を釣る',
    start: [l('Shh... Listen. The water is trying to speak.', 'しーっ……聞いて。水が何か話そうとしてる。', 'smile'), l('Fish here answer only to a good ear. Listen to the word, then pull.', 'ここの魚は、よく聞く人にしか応えないの。言葉を聞いて、それから引いてね。', 'normal'), l('Three fish should be enough to wake the lamp.', '3匹釣れば、灯も目を覚ますはず。', 'smile')],
    wait: [l('Look for the rings on the water.', '水面に広がる輪を探してみて。', 'smile')], end: [l('Can you hear it? The lake is singing.', '聞こえる？ 湖が歌ってる。', 'happy'), l('Thank you. Your ears are getting sharper every day.', 'ありがとう。あなたの耳、日ごとに鋭くなってるよ。', 'smile')] },
  meadow: { npc: 'kayle', act: 'moya', n: 3, title: '風の草原の灯', job: 'sword', goal: 'モヤをはらう',
    start: [l('Stop. The things hopping around here are Moya, born from the fog.', '止まれ。ここを跳ね回っているのはモヤ。霧から生まれたものだ。', 'angry'), l('They feed on words that people have half forgotten.', '人が忘れかけた言葉を食べている。', 'normal'), l('Answer quickly, before they attack. Defeat three, and I will call you a fighter.', '襲われる前に素早く答えろ。3体倒せば、一人前と認めよう。', 'smile')],
    wait: [l('A quick answer makes a sharper blade.', '素早い答えが、剣を鋭くする。', 'normal')], end: [l('Well fought. The wind smells clean again.', '見事だった。風がまた澄んでいる。', 'happy'), l('Even a small word can beat a big shadow.', '小さな言葉でも、大きな影に勝てるのだな。', 'smile')] },
  magic: { npc: 'mio', act: 'chant', n: 2, title: '詠唱を学ぶ', job: 'magic', goal: 'ミオと詠唱を練習する',
    start: [l('Oh! You can hear the words, can\'t you? Then you can chant.', 'あっ！ 言葉が聞こえるんだね？ なら詠唱できるよ。', 'wow'), l('A spell is just a sentence. But if one word is out of order, nothing happens.', '呪文はただの文なの。でも一語でも順番が違うと、何も起きない。', 'normal'), l('Put the runes in the right order. Let\'s try it twice!', 'ルーンを正しい順に並べて。2回やってみよう！', 'smile')],
    wait: [l('Think: who does it, does what, to what?', '考え方は、「だれが・どうする・何を」だよ。', 'smile')], end: [l('Amazing! Now your words have real power.', 'すごい！ もうあなたの言葉には本物の力があるよ。', 'happy'), l('In battle, answer well to fill the star gauge. Then chant!', '戦いでは、正解して星のゲージをためてね。たまったら詠唱だよ！', 'smile')] },
  cook: { npc: 'poppo', act: 'cook', n: 2, title: 'ポッポの台所', job: 'cook', goal: '大なべで料理する',
    start: [l('My pot is lonely. Everyone forgot how to spell my recipes!', 'なべがさみしがってるんだ。みんなレシピのつづりを忘れちゃって！', 'sad'), l('Bring some fish, herbs or apples and spell the words while you stir.', '魚や薬草、りんごを持ってきて、かきまぜながらつづっておくれ。', 'smile')],
    wait: [l('Apples and herbs sometimes fall from the trees.', 'りんごや薬草は、木からときどき落ちてくるよ。', 'smile')], end: [l('Delicious! A good meal gives you hearts back, too.', 'おいしい！ いい料理は、ハートも回復してくれるよ。', 'happy')] },
};
export const STORY = {
  intro: [l('Ah, a traveler! {n}, is it? Welcome to Kotonoha Island.', 'おお、旅の人！ {n}というのか。ことのは島へようこそ。', 'happy'), l('Our lighthouse used to send out words, not only light.', 'この島の灯台は、光だけでなく言葉も送り出しておった。', 'normal'), l('But one night a strange fog came, and we began to forget.', 'だがある夜、奇妙な霧がやって来て、わしらは忘れはじめたのじゃ。', 'sad'), l('Four lamps stand on this island: in the forest, the mine, the lake and the meadow.', '島には4つの灯がある。森、鉱山、湖、そして草原じゃ。', 'normal'), l('Help the people there, and bring back the words. This notebook will remember them for you.', 'そこの人々を助け、言葉を取り戻してくれ。この手帳が、おぬしの代わりに覚えてくれる。', 'smile')],
  mid: [l('Go and see the people by the four lamps. Their light depends on you.', '4つの灯のそばにいる人々に会うのじゃ。灯はおぬしにかかっておる。', 'normal')],
  needMagic: [l('All four lamps are burning! But the lighthouse is still dark.', '4つの灯がすべて燃えておる！ だが灯台はまだ暗い。', 'wow'), l('A great shadow sleeps there. Learn to chant from Mio, on the road to the lighthouse.', '大きな影があそこで眠っておる。灯台への道にいるミオから、詠唱を習うのじゃ。', 'normal')],
  needWords: [l('You are almost ready. Collect a few more words first.', 'もう少しじゃ。まずは、あといくつか言葉を集めておくれ。', 'smile')],
  ready: [l('Your notebook is shining. Now is the time.', '手帳が輝いておる。今がその時じゃ。', 'wow'), l('The Fog King is waiting at the lighthouse. Only a perfect sentence can break him.', '霧の王が灯台で待っておる。完璧な文だけが、やつを打ち破れるのじゃ。', 'angry'), l('Go, and speak without fear.', '行け。恐れずに語るのじゃ。', 'smile')],
  boss: [l('...Forget... Forget everything...', '……忘れよ……すべて忘れよ……', 'angry')],
  bossEnd: [l('Your words... are... warm...', 'おまえの言葉は……あたたかい……', 'sad')],
  end: [l('The light has returned! {n}, look how far you can see!', '光が戻った！ {n}、 なんと遠くまで見えることか！', 'happy'), l('You did not just remember words. You used them.', 'おぬしは言葉を覚えただけではない。使ったのじゃ。', 'smile'), l('Stay as long as you like. New words arrive with every wave.', '好きなだけここにいるとよい。波のたびに、新しい言葉が届くからの。', 'happy')],
  after: [l('The sea is calm today. Shall we learn one more word?', '今日は海が穏やかじゃ。もう一つ、言葉を覚えるかの？', 'smile')],
};
export const CHAT = { bram: [l('My back hurts, but my trees are happy.', '腰は痛いが、木は元気だ。', 'smile')], dotta: [l('I found a rock that looks like my mother.', 'お母さんに似た岩を見つけたの。', 'happy')], nerin: [l('Patience is half of fishing. The other half is snacks.', '釣りの半分は忍耐。もう半分はおやつ。', 'smile')], kayle: [l('Rest is also training. That is what I tell myself.', '休むことも修行だ。……と自分に言い聞かせている。', 'smile')], poppo: [l('What shall we cook today?', '今日は何を作ろうか？', 'happy')], lulu: [l('Welcome! Everything here has a name and a price.', 'いらっしゃい！ ここの品には、全部名前と値段があるよ。', 'happy')], gant: [l('A better tool gives you more time to think.', 'いい道具は、考える時間をくれる。', 'normal')], mio: [l('Shall we practice a spell?', '呪文の練習、する？', 'smile')] };
export const PAL = { hair: ['#2a2224', '#8a4f35', '#5a3a2c', '#e9b04a', '#c25a2b', '#e79ab8', '#4f86c6', '#8f7be0', '#f0ebf2'], eye: ['#5a3c28', '#2f9a86', '#2d6fb5', '#9a5a2c', '#b0485e', '#7a5ad0', '#5f7f34'], top: ['#d9cfc0', '#3f9c94', '#d8604a', '#e2a53c', '#5b86c4', '#7a5aa6', '#6fae4a', '#f2efe6', '#3a3a4c'], skin: ['#ffdcc0', '#f3c39c', '#dba275', '#a8704c', '#7a4c34'], style: ['messy', 'bob', 'short', 'pony', 'long', 'twin'] };
