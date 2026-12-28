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
Olu|オル|F|storyteller|語り部のおばあさん|I tell long stories. Somebody has to fill the silence.|わたしの話は長いよ。だれかが静けさを埋めなくちゃね。|b:robe
Mano|マノ|m|ferry rower|渡し舟のこぎ手|I row to the other side every day. The other side is also this island.|毎日、向こう岸までこぐんだ。向こう岸も、この島だけどね。|b:tee t:straw
Leila|レイラ|f|rope braider|縄を編む人|One thread breaks. Three threads hold a ship.|糸は1本だと切れる。3本なら、船だってつなげるの。|b:dress h:braids
Uma|ウマ|F|soup cook|スープ作りのおばあさん|You look hungry. No? Well, eat anyway.|おなかがすいた顔をしてるね。違う？ まあ、食べておいき。|b:dress x:apron
Beni|ベニ|g|bottle finder|びん拾いの子|I found an empty bottle! I put my hello inside.|からっぽのびんを拾ったの！ 「こんにちは」を入れておいたよ。|b:child t:flower`,
  jungle: `
Tiko|ティコ|m|drum maker|太鼓職人|A good drum asks a question, and your feet answer.|いい太鼓が問いかけると、足が勝手に返事をするんだ。|b:vest t:leaf
Suri|スーリ|f|bird watcher|鳥の観察者|That bird says the same thing every morning. I think it is my name.|あの鳥、毎朝同じことを言うの。わたしの名前だと思うな。|b:vest x:satchel
Bram|ブラム|m|bamboo cutter|竹取り|Bamboo grows while you sleep. I have never caught it.|竹は寝ている間に伸びるんだ。現場を見たことは一度もないけどね。|b:overall
Juno|ジュノ|g|tree climber|木登り名人|I can see my house from up there! It is right under the tree.|上からだと、うちが見えるの！ 木の真下にあるんだけどね。|b:tee
Fig|フィグ|M|herb doctor|薬草の医者|This leaf is good for a cold. That one is good for a joke.|この葉はかぜに効く。あっちの葉は、冗談に効く。|b:robe e:longbeard
Mosi|モシ|m|trail guide|森の案内人|If you get lost, stay calm. I get lost every day.|迷っても、あわてないこと。おれなんか毎日迷ってる。|b:vest x:pack
Lulua|ルルア|f|flower dyer|花染め職人|Red comes from the root, and blue comes from patience.|赤は根から、青はがまんから生まれるの。|b:dress x:apron
Taro|タロ|b|bug collector|虫あつめの子|This beetle has six legs. I counted them twice!|このカブトムシ、足が6本もある！ 2回数えたもん！|b:tee x:satchel`,
  reef: `
Marlo|マーロ|m|pearl diver|真珠とり|The best pearls hide in the ugliest shells. People are like that too.|最高の真珠は、いちばん不格好な貝の中にある。人も同じさ。|b:tee
Coralie|コラリー|f|reef guide|浅瀬の案内人|Please walk slowly. The coral has lived here longer than we have.|ゆっくり歩いてね。さんごは、わたしたちより長くここに住んでるの。|b:tee t:sun
Dip|ディップ|b|crab friend|カニの友だち|My crab only walks sideways. We take a long time to get home.|ぼくのカニ、横にしか歩かないんだ。だから帰るのに時間がかかる。|b:tee
Isolde|イゾルデ|F|sea poet|海の詩人|The wave says "hush," and the sand says "yes."|波が「しいっ」と言うと、砂が「はい」と言うのよ。|b:dress x:shawl
Ondo|オンド|m|salt maker|塩づくり|I turn the sea into dinner. Slowly.|海を晩ごはんに変えるのが仕事さ。ゆっくりとね。|b:tee t:bandana
Fifi|フィフィ|g|splash expert|水しぶき名人|Stand there. No, a little closer. Perfect!|そこに立って。もうちょっと近く。うん、完ぺき！|b:child`,
  spring: `
