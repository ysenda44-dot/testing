# KIX LUNAR NEW YEAR 2027 LP（試作）

旧正月プロモーションLP（2027/2/5〜2/14 抽選会）の試作です。
公式サイト（Drupal）の Layout Builder で、kix_ui の標準コンポーネントを組み合わせて作る前提で構成しています。
言語切替は Drupal 既存のものを使うので、LPには入れていません。

## ファイル

| パス | 内容 |
|---|---|
| `drupal/BUILD.md` | **組み立て手順**。ブロックの並び順、使うコンポーネント、付ける class/id、フォームに入力する内容 |
| `drupal/blocks/*.html` | テキストブロックにソース編集で貼る HTML（No.99 は LP 用の CSS・JS） |
| `drupal/entries.json` | カード・ティーザー・ページ内ナビの入力内容 |
| `index.html` | プレビュー（自動生成）。Drupal の出力マークアップを近似して組み立てたもの |
| `preview/kix-ui-mock.css` | プレビュー専用。kix_ui テーマの見た目の近似（本番では使わない） |
| `tools/build-preview.mjs` | `drupal/` の内容から `index.html` と `BUILD.md` の入力表を作るスクリプト |
| `images/` | KV（決定稿・日本語版）、お買物券、商品画像 8点はレイアウト案PDFから取り出したもの（低解像度）。`map.svg` は仮の館内MAP |

## 更新のしかた

`drupal/blocks/` か `drupal/entries.json` を直したら、次を実行してプレビューと BUILD.md を更新します。

```bash
node lny2027/tools/build-preview.mjs
```

## 開催状況バッジの確認

`index.html?lny_now=2027-02-06T10:00` のように日本時間を付けると、その日時での表示を確認できます。

| 例 | 表示 |
|---|---|
| `?lny_now=2027-01-25T10:00` | 2月5日（金）スタート！ あと11日 |
| `?lny_now=2027-02-04T12:00` | 明日 2月5日（金）8:30 スタート！ |
| `?lny_now=2027-02-06T10:00` | 本日開催中 ｜ 受付は 18:30 まで |
| `?lny_now=2027-02-06T19:00` | 本日の受付は終了しました ｜ 明日 8:30 から |
| `?lny_now=2027-02-14T18:31` | 本イベントは終了しました。… |
