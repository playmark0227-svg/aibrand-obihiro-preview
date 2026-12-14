# アイブランド帯広 リニューアルプレビュー

[GitHub Pages プレビュー](https://playmark0227-svg.github.io/aibrand-obihiro-preview/)

静的なデザイン確認用サイトです。ローカルで確認する場合はリポジトリのルートで `python3 -m http.server 8000` を実行します。

## 掲載情報

2026年12月14日17:07（日本時間）に確認した出勤予定、在籍名、公開写メ日記へのリンクを `content.json` に収録しています。当日に確認した出勤データを表示し、確認日を過ぎた場合は現在の出勤表への案内を表示します。写真の表示例3枚には現行サイトの素材を使用しています。最新の在籍写真はシティヘブンの各プロフィールでご覧いただけます。[現行サイト](https://aiburando-obihiro.vercel.app/cast)・[シティヘブン店舗ページ](https://www.cityheaven.net/hokkaido/A0108/A010801/ibrand/)

## シティヘブンの自動連動

店舗管理画面の「リンクパーツ（サポート広場）」でアイブランド帯広の「写メ日記」「出勤情報」を選び、発行した埋め込みコードを使うと公式サイト上に掲載できます。現在のプレビューは確認時点の表示とシティヘブンへのリンクです。[リンクパーツの公式手順](https://www.hgjn-help.com/faq/show/2968?site_domain=Admin_faq)

## メインビジュアル

`assets/obihiro-night.webp` は組み込みの画像生成ツールで作成したイメージです。

<details>
<summary>画像生成プロンプト</summary>

> Photorealistic cinematic editorial photograph for a full-width website hero. Imagine a quiet winter night in Obihiro, Hokkaido, on a recognizable regional Japanese downtown backstreet near the station, low-rise modern buildings, slushy snow piled along sidewalks, damp dark asphalt with elongated rose-pink, muted burgundy and warm amber reflections, one or two subtle pink neon accents on the far buildings, very soft distant street lamps and fine falling snow, understated noir atmosphere, upscale film look, slight realistic grain, deep cherry-black shadows. Wide panoramic 16:9 framing. The visually detailed street perspective and brightest lights are principally on the RIGHT HALF, the left 48% quiet and naturally very dark for cream website text overlay, with enough street detail on the right to still read in tall mobile crops. No people in the foreground, no advertising, no legible letters, no logos, no watermarks, no title or UI, no fantasy.

</details>