Yuzu|ユズ|f|inn owner|宿のおかみ|Leave your shoes at the door, and your worries too.|くつは入り口で脱いでね。心配ごとも、そこに置いていって。|b:yukata h:buns
Hoshi|ホシ|M|bath expert|風呂の達人|I came for one night. That was eleven years ago.|一晩だけ泊まるつもりだった。あれは11年前のことじゃ。|b:yukata
Momo|モモ|g|towel helper|タオル係|I fold one hundred towels a day! Well, almost ten.|1日に100枚もタオルをたたむの！ えっと、だいたい10枚。|b:yukata
Ren|レン|m|cook|料理人|The mountain boils my eggs for free. I only bring the salt.|山がただでたまごをゆでてくれる。おれが用意するのは塩だけさ。|b:tunic t:chef
Goro|ゴロ|m|firewood carrier|まき運び|The baths do not need firewood. Nobody has told my boss.|温泉にまきはいらないんだ。親方には、まだだれも言ってない。|b:overall
Sayo|サヨ|F|steam bun seller|蒸しまんじゅう売り|Hot buns! Careful, they are hotter than the gossip.|熱々のおまんじゅう！ うわさ話より熱いから、気をつけて。|b:yukata x:apron
Tatsuo|タツオ|M|retired sailor|元船乗り|My knees tell the weather better than the sky.|天気のことは、空よりわしのひざのほうがくわしい。|b:yukata e:stache
Aoi|アオイ|f|music teacher|音楽の先生|Every bathroom is a concert hall.|お風呂場は、どこでもコンサートホールなのよ。|b:yukata h:long
Kota|コタ|b|bath racer|お風呂の選手|I can stay in the hot bath for one minute! ...Fifty seconds.|ぼく、熱いお風呂に1分も入れるよ！ ……50秒。|b:yukata
Nori|ノリ|m|bath cleaner|風呂そうじ係|I scrub, I rinse, I sing. The order is important.|こする、流す、歌う。この順番が大事なんだ。|b:tee t:bandana`,
  hill: `
Vega|ベガ|f|star map painter|星図の絵描き|I need more blue paint. The sky keeps getting bigger.|青い絵の具が足りないの。空がどんどん広がっていくんだもの。|b:coat t:beret
Orin|オリン|M|clock keeper|時計番|Stars are never late. It is my clock that hurries.|星は遅れたりせん。急いでおるのは、わしの時計のほうじゃ。|b:robe g
Altair|アルタイル|m|night guard|夜の見はり番|Nothing happens at night. That is how I know I am good at this.|夜は何も起こらない。つまり、おれの腕がいいってことだ。|b:coat x:scarf
Lyra|リラ|f|harp player|竪琴ひき|This song has a gap in it. That is for you.|この曲には、すき間があるの。そこは、あなたの番よ。|b:dress h:long
Nova|ノバ|g|moon fan|月のファン|The moon follows me home every night!|お月さまはね、毎晩うちまでついてくるんだよ！|b:child t:bow
Ptolem|トレム|M|telescope maker|望遠鏡職人|People look through it to see far. I look through it to see small.|みんなは遠くを見るためにのぞく。わしは、小さいものを見るためにのぞく。|b:vest g`,
  market: `
