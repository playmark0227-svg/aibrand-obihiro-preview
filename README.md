# アイブランド帯広 リニューアルプレビュー

[GitHub Pages プレビュー](https://playmark0227-svg.github.io/aibrand-obihiro-preview/)

静的なデザイン確認用サイトです。ローカルで確認する場合はリポジトリのルートで `python3 -m http.server 8000` を実行します。

## 掲載情報

2026年12月15日23:42（日本時間）に確認した在籍名とプロフィールへのリンクを `content.json` に収録しています。写真の表示例2枚には現行サイトの素材を使用しています。最新の在籍写真はシティヘブンの在籍一覧からご覧いただけます。[現行サイトの写真](https://aiburando-obihiro.vercel.app/cast)・[シティヘブンの在籍一覧](https://www.cityheaven.net/hokkaido/A0108/A010801/ibrand/girllist/)

## シティヘブンの自動連動

出勤情報と写メ日記には、店舗側から受け取ったシティヘブンの公式リンクパーツを使用しています。在籍欄では、開閉パネルから同じ公式パーツで出勤キャストの写真を確認できます。全在籍の写真とプロフィールはシティヘブンの在籍一覧へのリンクから開けます。[リンクパーツの公式手順](https://www.hgjn-help.com/faq/show/2968?site_domain=Admin_faq)

### 出勤欄の表示

「本日の出勤」と「本日の出勤キャスト写真」は同じ出勤パーツを使います。店舗提供コードのスライド形式（type=13）では、出勤情報がないときのメッセージが幅320pxの枠外に来るため、同じ店舗のグリッド形式（type=11）で表示します。写メ日記のパーツはそのままです。

「今後の出勤予定」は、[店舗の週間出勤表](https://www.cityheaven.net/hokkaido/A0108/A010801/ibrand/attend/)を確認した時点の予定です。自動取得はしません。新しい予定を掲載する場合は、`index.html` の `.upcoming` 内の確認日と各行の日付、曜日、プロフィールURL、名前、時間を更新します。日付の `datetime` は年を含む YYYY-MM-DD 形式です。[派遣型の日付切替](https://www.hgjn-help.com/faq/show/312?site_domain=Admin_faq)に合わせて当日の日本時間午前6時にその行を隠し、以降は公式パーツに任せます。今後の予定がなくなるとこの一覧は非表示になり、週間出勤表へのリンクは残ります。

## 在籍一覧リンクの背景

`assets/cast-link-background.webp` は組み込みの画像生成ツールで作成した布地の背景です。

<details>
<summary>画像生成プロンプト</summary>

> Create a photorealistic abstract editorial texture to sit behind a clickable heading in a Japanese nightlife website. Ultra-wide horizontal composition, 3:1 framing. Deep aubergine, midnight navy, and a narrow sweep of rich magenta light on folded black satin. Keep the left two thirds dark, calm and matte for legible white web text; concentrate the soft folds and light on the far right. Refined photography with subtle textile detail, no glossy 3D look, no contrasty pattern behind text. Only fabric and light. No people, faces, bodies, objects, words, lettering, logos, symbols, or watermark.

</details>

## 在籍写真をAPIで表示する場合

公開プレビューは、確認時点の在籍名とシティヘブンへのリンクを表示しています。`api/roster.mjs` は、DERI OPSを契約・連携した店舗が使える在籍表示用のサーバー処理です。DERI OPSから取得するのは公開用の在籍APIです。ブラウザーに返すのは掲載名・ヘブンのプロフィールURL・掲載用の署名付き画像URLだけです。[DERI OPSの管理者向けマニュアル](https://deri-ops.com/manual/admin)

1. 店舗側で対象店舗のヘブン連携を設定し、DERI OPSの「事務所設定 → 外部サイト連携API」で公開APIを有効にして店舗用のキーを発行します。
2. サーバー処理をVercelにデプロイする場合は、Vercel側の環境変数 `DERI_OPS_API_KEY` にキーを設定します。[Vercelの環境変数](https://vercel.com/docs/environment-variables)
3. 店舗のキーで `/api/roster` を検証し、退店・非掲載と写真の差し替えが反映されることを確認します。公開してよいことを確認できたら、`index.html` の `#cast-grid` に `data-roster-endpoint` として実際のHTTPS URLを設定します。

在籍APIが読み込めない場合も、シティヘブンの在籍一覧は直接開けます。
