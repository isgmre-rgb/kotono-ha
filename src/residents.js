// 絵本風の住人200人。1行 = 名前|カナ|年代(m f 大人, M F お年寄り, b g 子ども)|職業 英|職業 日|せりふ 英|せりふ 日|見た目の指定
const ISLAND = {
  town: `
Alice|アリス|f|florist|花屋|These flowers opened this morning. Would you like one?|この花は今朝咲いたんです。1本いかがですか？|b:dress t:flower
Oscar|オスカー|m|baker|パン職人|The secret of good bread is patience.|おいしいパンの秘訣は、がまん強さです。|b:dress t:chef
Horace|ホレス|M|watchmaker|時計職人|I can fix any clock, but I cannot stop time.|どんな時計も直せるが、時間は止められんよ。|b:vest g
Emma|エマ|f|teacher|先生|Mistakes are proof that you are trying.|間違いは、挑戦している証拠ですよ。|b:skirt g
Eddie|エディ|b|student|生徒|I forgot my homework again. Please don't tell my teacher!|また宿題を忘れちゃった。先生には言わないで！|b:sweater x:pack
Lily|リリー|g|student|生徒|I can count to one hundred in English!|英語で100まで数えられるよ！|b:child h:braids
Martha|マーサ|F|grandmother|おばあちゃん|Come in and have some tea before it gets cold.|冷めないうちに、お茶を飲んでいきなさい。|b:dress x:shawl
Felix|フェリックス|m|musician|音楽家|Music says what words cannot say.|音楽は、言葉にできないことを語るんだ。|b:vest x:bow t:bowler
Chloe|クロエ|f|painter|画家|I need a brighter blue for this sky.|この空には、もっと明るい青が必要ね。|b:sweater x:apron t:beret
Walter|ウォルター|M|retired sailor|元船乗り|I have crossed that sea thirty times.|わしはあの海を30回も渡ったんだ。|b:sweater t:cap
Nina|ニーナ|f|tailor|仕立て屋|That button is about to fall off. Let me fix it.|そのボタン、取れかけてる。直してあげる。|b:skirt g
George|ジョージ|m|carpenter|大工|Measure twice, cut once. That is my rule.|2回測って、1回で切る。それがおれの決まりさ。|b:overall
Daisy|デイジー|g|little helper|お手伝いさん|I'm carrying eggs, so I have to walk slowly.|卵を運んでるから、ゆっくり歩かなきゃ。|b:child t:bow
Simon|サイモン|m|mail carrier|郵便屋|I have a letter for you. Oh, wait. It's for your neighbor.|お手紙です。あっ、待って。お隣さん宛てでした。|b:jacket t:cap x:satchel
Clara|クララ|f|nurse|看護師|Drink water and get enough sleep, all right?|水を飲んで、よく眠ってくださいね。|b:dress
Theo|テオ|b|dreamer|夢見る子|When I grow up, I want to build a flying boat.|大きくなったら、空飛ぶ船を作りたいんだ。|b:tee
Agnes|アグネス|F|storyteller|語り部|Every house on this island has a story.|この島の家には、どれも物語があるのよ。|b:robe x:shawl
Otto|オットー|m|barber|床屋|Your hair is getting long. Shall I cut it?|髪が伸びてきましたね。切りましょうか？|b:vest e:stache
Ivy|アイビー|f|tea seller|お茶屋|This tea smells like summer rain.|このお茶は、夏の雨の香りがするの。|b:yukata h:buns
Ralph|ラルフ|m|town guard|町の警備員|All quiet today. That's how I like it.|今日も異常なし。それが一番だ。|b:jacket`,
  forest: `
Rowan|ローワン|m|forester|森の管理人|Old trees fall, and new ones take their place.|古い木が倒れ、新しい木がその場所に育つ。|b:vest
Hazel|ヘーゼル|f|herbalist|薬草師|Be careful. That mushroom is beautiful but dangerous.|気をつけて。あのきのこ、きれいだけど危険よ。|b:robe x:satchel
Huck|ハック|b|bug collector|虫取り少年|Shh! There's a beetle on that branch.|しーっ！ あの枝にカブトムシがいる。|b:tee t:straw
Olive|オリーブ|g|berry picker|木の実つみ|I picked twenty berries and ate nineteen.|木の実を20個つんで、19個食べちゃった。|b:child
Edgar|エドガー|M|woodcarver|木彫り職人|The bird was already in the wood. I only set it free.|鳥は最初から木の中にいた。わしは出してやっただけさ。|b:overall e:beard
Willow|ウィロー|f|birdwatcher|鳥の観察家|Can you hear that? A robin is calling its family.|聞こえる？ コマドリが家族を呼んでるの。|b:coat t:beret
Jasper|ジャスパー|m|charcoal maker|炭焼き職人|A slow fire makes the best charcoal.|ゆっくり燃える火が、いちばんいい炭を作る。|b:tee t:bandana`,
  mine: `
Rocky|ロッキー|m|miner|鉱夫|The deeper you go, the colder it gets.|深くもぐるほど、寒くなるんだ。|b:overall t:helmet
Opal|オパール|f|jeweler|宝石職人|A stone shines only after it is polished.|石は磨かれて、はじめて輝くのよ。|b:coat g
Garth|ガース|m|miner|鉱夫|I dropped my lunch down that hole.|弁当をあの穴に落としちまった。|b:overall t:helmet e:beard
Flint|フリント|b|apprentice|見習い|I'm not allowed inside the mine yet. It's not fair!|まだ鉱山に入れてもらえないんだ。ずるいよ！|b:overall t:helmet
Edith|イーディス|F|geologist|地質学者|This rock is older than every king in history.|この岩は、歴史上のどの王様よりも年上なのよ。|b:coat t:bowler g
Pearl|パール|f|lamp maker|ランプ職人|Darkness is just a place waiting for light.|暗やみは、光を待っている場所にすぎないの。|b:vest
Dale|デール|m|cart driver|荷車引き|Move aside, please! This cart has no brakes.|どいてどいて！ この荷車、ブレーキがないんだ。|b:tee t:knit`,
  lake: `
Marina|マリーナ|f|boat keeper|貸しボート屋|The lake is calm today. It's perfect for a boat ride.|今日の湖は穏やかよ。ボートにぴったりね。|b:tee t:sun
Otis|オーティス|M|angler|釣り好き|I've been waiting for three hours. It's wonderful.|もう3時間待っとる。最高じゃよ。|b:vest t:straw
Brook|ブルック|g|frog lover|カエル好き|I named that frog Prince, but he won't talk to me.|あのカエルに「王子」って名前をつけたけど、話してくれないの。|b:child
Miles|マイルズ|m|poet|詩人|The moon fell into the lake, and nobody noticed.|月が湖に落ちたのに、だれも気づかなかった。|b:coat x:tie
Lydia|リディア|f|swimmer|泳ぎ手|The water is cold at first, but you get used to it.|水は最初冷たいけど、すぐ慣れるよ。|b:tee
Percy|パーシー|b|stone skipper|水切り名人|My stone jumped seven times! Did you see it?|石が7回もはねた！ 見てた？|b:tee
Iris|アイリス|F|gardener|庭師|Water the roots, not the flowers.|花ではなく、根っこに水をあげるのよ。|b:dress t:sun`,
  meadow: `
Gale|ゲイル|m|kite maker|凧職人|The wind is strong enough to lift a kite today.|今日の風なら、凧がよく上がるよ。|b:vest
Clover|クローバー|g|lucky girl|幸運の女の子|I found a four-leaf clover! You can have it.|四つ葉のクローバーを見つけたよ！ あなたにあげる。|b:child t:flower
Shane|シェーン|m|shepherd|羊飼い|One of my sheep thinks it is a dog.|うちの羊が1匹、自分を犬だと思っててね。|b:coat t:straw
Heather|ヘザー|f|beekeeper|養蜂家|If you stay calm, the bees will ignore you.|落ち着いていれば、ハチは気にしないわ。|b:overall t:sun
Jack|ジャック|b|runner|かけっこ好き|I'm the fastest boy on the island. Race me!|ぼくは島でいちばん速いんだ。競走しよう！|b:tee
Fern|ファーン|f|cheese maker|チーズ職人|Good cheese needs three things: milk, salt, and time.|いいチーズに必要なのは3つ。牛乳と塩と時間よ。|b:dress t:bandana
Barney|バーニー|M|cloud watcher|雲の観察者|That cloud looks like my late cat.|あの雲、死んだうちの猫に似とるな。|b:sweater e:longbeard
Poppy|ポピー|f|dancer|踊り子|I can't stop dancing when the grass moves.|草が揺れると、踊らずにはいられないの。|b:skirt`,
  light: `
Stella|ステラ|f|stargazer|星の観察者|The brightest star is not always the closest.|いちばん明るい星が、いちばん近いとは限らないの。|b:robe g
Angus|アンガス|M|lighthouse helper|灯台の手伝い|There are ninety-nine steps. My knees know every one.|階段は99段。わしのひざは全部覚えとる。|b:coat t:cap
Joel|ジョエル|m|lens polisher|レンズ磨き|One fingerprint can hide a whole ship.|指紋ひとつで、船が1隻隠れちまうんだ。|b:vest
Wendy|ウェンディ|g|shell collector|貝がら集め|If you listen to this shell, it says good morning.|この貝を耳に当てると、おはようって言うの。|b:child t:sun`,
  dock: `
Marlin|マーリン|m|fisherman|漁師|The fish are biting early this morning.|今朝は魚の食いつきが早いぞ。|b:overall t:bandana e:beard
Nettie|ネティ|f|net maker|網職人|A small hole can lose a big fish.|小さな穴ひとつで、大きな魚を逃すのよ。|b:sweater t:bandana
Skip|スキップ|b|cabin boy|見習い水夫|I get seasick, but I still want to be a captain.|船酔いするけど、それでも船長になりたいんだ。|b:sweater t:cap
Bertha|バーサ|F|soup seller|スープ売り|Eat something warm. The sea wind is cruel.|温かいものをお食べ。海の風は厳しいからね。|b:dress x:shawl
Drake|ドレイク|m|shipbuilder|船大工|A ship is a promise made of wood.|船ってのは、木でできた約束なんだ。|b:vest
Gulliver|ガリバー|m|traveler|旅人|I came for one night. That was six years ago.|一晩だけのつもりだったんだ。それが6年前さ。|b:coat x:pack t:bowler
Shelly|シェリー|f|ticket seller|切符売り|The next boat leaves when everyone is ready.|次の船は、みんなの準備ができたら出ます。|b:jacket t:captain`,
};
const MAIN = {
  city: `
Victoria|ヴィクトリア|f|lawyer|弁護士|Read every word before you sign anything.|サインする前に、一語残らず読みなさい。|b:coat g
Edmund|エドマンド|m|banker|銀行員|Save a little every day, and it becomes a lot.|毎日少しずつ貯めれば、大きな額になりますよ。|b:vest x:tie t:bowler
Sophie|ソフィー|f|journalist|記者|May I ask you a few questions for the newspaper?|新聞のために、少し質問してもいいですか？|b:coat t:beret x:satchel
Arthur|アーサー|M|professor|教授|The more I learn, the less I know.|学べば学ぶほど、知らないことが増えるのだよ。|b:robe g e:beard
Grace|グレース|f|singer|歌手|I sing better when someone is listening.|だれかが聴いてくれると、もっとうまく歌えるの。|b:dress h:wavy
Henry|ヘンリー|m|architect|建築家|A good building makes people look up.|いい建物は、人を上に向かせるんだ。|b:coat g
Ruby|ルビー|g|street singer|街角の歌い手|If you like my song, please clap!|歌が気に入ったら、拍手してね！|b:child h:tails
Max|マックス|b|newspaper boy|新聞売り|Extra! Extra! The missing cat has come home!|号外だよ！ 迷子の猫が帰ってきたよ！|b:vest t:cap
Eleanor|エレノア|F|countess|伯爵夫人|Manners cost nothing, my dear.|礼儀にお金はかからないのよ。|b:dress t:sun
Sam|サム|m|street cleaner|街の清掃員|A clean street makes a kind city.|きれいな通りは、優しい街をつくるんです。|b:overall t:cap
Violet|ヴァイオレット|f|perfumer|調香師|Smell can bring back a lost memory.|香りは、失った記憶を呼び戻してくれるの。|b:skirt
Isaac|アイザック|m|inventor|発明家|It didn't explode this time. That's progress!|今回は爆発しなかった。進歩だよ！|b:coat h:curly g
Molly|モリー|f|waitress|給仕|Today's special is onion soup with cheese.|本日のおすすめは、チーズ入り玉ねぎスープです。|b:dress h:pony
Conrad|コンラッド|m|judge|裁判官|I listen to both sides before I decide.|私は両方の話を聞いてから決める。|b:robe e:goatee
Penny|ペニー|g|coin collector|コイン集め|This coin has a hole in it. Is it still money?|このコイン、穴があいてる。これでもお金かな？|b:child
Victor|ヴィクター|m|clock tower keeper|時計塔の番人|If I'm late, the whole city is late.|私が遅れると、街じゅうが遅れるんだ。|b:jacket e:stache
Josephine|ジョセフィン|f|chef|料理長|Taste it first. Then add the salt.|まず味見。塩はそのあとよ。|b:coat t:chef
Albert|アルバート|M|chess player|チェスの名人|Think slowly, and move quickly.|ゆっくり考え、すばやく動かすのじゃ。|b:vest h:bald g
Naomi|ナオミ|f|translator|翻訳家|Some words refuse to cross the border.|国境を越えたがらない言葉もあるんです。|b:yukata g
Dennis|デニス|m|bus conductor|馬車の車掌|Please hold on tight. The road is bumpy.|しっかりつかまってください。道がでこぼこなので。|b:jacket t:cap
Amelia|アメリア|f|explorer|探検家|A map only shows where others have been.|地図に載っているのは、だれかが行った場所だけよ。|b:vest x:pack t:helmet
Toby|トビー|b|magician|小さな手品師|Pick a card, but don't show it to me.|カードを1枚選んで。ぼくには見せないでね。|b:robe t:bowler
Harriet|ハリエット|F|bookseller|本屋|Buy the book that you can't put back.|棚に戻せない本を、お買いなさい。|b:dress g x:shawl
Kenji|ケンジ|m|sushi chef|すし職人|I practiced cooking rice for three years.|米の炊き方を、3年練習しました。|b:yukata t:bandana
Bella|ベラ|f|hairdresser|美容師|A new haircut can change your whole week.|髪型を変えるだけで、1週間が変わるわ。|b:skirt h:side
Marcus|マーカス|m|city guard|街の衛兵|Please don't run near the fountain.|噴水のそばでは走らないでください。|b:jacket
Yuki|ユキ|f|calligrapher|書道家|One line shows your heart.|一本の線に、心が表れます。|b:yukata h:long
Leonard|レナード|m|violin maker|バイオリン職人|It takes me two hundred hours to make one violin.|1丁のバイオリンに、200時間かかります。|b:vest x:apron
Mabel|メイベル|g|twin sister|双子の姉|My sister looks just like me, but I'm older.|妹は私にそっくりだけど、私のほうがお姉さんよ。|b:child h:bob t:bow
Maisie|メイジー|g|twin sister|双子の妹|She is only five minutes older than me!|お姉ちゃんは、たった5分早いだけ！|b:child h:bob t:flower
Rupert|ルパート|M|antique dealer|骨とう屋|It's not old. It's experienced.|古いのではない。経験豊富なのだ。|b:coat e:stache t:bowler
Diana|ダイアナ|f|fencer|剣術の選手|Your feet win the match, not your hands.|試合に勝つのは手じゃなく、足よ。|b:jacket h:pony
Omar|オマール|m|spice merchant|香辛料商人|Be careful! One spoon of this is enough.|気をつけて！ これはひとさじで十分だ。|b:robe t:bandana e:beard
Julia|ジュリア|f|actress|女優|I cried on stage, and then I really cried.|舞台で泣いたら、本当に泣けてきちゃった。|b:skirt h:wavy
Ned|ネッド|m|window cleaner|窓ふき|From up there, everyone looks friendly.|あの高さから見ると、みんな仲よしに見えるよ。|b:overall
Rachel|レイチェル|f|scientist|科学者|Let's test it before we believe it.|信じる前に、試してみましょう。|b:coat g h:pony
Dominic|ドミニク|m|pianist|ピアニスト|Silence is also part of the music.|静けさも、音楽の一部なんだ。|b:coat x:bow
Peggy|ペギー|F|knitter|編み物名人|I made this scarf for no one. Would you wear it?|だれのためでもなくマフラーを編んだの。使ってくれる？|b:sweater x:shawl g
Jamal|ジャマール|m|drummer|太鼓奏者|Your heart is the first drum you ever heard.|心臓は、きみが最初に聞いた太鼓だよ。|b:tee h:afro
Lucy|ルーシー|g|cat owner|猫の飼い主|Have you seen a white cat with one black ear?|片方だけ耳が黒い白猫を見なかった？|b:child h:sidebraid
Raymond|レイモンド|m|tour guide|観光案内人|On your left, you can see the old city wall.|左手に見えますのが、古い城壁です。|b:jacket t:captain
Celeste|セレステ|f|harp player|ハープ奏者|My fingers hurt, but the song isn't finished.|指が痛いけど、曲はまだ終わっていないの。|b:robe h:long
Colin|コリン|b|puzzle lover|パズル好き|What gets wetter the more it dries?|ふけばふくほどぬれるもの、なーんだ？|b:sweater g
Audrey|オードリー|f|dressmaker|ドレス職人|Wear what makes you stand up straight.|背筋が伸びる服を着なさい。|b:dress h:part
Pierre|ピエール|m|pastry chef|菓子職人|Dessert is not extra. It is necessary.|デザートはおまけじゃない。必要なものだ。|b:dress t:chef e:stache
Tessa|テッサ|f|taxi driver|馬車の御者|Tell me where you want to go, and hurry up!|行き先を言って。さあ、急いで！|b:vest t:cap
Winston|ウィンストン|M|retired general|元将軍|The best battle is the one you avoid.|最良の戦いとは、避けられた戦いだ。|b:jacket e:stache
Kiko|キコ|g|origami maker|折り紙名人|This paper used to be a bill.|この紙、もとは請求書だったの。|b:yukata h:buns
Gordon|ゴードン|m|firefighter|消防士|Run away first, and call for help next.|まず逃げて、それから助けを呼ぶんだ。|b:coat t:helmet
Selma|セルマ|f|fortune teller|占い師|I see a long journey. Also, your shoe is untied.|長い旅が見えます。あと、靴ひもがほどけています。|b:robe t:bandana`,
  harbor: `
Nelson|ネルソン|m|captain|船長|The sea respects those who prepare.|海は、備える者に敬意を払う。|b:coat t:captain e:beard
Sandy|サンディ|f|crane operator|荷揚げ係|Watch your head! A box is coming down.|頭に気をつけて！ 箱が降りてくるよ。|b:overall t:helmet
Rico|リコ|m|sailor|水夫|I've seen whales sleep standing up.|クジラが立ったまま眠るのを見たことがあるぜ。|b:tee t:bandana
Beth|ベス|f|customs officer|税関職員|Do you have anything to declare?|何か申告するものはありますか？|b:jacket t:cap
Gus|ガス|M|knot expert|結び方の名人|A good knot is easy to tie and hard to break.|いい結び目は、結びやすくて、ほどけにくい。|b:sweater e:longbeard t:knit
Nemo|ニモ|b|sea dreamer|海にあこがれる子|How deep is the deepest part of the sea?|海のいちばん深いところは、どのくらい深いの？|b:sweater
Maya|マヤ|f|diver|潜水士|It's another world under the waves.|波の下は、もうひとつの世界よ。|b:tee h:side
Carlos|カルロス|m|fishmonger|魚屋|If it smells like the sea, it's fresh.|海の香りがするなら、新鮮だよ。|b:tee x:apron
Dora|ドーラ|F|sail mender|帆の修理屋|I have repaired more sails than I can count.|数えきれないほどの帆を直してきたよ。|b:vest g
Hank|ハンク|m|dock worker|港の作業員|Lift with your legs, not your back.|腰じゃなく、足で持ち上げるんだ。|b:overall h:buzz
Lola|ローラ|f|parrot trainer|オウムの調教師|My parrot speaks better English than I do.|うちのオウム、私より英語がうまいの。|b:skirt t:sun
Ahab|エイハブ|M|old whaler|年老いた船乗り|I once chased a whale. Now I just wave to it.|昔はクジラを追った。今は手をふるだけだ。|b:coat t:bowler
Coco|ココ|g|gull feeder|カモメ好き|That seagull stole my sandwich!|あのカモメが、私のサンドイッチを取った！|b:child
Ivan|イワン|m|foreign sailor|外国の船乗り|Your language is hard, but your people are kind.|この国の言葉は難しい。でも、人は優しい。|b:coat t:knit`,
  farm: `
Abel|アベル|m|wheat farmer|小麦農家|If it doesn't rain soon, we'll be in trouble.|早く雨が降らないと、困ったことになる。|b:overall t:straw
Betty|ベティ|f|egg farmer|卵農家|The brown hen is the boss here.|ここのボスは、あの茶色いめんどりよ。|b:dress t:bandana
Joshua|ジョシュア|m|horse trainer|馬の調教師|Never stand behind a nervous horse.|おびえた馬の後ろに立っちゃだめだ。|b:vest
Pumpkin|パンプキン|b|pumpkin grower|かぼちゃ育て|My pumpkin is heavier than I am!|ぼくのかぼちゃ、ぼくより重いんだ！|b:overall t:straw
Mildred|ミルドレッド|F|jam maker|ジャム職人|Stir it slowly, or it will burn.|ゆっくり混ぜないと、焦げてしまうよ。|b:dress t:sun
Clyde|クライド|m|farm mechanic|農具の修理屋|I fixed it with a spoon and some string.|スプーンとひもで直しておいたよ。|b:overall t:cap
Peach|ピーチ|g|fruit picker|果物つみ|The best peach is always at the top.|いちばんいい桃は、いつもてっぺんにあるの。|b:child t:straw
Russell|ラッセル|m|potato farmer|じゃがいも農家|Potatoes don't talk, but they are good company.|じゃがいもは話さないが、いい相棒だ。|b:overall e:beard
Ginger|ジンジャー|f|milkmaid|乳しぼり|I get up at four, even on holidays.|休みの日でも、4時に起きるのよ。|b:dress h:braids
Homer|ホーマー|M|old farmer|老農夫|I plant trees that I will never sit under.|わしは、自分が木陰で休むことのない木を植えとる。|b:overall t:straw e:longbeard
Nora|ノーラ|f|veterinarian|獣医|Animals can't say where it hurts, so I watch closely.|動物は痛い場所を言えないから、よく見るの。|b:coat g
Pablo|パブロ|m|chili farmer|唐辛子農家|The small red ones are the hottest.|小さくて赤いのが、いちばん辛いよ。|b:tee t:straw
Amber|アンバー|f|honey seller|はちみつ売り|One bee makes only a tiny spoon of honey.|1匹のハチが作れるのは、ほんの小さなひとさじよ。|b:dress
Wesley|ウェズリー|b|scarecrow maker|かかし職人|The birds are friends with my scarecrow now.|鳥たち、今じゃぼくのかかしと友達なんだ。|b:overall t:bowler`,
  village: `
Mimosa|ミモザ|f|innkeeper|宿屋の主人|Every room has a window facing the flowers.|どの部屋にも、花に面した窓があります。|b:dress t:flower
Bernard|バーナード|M|village chief|村長|A small village has big ears.|小さな村には、大きな耳があるものじゃ。|b:robe e:longbeard
Joan|ジョーン|f|potter|陶芸家|I broke ten bowls to make this one.|この一つを作るために、10個割ったの。|b:tee x:apron
Peter|ピーター|m|milkman|牛乳配達|Good morning! Your milk is at the door.|おはようございます！ 牛乳は玄関に置きました。|b:jacket t:cap
Susie|スージー|g|rope jumper|なわとび名人|I jumped two hundred times without stopping!|止まらずに200回も跳んだよ！|b:child h:tails
Robin|ロビン|b|treehouse builder|木の家を作る子|You need a password to enter my treehouse.|ぼくの木の家に入るには、合言葉がいるよ。|b:tee
Edna|エドナ|F|quilt maker|キルト職人|This quilt was made from my children's old clothes.|このキルトは、子どもたちの古着で作ったの。|b:dress g
Frank|フランク|m|blacksmith|かじ屋|Hit the iron while it's hot.|鉄は熱いうちに打て、だ。|b:tee x:apron e:beard
Holly|ホリー|f|weaver|機織り|Pull one thread, and the whole cloth moves.|糸を1本引くと、布全体が動くのよ。|b:skirt h:sidebraid
Alfred|アルフレッド|M|doctor|村の医者|Laugh twice a day, and call me less often.|1日2回笑いなさい。そうすれば、わしの出番も減る。|b:coat g
Jenny|ジェニー|f|dog walker|犬の散歩係|I'm not walking the dogs. They are walking me.|私が犬を散歩させてるんじゃなくて、犬が私を散歩させてるの。|b:sweater
Norman|ノーマン|m|roofer|屋根職人|I like high places, but I'm afraid of birds.|高い所は好きだけど、鳥が怖いんだ。|b:overall t:cap
Tilly|ティリー|g|tea party host|お茶会の主役|You're late! The tea party has already started.|遅いわよ！ お茶会はもう始まってるの。|b:child t:sun
Eugene|ユージーン|m|candle maker|ろうそく職人|A candle loses nothing by lighting another one.|ろうそくは、別のろうそくに火を分けても減らないんだ。|b:vest
Lorna|ローナ|f|midwife|助産師|I was there when half of this village was born.|この村の半分は、私が取り上げたのよ。|b:dress x:shawl
Barry|バリー|m|beer brewer|飲み物職人|My ginger ale is famous in three villages.|おれのジンジャーエールは、3つの村で有名だ。|b:vest e:stache x:apron`,
  beach: `
Kai|カイ|m|surfer|サーファー|Wait for the right wave, and don't look down.|いい波を待って、下を見ないことさ。|b:tee h:side
Luna|ルナ|f|shell artist|貝がら細工師|The sea gives me new materials every morning.|海が毎朝、新しい材料をくれるの。|b:skirt t:sun
Dylan|ディラン|m|lifeguard|海の監視員|Please don't swim past the red flag.|赤い旗より先では、泳がないでください。|b:tee t:cap
Shelby|シェルビー|g|sandcastle builder|砂の城職人|Don't step there! That's the queen's bedroom.|そこ踏んじゃだめ！ 女王様の寝室なの。|b:child t:sun
Barnaby|バーナビー|M|treasure hunter|宝探し名人|I found a spoon, a boot, and no treasure.|見つけたのはスプーンと長靴。宝物はなしだ。|b:vest t:bandana e:beard
Hana|ハナ|f|ice cream seller|アイス売り|Hurry up! Your ice cream is melting.|急いで！ アイスが溶けちゃうよ。|b:yukata x:apron
Tomas|トマス|m|guitar player|ギター弾き|I only know three songs, but I play them well.|3曲しか知らないけど、その3曲はうまいんだ。|b:tee h:curly
Pippa|ピッパ|f|photographer|写真家|Stay there! The light is perfect.|そのまま動かないで！ 光が最高なの。|b:vest x:satchel
Ziggy|ジギー|b|crab chaser|カニ追い|Crabs walk sideways because they're shy.|カニが横に歩くのは、恥ずかしがりだからだよ。|b:tee
Winnie|ウィニー|F|sunset watcher|夕日を見る人|I haven't missed a sunset in ten years.|10年間、夕日を一度も見逃していないの。|b:yukata
Marlon|マーロン|m|coconut seller|ヤシの実売り|Shake it. If you hear water, it's good.|ふってみな。水の音がすれば、おいしいよ。|b:tee t:straw
Sunny|サニー|f|yoga teacher|ヨガの先生|Breathe in the sea, and breathe out your worries.|海を吸って、心配事を吐き出しましょう。|b:tee h:topknot`,
  hills: `
Flora|フローラ|f|botanist|植物学者|This flower blooms for only one night.|この花は、一晩しか咲かないの。|b:coat t:sun g
Basil|バジル|m|gardener|庭師|Weeds are just flowers in the wrong place.|雑草とは、場所を間違えた花のことさ。|b:overall t:straw
Melody|メロディ|f|flute player|笛吹き|The hills repeat everything I play.|丘が、私の演奏を全部くり返してくれるの。|b:robe t:flower
Archie|アーチー|b|butterfly chaser|ちょう追い|I almost caught it! It was this big!|もう少しで捕まえられたのに！ こんなに大きかったんだ！|b:tee x:pack
Rosemary|ローズマリー|F|perfume farmer|香草農家|Rub this leaf and smell your fingers.|この葉をこすって、指の香りをかいでごらん。|b:dress t:sun
Vincent|ヴィンセント|m|landscape painter|風景画家|I have painted this hill one hundred times.|この丘を、もう100回も描いたよ。|b:sweater t:beret e:goatee
Bonnie|ボニー|g|flower crown maker|花かんむり職人|Sit still, and I'll make you a crown.|じっとしてて。かんむりを作ってあげる。|b:child t:flower
Desmond|デズモンド|m|hiker|山歩き好き|The view is worth the climb.|登る価値のある眺めだよ。|b:sweater x:pack t:knit
Camilla|カミラ|f|picnic planner|ピクニック係|I brought sandwiches for ten, but I'm alone.|サンドイッチを10人分持ってきたのに、ひとりなの。|b:skirt t:sun
Cuthbert|カスバート|M|napper|昼寝の達人|I'm not sleeping. I'm resting my eyes.|寝とらんよ。目を休めとるだけじゃ。|b:vest t:straw`,
  lake: `
Serena|セレナ|f|swan keeper|白鳥の世話係|Swans look calm, but their feet are always busy.|白鳥は優雅に見えて、足はいつも忙しいの。|b:robe h:long
Gilbert|ギルバート|m|boatman|船頭|Step in the middle, or we'll both get wet.|真ん中に乗って。でないと、二人ともぬれるよ。|b:vest t:straw
Crystal|クリスタル|f|glassblower|ガラス職人|Glass is sand that remembers fire.|ガラスは、火を覚えている砂なのよ。|b:tee x:apron
Elliot|エリオット|b|reflection finder|水鏡の観察家|The boy in the water copies everything I do.|水の中の子が、ぼくのまねばかりするんだ。|b:sweater
Mavis|メイヴィス|F|duck feeder|アヒルのおばあさん|The ducks know my footsteps.|アヒルたちは、私の足音を知っているの。|b:coat x:shawl
Lance|ランス|m|knight in training|騎士見習い|I protect this lake. Mostly from litter.|おれはこの湖を守っている。おもにゴミからな。|b:jacket h:quiff
Dawn|ドーン|f|early riser|早起きさん|You should see the lake before sunrise.|日の出前の湖を、ぜひ見てほしいな。|b:sweater h:bob
Puddle|パドル|g|puddle jumper|水たまり好き|My boots are new, so I need a puddle.|長靴が新しいから、水たまりが必要なの。|b:child`,
  ruins: `
Howard|ハワード|m|archaeologist|考古学者|Don't touch it! It has been there for a thousand years.|触らないで！ 1000年もそこにあったんだ。|b:vest t:sun x:satchel
Cleo|クレオ|f|historian|歴史家|History is a conversation with the dead.|歴史とは、亡くなった人との会話なの。|b:robe g
Digby|ディグビー|m|excavator|発掘係|I dug for a month and found my own shovel.|1か月掘って、出てきたのは自分のシャベルさ。|b:overall t:helmet
Sage|セージ|M|hermit|仙人|I moved here for the silence. Then you came.|静けさを求めて越してきた。そこへきみが来た。|b:robe e:longbeard h:bald
Echo|エコー|g|echo player|こだま遊び|Say hello to the wall, and it answers!|壁にこんにちはって言うと、返事するよ！|b:child`,
  snow: `
Bjorn|ビョルン|m|mountain guide|山の案内人|If the snow is quiet, be careful.|雪が静かなときは、気をつけろ。|b:coat t:knit e:beard
Ingrid|イングリッド|f|ski teacher|スキーの先生|Falling is the first lesson.|転ぶことが、最初の授業よ。|b:sweater t:knit x:scarf
Nils|ニルス|b|snowman maker|雪だるま職人|My snowman needs a nose. Do you have a carrot?|雪だるまに鼻がいるんだ。にんじん持ってない？|b:coat t:knit x:scarf
Astrid|アストリッド|F|soup cook|スープ作りの名人|Hot soup can solve half of your problems.|温かいスープは、悩みの半分を解決するよ。|b:dress x:shawl
Lars|ラース|m|ice carver|氷の彫刻家|My work disappears every spring.|おれの作品は、毎年春に消えるんだ。|b:sweater x:scarf t:knit`,
  moonwood: `
Selene|セレーネ|f|moon priestess|月の巫女|Follow the moonlight, not the shadows.|影ではなく、月の光をたどりなさい。|b:robe h:long
Mortimer|モーティマー|m|mushroom hunter|きのこ狩り|The glowing ones are not for eating.|光っているやつは、食べるものじゃない。|b:coat x:satchel t:bowler
Owlen|オーレン|b|night watcher|夜ふかしの子|I'm not afraid of the dark. Well, maybe a little.|暗いのなんて怖くないよ。まあ、ちょっとだけ。|b:robe`,
  canyon: `
Sierra|シエラ|f|rock climber|岩登り名人|Trust your rope, and then trust yourself.|ロープを信じて、それから自分を信じるの。|b:tee x:pack
Dusty|ダスティ|m|caravan driver|隊商の御者|Water is worth more than gold out here.|ここでは、水は金より価値があるんだ。|b:vest t:bandana e:beard
Amina|アミナ|f|carpet seller|じゅうたん売り|It took my mother one year to weave this carpet.|母は1年かけて、このじゅうたんを織ったの。|b:robe t:bandana`,
};
// ヒビキ島の住人（第7章から）。番号を変えないよう、いちばん後ろに足す
const ISLE = {
  cove: `
Keoni|ケオニ|m|fisher|漁師|The fish here are shy. They never answer me either.|ここの魚は恥ずかしがり屋でね。魚まで返事をしないんだ。|b:tee t:bandana
Lani|ラニ|f|shell collector|貝がら集めの人|Hold a shell to your ear. It is the only thing here that listens.|貝を耳に当ててみて。ここで話を聞いてくれるのは、貝だけなの。|b:tee t:flower
Bako|バコ|M|net mender|網の修理屋|Every hole in a net has a story, but the fish tell it better.|網の穴には、ひとつずつ物語がある。まあ、魚のほうが話はうまいがな。|b:vest t:straw
Tala|タラ|f|juice seller|ジュース売り|One mango juice, or two? Always say two.|マンゴージュースは1杯？ 2杯？ 答えはいつも2杯よ。|b:tee t:sun
Pono|ポノ|b|boat racer|小舟の選手|I am the second fastest on this island! There are two of us.|ぼく、この島で2番目に速いんだ！ 全部で2人だけど。|b:tee
Olu|オル|F|storyteller|語り部のおばあさん|I tell long stories. Somebody has to fill the silence.|わたしの話は長いよ。だれかが静けさを埋めなくちゃね。|b:robe`,
  jungle: `
Tiko|ティコ|m|drum maker|太鼓職人|A good drum asks a question, and your feet answer.|いい太鼓が問いかけると、足が勝手に返事をするんだ。|b:vest t:leaf
Suri|スーリ|f|bird watcher|鳥の観察者|That bird says the same thing every morning. I think it is my name.|あの鳥、毎朝同じことを言うの。わたしの名前だと思うな。|b:vest x:satchel
Bram|ブラム|m|bamboo cutter|竹取り|Bamboo grows while you sleep. I have never caught it.|竹は寝ている間に伸びるんだ。現場を見たことは一度もないけどね。|b:overall
Juno|ジュノ|g|tree climber|木登り名人|I can see my house from up there! It is right under the tree.|上からだと、うちが見えるの！ 木の真下にあるんだけどね。|b:tee`,
  reef: `
Marlo|マーロ|m|pearl diver|真珠とり|The best pearls hide in the ugliest shells. People are like that too.|最高の真珠は、いちばん不格好な貝の中にある。人も同じさ。|b:tee
Coralie|コラリー|f|reef guide|浅瀬の案内人|Please walk slowly. The coral has lived here longer than we have.|ゆっくり歩いてね。さんごは、わたしたちより長くここに住んでるの。|b:tee t:sun
Dip|ディップ|b|crab friend|カニの友だち|My crab only walks sideways. We take a long time to get home.|ぼくのカニ、横にしか歩かないんだ。だから帰るのに時間がかかる。|b:tee`,
  spring: `
Yuzu|ユズ|f|inn owner|宿のおかみ|Leave your shoes at the door, and your worries too.|くつは入り口で脱いでね。心配ごとも、そこに置いていって。|b:yukata h:buns
Hoshi|ホシ|M|bath expert|風呂の達人|I came for one night. That was eleven years ago.|一晩だけ泊まるつもりだった。あれは11年前のことじゃ。|b:yukata
Momo|モモ|g|towel helper|タオル係|I fold one hundred towels a day! Well, almost ten.|1日に100枚もタオルをたたむの！ えっと、だいたい10枚。|b:yukata
Ren|レン|m|cook|料理人|The mountain boils my eggs for free. I only bring the salt.|山がただでたまごをゆでてくれる。おれが用意するのは塩だけさ。|b:tunic t:chef`,
  hill: `
Vega|ベガ|f|star map painter|星図の絵描き|I need more blue paint. The sky keeps getting bigger.|青い絵の具が足りないの。空がどんどん広がっていくんだもの。|b:coat t:beret
Orin|オリン|M|clock keeper|時計番|Stars are never late. It is my clock that hurries.|星は遅れたりせん。急いでおるのは、わしの時計のほうじゃ。|b:robe g`,
};
export const HELLO = { child: [['Hi, {n}!', '{n}、やっほー！'], ['Hey! Do you want to play?', 'ねえ！ 遊ばない？'], ['You came back!', 'また来てくれた！']], adult: [['Hello, {n}. How are you today?', 'こんにちは、{n}。調子はどう？'], ['Nice to see you, {n}.', '会えてうれしいよ、{n}。'], ['Good to see you again.', 'また会えたね。'], ['What a lovely day!', 'いい日だね！']], elder: [['Well, well. Hello there, {n}.', 'おやおや。こんにちは、{n}。'], ['Take your time, {n}.', 'ゆっくりしていきなさい、{n}。']] };
export const RESIDENTS = [];
for (const [region, set] of [['island', ISLAND], ['main', MAIN], ['isle', ISLE]]) for (const place in set) for (const l of set[place].trim().split('\n')) {
  const [en, ja, age, job, jobJa, line, lineJa, hint = ''] = l.split('|'), o = { acc: [] };
  for (const t of hint.split(' ')) { if (t === 'g') o.glasses = 1; else { const [k, v] = t.split(':'); if (k === 'b') o.body = v; if (k === 't') o.hat = v; if (k === 'h') o.hair = v; if (k === 'e') o.beard = v; if (k === 'x') o.acc.push(v); } }
  RESIDENTS.push({ id: 'z' + RESIDENTS.length, region, place, en, ja, age, job, jobJa, line, lineJa, o });
}