Ravi|ラビ|m|spice seller|スパイス売り|Smell this. Now you will remember today forever.|これをかいでごらん。今日のことを、ずっと忘れなくなるよ。|b:vest t:bandana
Safi|サフィ|f|fabric seller|布売り|Touch it first. Your eyes can lie, but your fingers cannot.|まずは触ってみて。目はうそをつくけど、指はつかないから。|b:dress x:shawl
Gomez|ゴメス|m|hat seller|帽子屋|That hat was made for you. It just did not know your name.|その帽子は、きみのために作られたんだ。名前を知らなかっただけさ。|b:jacket t:bowler
Pepper|ペッパー|g|market runner|市場の使い走り|I can cross the market in ten seconds! Eleven if I smell cake.|市場を10秒で走れるの！ ケーキのにおいがしたら11秒。|b:child
Bao|バオ|m|noodle cook|めん料理人|A long noodle means a long life. Mine reaches the door.|めんが長いと長生きできる。うちのは、扉まで届くよ。|b:tunic t:chef
Dalia|ダリア|f|flower seller|花売り|Buy a flower for someone you forgot to thank.|お礼を言い忘れた人に、花を1本どう？|b:dress t:sun
Kofi|コフィ|m|drummer|太鼓たたき|Walk in rhythm, and even shopping becomes a dance.|リズムに乗って歩けば、買い物だって踊りになる。|b:tee h:afro
Greta-Lou|グレタルー|F|button collector|ボタン集めの人|I have nine hundred buttons and only two coats.|ボタンは900個あるの。コートは2着だけどね。|b:sweater x:shawl
Milo|ミロ|b|apprentice baker|パン屋の見習い|I burned the bread, so now it is called "mountain bread."|パンをこがしちゃった。だから「火山パン」って名前にしたんだ。|b:tunic t:chef
Hassan|ハッサン|m|tea master|お茶の名人|Sit down. The tea needs three minutes, and so do you.|座って。お茶には3分いる。あなたにもね。|b:robe t:bandana
Ines|イネス|f|letter writer|代筆屋|People tell me their feelings, and I find the spelling.|みんなが気持ちを話して、わたしがつづりを見つけるの。|b:coat g
Boris|ボリス|m|fish cutter|魚をさばく人|This fish was this big. No, no. THIS big.|この魚は、こんなに大きかったんだ。いやいや、こーんなに。|b:overall e:beard
Wren|レン子|f|bird seller|小鳥屋|I do not sell the birds. I introduce them.|小鳥は売らないの。紹介するだけよ。|b:vest t:leaf
Tuck|タック|b|marble champion|ビー玉の王者|I won this marble from my own grandfather.|このビー玉、じいちゃんに勝ってもらったんだ。|b:overall
Olga|オルガ|F|pickle maker|つけもの名人|A good pickle takes forty days. A good friend takes longer.|おいしいつけものは40日。いい友だちは、もっとかかるよ。|b:dress x:apron
Enzo|エンゾ|m|street juggler|大道芸人|Five balls, two hands, and one very brave cat.|玉が5つ、手が2つ、それととても勇敢なネコが1ぴき。|b:tee x:tie
Mei|メイ|f|paper artist|紙細工の職人|Fold it once more. Every crane was almost a mistake.|もう一回折ってみて。どの鶴も、失敗の一歩手前だったの。|b:yukata h:buns
Rufus|ルーファス|M|chess player|チェスの達人|I have been thinking about this move since breakfast.|この一手を、朝ごはんのときから考えておる。|b:sweater t:cap
Zola|ゾラ|f|fortune teller|占い師|I see a long road. It is behind you. You walked here.|長い道が見える。あなたの後ろに。歩いてきたのね。|b:robe t:bandana
Pip|ピップ|b|coin finder|コイン探しの子|Look down when you walk. That is my secret.|歩くときは下を見ること。それが秘密。|b:tee
Hugo-Lee|ヒューゴリー|m|knife sharpener|とぎ師|Sharp knives are safe. Dull people are dangerous.|切れる包丁は安全だ。危ないのは、ぼんやりした人さ。|b:overall t:cap
Salma|サルマ|f|date seller|干しくだもの売り|Try one. The second one costs money.|ひとつ食べてみて。2つ目からはお金をもらうわ。|b:dress t:bandana
Cosmo|コスモ|m|map seller|地図売り|This map is perfect. Only the island is wrong.|この地図は完ぺきだよ。島の形がちがうだけで。|b:coat x:satchel
Bibi|ビビ|g|balloon girl|風船売りの子|Hold it tight! The sky wants it back.|ぎゅっと持っててね！ 空が返してほしがってるから。|b:child t:bow`,
  terrace: `
Jun|ジュン|m|rice planter|田植え名人|Plant one, step back. Plant one, step back. That is my dance.|1本植えて、1歩下がる。1本植えて、1歩下がる。これがおれの踊りさ。|b:tee t:straw
Haru|ハル|f|water keeper|水の番人|Water goes to everyone, if we open the gate a little.|門を少しずつ開ければ、水はみんなに届くの。|b:overall t:straw
Bunta|ブンタ|M|scarecrow maker|かかし職人|My scarecrows are so good that my wife talks to them.|わしのかかしは出来がよすぎて、妻が話しかけておる。|b:vest t:straw
Sora|ソラ|b|frog catcher|カエルとりの子|The green frog is Kero. The other green frog is also Kero.|緑のカエルがケロ。もう1ぴきの緑のカエルも、ケロ。|b:tee
Tomoe|トモエ|F|rice ball master|おにぎり名人|Three presses. Not two, not four. Three.|にぎるのは3回。2回でも4回でもない、3回だよ。|b:yukata x:apron
Ash|アッシュ|m|kite maker|たこ職人|Up here, even heavy thoughts can fly.|ここなら、重たい考えごとだって空を飛ぶよ。|b:jacket x:scarf
Miyu|ミユ|f|tea picker|茶つみの人|Pick only the top two leaves, and thank the rest.|つむのは上の2枚だけ。残りの葉には、お礼を言うの。|b:yukata t:sun
Dan|ダン|m|goat keeper|ヤギ飼い|My goats climb better than I do. They laugh about it.|ヤギのほうが、おれより登るのがうまい。笑ってやがるんだ。|b:vest e:goatee
Kiri|キリ|g|cloud watcher|雲をながめる子|That cloud looks like a cloud. The best one today!|あの雲、雲の形してる。今日いちばんの雲だよ！|b:child`,
  temple: `
