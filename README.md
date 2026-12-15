# アイブランド帯広 リニューアルプレビュー

[GitHub Pages プレビュー](https://playmark0227-svg.github.io/aibrand-obihiro-preview/)

静的なデザイン確認用サイトです。ローカルで確認する場合はリポジトリのルートで `python3 -m http.server 8000` を実行します。

## 掲載情報

2026年12月15日23:42（日本時間）に確認した在籍名とプロフィールへのリンクを `content.json` に収録しています。写真の表示例2枚には現行サイトの素材を使用しています。最新の在籍写真はシティヘブンの在籍一覧からご覧いただけます。[現行サイトの写真](https://aiburando-obihiro.vercel.app/cast)・[シティヘブンの在籍一覧](https://www.cityheaven.net/hokkaido/A0108/A010801/ibrand/girllist/)

## シティヘブンの自動連動

出勤情報と写メ日記には、店舗側から受け取ったシティヘブンの公式リンクパーツを使用しています。内容はシティヘブン側から読み込まれます。詳しい情報や、パーツを読み込めない場合の確認先として、各欄に店舗ページへのリンクもあります。[リンクパーツの公式手順](https://www.hgjn-help.com/faq/show/2968?site_domain=Admin_faq)

## 在籍写真をAPIで表示する場合

公開プレビューは、確認時点の在籍名とシティヘブンへのリンクを表示しています。`api/roster.mjs` は、DERI OPSを契約・連携した店舗が使える在籍表示用のサーバー処理です。DERI OPSから取得するのは公開用の在籍APIです。ブラウザーに返すのは掲載名・ヘブンのプロフィールURL・掲載用の署名付き画像URLだけです。[DERI OPSの管理者向けマニュアル](https://deri-ops.com/manual/admin)

1. 店舗側で対象店舗のヘブン連携を設定し、DERI OPSの「事務所設定 → 外部サイト連携API」で公開APIを有効にして店舗用のキーを発行します。
2. サーバー処理をVercelにデプロイする場合は、Vercel側の環境変数 `DERI_OPS_API_KEY` にキーを設定します。[Vercelの環境変数](https://vercel.com/docs/environment-variables)
3. 店舗のキーで `/api/roster` を検証し、退店・非掲載と写真の差し替えが反映されることを確認します。公開してよいことを確認できたら、`index.html` の `#cast-grid` に `data-roster-endpoint` として実際のHTTPS URLを設定します。

在籍APIが読み込めない場合も、シティヘブンの在籍一覧は直接開けます。
