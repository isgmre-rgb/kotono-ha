# ことのは島のくらし

英単語を学びながら島で暮らす 3D ゲームです（Three.js + Android WebView）。

## 構成

- `src/` ゲーム本体
  - `people.js` / `face.js` 人物、`chars.js` もや・帽子・道具、`world.js` 島、`mainland.js` 大陸、`arch.js` 建物、`geo.js` 形状の共通部品
- `android/` Android アプリの外側
- `release/` ビルド済み APK

## ビルド

```
npm install
node build.mjs www      # ブラウザ用。www/index.html を開く
```

APK は Windows なら `apk.ps1`、Linux なら `apk.sh` で作ります。署名鍵 `android/kotonoha.jks` はリポジトリに含めていません。インストール済みのアプリを上書き更新するには、同じ鍵を `android/` に置き、そのパスワードを1行で書いた `android/keystore.pass` を作ってください（どちらもリポジトリには入りません）。

## 変更履歴

### 4.1

- 人物: 肩・袖・スカート・コート・ローブ・鎧・ブーツの形を作り直し、布や鎧の重なりのちらつきを解消。生え際と結い髪、道具を握る手を追加
- 道具・帽子: 斧、つるはし、釣りざお、杖、麦わら帽子、ヘルメット、魔法使いの帽子を作り直し
- もや: 体をひと続きの形にし、飾りが顔を隠さないように配置
- 島: 広葉樹、モミ、岩と結晶、街灯、守りの石柱、風車、鉱山の入口を作り直し