Ione|イオネ|f|shell scholar|貝の学者|Every shell grows around an empty space. So do most ideas.|貝はみんな、からっぽの空間のまわりに育つの。考えも、たいていそう。|b:robe g
Silas|サイラス|M|silent monk|沈黙の修行者|I have not spoken for ten years. Oh. Never mind.|わしは10年間、口をきいておらん。……おっと。まあよい。|b:robe h:bald
Petra|ペトラ|f|stone carver|石工|The statue was already inside. I only opened the door.|像は、もともと石の中にいたの。わたしは扉を開けただけ。|b:overall t:bandana
Cato|ケイトー|m|temple student|神殿の学生|I have one hundred questions. May I start with the easy ones?|質問が100個あります。簡単なのから始めてもいいですか？|b:robe x:satchel
Thea|テア|F|candle keeper|ろうそく係|I light one for each person who listened today.|今日、人の話を聞いた人の数だけ、火をともすのよ。|b:robe x:shawl
Rook|ルーク|b|echo tester|こだま調べの子|Hello! ...It said hello back! It always does!|こんにちはー！ ……返ってきた！ いつも返ってくるんだ！|b:tee
Mirelle|ミレル|f|choir singer|聖歌隊の歌手|The best part of a song is the breath before it.|歌でいちばんいいのは、歌いだす前のひと息よ。|b:dress`,
  sunset: `
Reef|リーフ|m|wave rider|波乗り|Wait for the right wave. The wrong ones are fun, too.|いい波を待つんだ。だめな波も、それはそれで楽しいけどね。|b:tee h:quiff
Oona|ウーナ|F|quilt maker|キルト作り|Each square is somebody who came to visit.|四角い布の1枚1枚が、遊びに来てくれた人なの。|b:dress x:shawl
Barto|バルト|m|barrel maker|たる職人|A barrel is a house for things that move too much.|たるってのは、じっとしていられないものの家さ。|b:overall e:beard
Lumi|ルミ|g|firefly friend|ホタルの友だち|The fireflies come out when I say good night.|「おやすみ」って言うと、ホタルが出てくるの。|b:child t:flower
Marius|マリウス|M|lighthouse dreamer|灯台を夢見る人|I want to build a lighthouse. I have the light. I need the house.|灯台を建てたいんじゃ。明かりはある。あとは建物だけじゃ。|b:coat t:cap
Cala|カーラ|f|sandal maker|サンダル職人|Left foot first. Always begin with the shy one.|まず左足からね。いつも恥ずかしがり屋から始めるの。|b:dress h:pony
Finnick|フィニック|b|crab racer|カニレースの子|My crab is called Lightning. He is asleep.|ぼくのカニは「いなずま号」。今は寝てる。|b:tee t:cap
Vito|ヴィト|m|guitar player|ギターひき|I play until the sun goes down. Sometimes it stays to listen.|日が沈むまで弾くんだ。たまに、太陽が残って聞いてくれるよ。|b:vest t:straw`,
};
// ツムギ島の人たち（第13〜16章）。place は data6.js の PLACES4
const TSUMU = {
  quay: `
Itsuko|イツコ|f|inn owner|宿のおかみ|Your room is ready. It was ready yesterday, too. I like to be early.|お部屋の用意はできてますよ。きのうからね。早めが好きなの。|b:yukata h:buns x:apron
Brine|ブライン|m|dock worker|荷あげ人|Heavy boxes are easy. Light boxes make me nervous.|重い箱は楽なもんさ。軽い箱のほうが、緊張する。|b:tee t:cap
Ottoline|オットリーネ|F|knitting grandmother|編みもののおばあさん|I am knitting a scarf for the lighthouse. It looks cold.|灯台にマフラーを編んでるの。寒そうだからね。|b:sweater x:shawl
Dory|ドリー|g|seagull counter|カモメを数える子|Forty-one, forty-two... Hey, stand still!|41、42……もう、動かないで！|b:child t:sun
Hale|ヘイル|m|sail maker|帆づくり職人|A sail is a shirt for the wind.|帆ってのは、風が着るシャツなんだ。|b:vest e:beard
Coraline|コラリン|f|postcard seller|絵はがき売り|Nobody writes the last line anymore, so I sell them half finished.|だれも最後の1行を書かないから、半分だけ書いて売ってるの。|b:dress t:beret
Pim|ピム|b|rope jumper|なわとびの子|I jumped one hundred times! My sister counted ninety.|100回とんだよ！ 妹は90回って言うけど。|b:overall
Augusto|アウグスト|M|old sailor|年寄りの船乗り|I have been around the world twice. The second time, I brought a chair.|世界を2周した。2周目は、いすを持っていったよ。|b:coat t:captain e:longbeard`,
  canal: `
Bobbin|ボビン|m|thread seller|糸屋|Red thread, blue thread, and thread for lost buttons.|赤い糸、青い糸、それから、なくしたボタン用の糸。|b:vest g
Velvet|ベルベット|f|dressmaker|ドレス職人|This dress has twelve pockets. Fashion should be useful.|このドレス、ポケットが12個あるの。おしゃれは役に立たなくちゃ。|b:dress h:buns
Crispin|クリスピン|m|baker|パン職人|I bake at 11:59. So the bread is always almost ready.|11時59分に焼くんだ。だから、いつでも「もうすぐ焼きたて」さ。|b:tunic t:chef
Marguerite|マルグリット|F|canal watcher|水路をながめる人|Sit by the water long enough, and your lunch floats by.|水のそばに長く座ってるとね、お昼ごはんが流れてくるの。|b:dress x:shawl
Anton|アントン|m|clock repairman|時計の修理屋|Two hands, twelve numbers, and one hundred excuses.|針は2本、数字は12個、言い訳は100個。|b:vest g
Posy|ポージー|g|flower girl|花売りの子|One flower for you, and one for the person that you are thinking about.|あなたに1本。それと、今あなたが考えてる人に、もう1本。|b:child t:flower
Theodor|テオドール|M|chess teacher|チェスの先生|My student is seven years old. She lets me win on Sundays.|教え子は7歳でな。日曜は、わしに勝たせてくれる。|b:sweater e:stache
Linnea|リネア|f|umbrella painter|傘の絵描き|I paint the inside, too. That is the part that you see.|内側にも描くの。さす人から見えるのは、そっちだもの。|b:coat t:beret
Rusk|ラスク|m|street sweeper|道のそうじ係|I sweep the white pages every morning. I read them first, of course.|毎朝、白いページを掃くんだ。もちろん、先に読むよ。|b:overall t:cap
Odile|オディール|f|chocolate maker|チョコレート職人|Taste this one. No, that was the last one. Taste the next last one.|これ、味見して。あ、それが最後の1個。じゃ、次の「最後の1個」を。|b:tunic x:apron
Rafael|ラファエル|m|accordion player|アコーディオンひき|This song has no ending, so I have been playing since Tuesday.|この曲、終わりがないんだ。だから火曜からずっと弾いてる。|b:vest t:beret x:scarf
Clem|クレム|b|paper boat captain|紙の舟の船長|My ship sank. It was a very brave ship.|ぼくの船、しずんじゃった。すごく勇敢な船だったよ。|b:tee t:captain
Henrietta|ヘンリエッタ|F|tea room owner|茶房の主人|Tea first. Then the news. Never the other way around.|まずはお茶。それからニュース。逆はだめよ。|b:dress h:buns x:apron
Emil|エミール|m|letter carrier|郵便配達|Every letter ends in the middle of a|どの手紙も、文の途中で終わってい|b:jacket t:cap x:satchel`,
  woods: `
Silka|シルカ|f|silkworm keeper|かいこの世話係|Shh. Four hundred babies are having lunch.|しーっ。400匹の赤ちゃんが、お昼ごはん中なの。|b:overall t:bandana
Bertil|ベルティル|M|mushroom taster|きのこの味見役|I have tasted every mushroom here once. Some of them, only once.|ここのきのこは全部、一度は食べた。二度目がないのもある。|b:vest t:straw
Nettle|ネトル|g|hide and seek champion|かくれんぼの女王|They stopped looking for me on Monday. I am winning.|みんな、月曜にさがすのをやめたの。わたしの勝ち。|b:child t:leaf
Oswin|オスウィン|m|spool turner|糸巻き職人|I turn wood into spools. The wood turns me into a happy man.|おれは木を糸巻きに変える。木は、おれを幸せ者に変える。|b:overall e:goatee
Yara|ヤーラ|f|lullaby singer|子守歌の歌い手|My songs are so good that I have never seen the end of a concert.|歌がうますぎて、演奏会の最後まで起きてた人がいないの。|b:dress h:long
Fenn|フェン|b|owl friend|フクロウの友だち|My owl says "who?" It is me! I tell him every night.|ぼくのフクロウ、「だれ（who）？」って鳴くんだ。ぼくだってば！|b:tee x:scarf
Marten|マルテン|m|lantern carrier|ランタン運び|In the fog, walk toward the light. If the light walks, that is me.|霧の中では、光のほうへ歩くんだ。光が歩いてたら、それはおれ。|b:coat t:cap`,
  mill: `
Greta-Mae|グレタメイ|F|flax spinner|亜麻をつむぐ人|My hands know the way. I only bring them here every morning.|手が、やり方を知ってるの。わたしは毎朝、手を連れてくるだけ。|b:dress x:apron
Willem|ウィレム|m|sail climber|羽根のぼり|From the top of the mill, all problems are the size of a sheep.|風車のてっぺんから見ると、悩みはみんな羊くらいの大きさだ。|b:overall t:bandana
Tansy|タンジー|g|pinwheel maker|かざぐるま作りの子|If you run, it turns. If it turns, I have to run!|走るとまわるの。まわると、走らなくちゃ！|b:child t:bow
Bastian|バスチアン|m|flour carrier|粉運び|I am not a ghost. I dropped a bag.|おばけじゃないよ。袋を落としたんだ。|b:tunic t:chef
Ilse|イルゼ|f|kite pilot|たこの操縦士|The string is important. Freedom needs somewhere to come home to.|糸が大事なの。自由にも、帰る場所がいるでしょ。|b:jacket x:scarf
Corny|コーニー|M|weather guesser|お天気当て|Rain tomorrow! Or not. I am right half of the time.|明日は雨じゃ！ あるいは、晴れじゃ。半分は当たる。|b:vest t:straw e:longbeard
Jesper|イェスパー|b|sheep friend|羊の友だち|I count sheep at work, and then I cannot stay awake.|仕事で羊を数えてたら、ねむくて起きてられないんだ。|b:overall t:straw`,
  paper: `
Shiro|シロ|m|bark peeler|皮むき職人|Peel slowly. The tree is still getting used to the idea.|ゆっくりむくんだ。木のほうも、心の準備がいるからね。|b:tee t:bandana
Kasane|カサネ|f|paper dyer|紙染め職人|Red over yellow, yellow over white. A good day has layers.|黄色に赤、白に黄色。いい一日は、重なってできてるの。|b:yukata h:buns
Orla|オーラ|f|envelope folder|封筒折り|I made an envelope for a very long letter. A family of ducks lives in it.|とっても長い手紙のための封筒を作ったの。今はカモの一家が住んでる。|b:dress g
Tetsuo|テツオ|M|water listener|水音を聞く人|The river says the same thing all day. I still ask it to repeat.|川は一日じゅう同じことを言う。それでも、もう一度と頼むんじゃ。|b:yukata e:longbeard
Pleat|プリート|b|paper airplane pilot|紙飛行機のパイロット|My plane flew for nine seconds! Then it met a cow.|ぼくの飛行機、9秒もとんだ！ そのあと牛にあった。|b:tee t:cap
Mina-Lou|ミナルー|g|sticker inventor|シール発明家|I put a star on your back. You are welcome.|せなかにお星さまはっといたよ。どういたしまして。|b:child t:bow
Corwin|コーウィン|m|map corrector|地図を直す人|This river was drawn by a man who hated curves.|この川を描いたのは、曲線がきらいな人だね。|b:coat g x:satchel`,
  booktree: `
Alma|アルマ|f|storytime reader|読み聞かせの人|"And then..." That is as far as we get these days.|「それから……」。近ごろは、いつもここまでなの。|b:dress g
Quentin|クエンティン|M|footnote expert|注釈の専門家|The story is good, but have you read the small letters?|物語もいいが、小さい字のほうは読んだかね？|b:robe g e:stache
Lark|ラーク|g|picture book fan|絵本のファン|I cannot read yet, but the bear in this book is my friend.|まだ字は読めないけど、この本のくまさんは、おともだち。|b:child t:flower
Edwin|エドウィン|m|ladder pusher|はしご係|Third shelf? Hold on. No, really, please hold on.|3段目の棚？ しっかりつかまって。いや、本当に、つかまってて。|b:vest x:tie
Saffi|サッフィ|f|bookworm doctor|本の虫のお医者さん|This book has a small hole. The bookworm says it was delicious.|この本、小さな穴があるわ。本の虫いわく、「おいしかった」。|b:coat g
Milo-Jan|ミロヤン|b|spoiler boy|ネタばらしの子|I know who did it! It was... It was... Aw, I forgot.|犯人、知ってるよ！ それはね……それは……あれ、わすれちゃった。|b:tee x:satchel
Winifred|ウィニフレッド|F|dictionary reader|辞書を読む人|I am on the letter Q. It is a short but exciting chapter.|今、Qのところなの。短いけど、わくわくする章よ。|b:sweater g x:shawl
Dante|ダンテ|m|poetry student|詩の学生|I found a word that rhymes with "orange." I was asleep.|orange と韻をふむ単語を見つけたんだ。夢の中でね。|b:coat x:scarf`,
  glass: `
Prisma|プリズマ|f|rainbow collector|虹あつめの人|The best rainbows come at four o'clock. They are always on time.|いちばんいい虹は、4時に来るの。時間に正確なのよ。|b:dress t:sun
Gaston|ガストン|m|glass blower|ガラス吹き職人|One breath makes a cup. Two breaths make a vase. A sneeze makes a mess.|ひと息でコップ。ふた息で花びん。くしゃみで大さわぎ。|b:overall e:beard
Flora-Bee|フローラビー|g|bee watcher|ハチを見る子|That bee is called Bee. They are all called Bee.|あのハチの名前はハチ。みんなハチ。|b:child t:flower
Leopold|レオポルド|M|rose professor|ばらの教授|This rose has a Latin name. I call it Susan.|このばらには、ラテン語の名前がある。わしはスーザンと呼んどる。|b:vest t:bowler g
Isa|イサ|f|window cleaner|窓ふき職人|There are nine hundred windows here. I know which one is winking.|ここの窓は900枚。どれがウインクしてるか、わかるの。|b:overall t:bandana
Tobin|トービン|b|lemonade seller|レモネード売りの子|One lemonade, please pay with a joke.|レモネード1杯、お代はじょうだんでどうぞ。|b:tunic t:cap
Celandine|セランディン|f|tea gardener|お茶の庭師|Talk to the plants. But do not ask them for advice.|植物には話しかけてあげて。でも、相談はしないこと。|b:overall t:straw`,
  dye: `
Kohaku|コハク|m|cloth washer|布すすぎの職人|The river takes the extra color, and gives it to the sunset.|川は余った色を持っていって、夕焼けに渡すのさ。|b:yukata t:bandana
Akane|アカネ|f|red dyer|赤の染め師|Forty-eight blues? Please. I have fifty-one reds.|青が48種類？ あら。わたしの赤は51種類よ。|b:yukata h:long x:apron
Hemlock|ヘムロック|M|stain remover|しみぬきの名人|Soup, ink, regret. I can remove the first two.|スープ、インク、後悔。最初の2つなら、落とせるぞ。|b:vest x:apron
Suzu|スズ|g|puddle jumper|水たまりとびの子|My boots are red, blue and mud!|わたしの長ぐつ、赤と青と、どろ！|b:child
Garnet|ガーネット|f|button dyer|ボタン染めの人|A new button can save an old coat.|新しいボタン1つで、古いコートは助かるの。|b:dress h:pony
Ludo|ルド|m|cloth folder|布たたみの職人|Fold it in half. Now again. Now you have a pillow.|半分にたたんで。もう1回。ほら、まくらになった。|b:tunic h:curly
Mireille|ミレイユ|F|pattern designer|模様を描く人|I draw one wave a day. In a year I will have a sea.|1日に波をひとつ描くの。1年たてば、海になるわ。|b:robe g`,
  cape: `
Galena|ガレナ|f|lighthouse keeper|灯台守|The light says only one thing, all night: "I am here."|明かりが、ひと晩じゅう言ってるのは、ひとつだけ。「ここにいるよ」。|b:coat t:cap x:scarf
Selwyn|セルウィン|M|retired pirate|元海ぞく|I buried a treasure, and then I lost the map. It was my lunch.|宝をうめて、地図をなくした。中身は昼めしじゃった。|b:coat t:captain e:beard
Myrtle|マートル|F|letter reader|手紙を読む人|He read me one letter a day. Now I read them back to him.|あの人は、1日1通、手紙を読んでくれたの。今は、わたしが読んであげる番。|b:dress x:shawl
Perry|ペリー|b|wave shouter|波にさけぶ子|I said "Goodbye, ship!" but only "Good" came out.|「さよなら（Goodbye）、お船！」って言ったのに、「Good」しか出なかった。|b:tee t:cap
Aurora|オーロラ|f|sunset painter|夕日の絵描き|The sun moves too fast. I have to paint with both hands.|お日さまは動くのが早すぎるの。両手で描かなくちゃ。|b:coat t:beret
Dunstan|ダンスタン|m|bench tester|ベンチの品質係|I have been testing this one since spring. More tests are needed.|このベンチは、春から調べてるんだ。まだ調査が必要だな。|b:jacket h:quiff`,
  stage: `
Vivienne|ヴィヴィアン|f|costume maker|衣装係|The queen's dress is held together by one pin. Do not make her laugh.|女王のドレスは、ピン1本でとまってるの。笑わせちゃだめよ。|b:dress g x:apron
Bartley|バートリー|m|stage tree|木の役の人|I play a tree. In act three, I play an older tree.|木の役をやってる。第3幕では、もっと年をとった木さ。|b:tee t:leaf
Colette|コレット|f|dancer|踊り子|I have been spinning since the music did not stop. Please hold my hat.|音楽が終わらないから、ずっと回ってるの。帽子、持ってて。|b:dress h:buns
Maximilian|マクシミリアン|M|theater critic|劇の批評家|It was wonderful! Probably. I am waiting for the end.|すばらしかった！ たぶんな。終わりを待っとるところじゃ。|b:jacket t:bowler g
Poppet|ポペット|g|puppet master|人形つかいの子|He is not a sock. He is Sir Sock.|これはくつ下じゃないの。くつ下きょうなの。|b:child t:bow
Rollo|ロロ|m|drum roll player|小太鼓の名手|Drrrrrrr... I am still waiting for the big moment. Drrrrrr...|ドロロロ……見せ場がまだ来ないんだ。ドロロロ……|b:vest h:afro
Lucille|ルシール|F|ticket seller|切符売り|Front row, or behind the tall man? The second one is cheaper.|最前列？ それとも、背の高い人の後ろ？ 後ろのほうが安いわよ。|b:dress x:shawl
Fitz|フィッツ|b|curtain puller|幕引きの子|I am so good at opening it! I have never tried the other one.|幕を開けるのは、すごくうまいんだ！ もう一つのほうは、やったことない。|b:overall t:cap`,
};
export const HELLO = { child: [['Hi, {n}!', '{n}、やっほー！'], ['Hey! Do you want to play?', 'ねえ！ 遊ばない？'], ['You came back!', 'また来てくれた！']], adult: [['Hello, {n}. How are you today?', 'こんにちは、{n}。調子はどう？'], ['Nice to see you, {n}.', '会えてうれしいよ、{n}。'], ['Good to see you again.', 'また会えたね。'], ['What a lovely day!', 'いい日だね！']], elder: [['Well, well. Hello there, {n}.', 'おやおや。こんにちは、{n}。'], ['Take your time, {n}.', 'ゆっくりしていきなさい、{n}。']] };
export const RESIDENTS = [];
for (const [region, set] of [['island', ISLAND], ['main', MAIN], ['isle', ISLE], ['tsumu', TSUMU]]) for (const place in set) for (const l of set[place].trim().split('\n')) {
  const [en, ja, age, job, jobJa, line, lineJa, hint = ''] = l.split('|'), o = { acc: [] };
  for (const t of hint.split(' ')) { if (t === 'g') o.glasses = 1; else { const [k, v] = t.split(':'); if (k === 'b') o.body = v; if (k === 't') o.hat = v; if (k === 'h') o.hair = v; if (k === 'e') o.beard = v; if (k === 'x') o.acc.push(v); } }
  RESIDENTS.push({ id: 'z' + RESIDENTS.length, region, place, en, ja, age, job, jobJa, line, lineJa, o });
}
