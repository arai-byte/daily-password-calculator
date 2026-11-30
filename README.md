# 日替わりパスワード計算機（daily-password-calculator）

日付から当日のパスワードを算出する、オフライン対応の静的Webアプリ（PWA）です。
Google AI Studio で作成したアプリを、AI Studio / Gemini API に依存しない独立アプリとして再構築しました。

- 公開URL：https://arai-byte.github.io/daily-password-calculator/
- 技術構成：React / TypeScript / Vite / Tailwind CSS / Lucide React
- サーバー・外部APIなし（計算はすべて端末内で実行）

## 機能

- 起動時に当日の日付とパスワードを自動表示
- YYYYMMDD形式の手動入力、カレンダーからの日付選択
- 指定日のパスワード算出（結果を1行表示・選択／コピー可能）
- 不正な日付のエラー表示
- 「画面更新 / 最新化」ボタンで最新版へ更新
- ホーム画面への追加（iPhone / Android）、オフライン起動・オフライン算出

## 開発

前提：Node.js 20 以上

```bash
npm install
npm run dev      # 開発サーバー http://localhost:3000
npm run lint     # TypeScript型チェック
npm run build    # 本番ビルド（dist/ に出力）
npm run preview  # ビルド結果の確認
```

## デプロイ（GitHub Pages）

GitHub Pages は `gh-pages` ブランチの内容（`dist/` のビルド結果）を公開します。

```bash
npm run build
cd dist
git init -b gh-pages
git add -A
git commit -m "Deploy"
git push -f https://github.com/arai-byte/daily-password-calculator.git gh-pages
cd ..
```

リポジトリの Settings → Pages で「Deploy from a branch」「gh-pages」「/ (root)」が選ばれていることを確認してください。

## 更新の仕組み（PWA / Service Worker）

- ビルド時に `sw/sw.template.js` から `dist/sw.js` を生成し、全ファイルを事前キャッシュします。
- キャッシュ名は `daily-password-calculator-<バージョン>-<内容ハッシュ>` です。内容が変われば自動で新しい版になります。
- 新しい版は**全ファイルのダウンロードが完了してから**切り替わります。失敗した場合は今の版のまま動き続けます。
- 削除するのはこのアプリ自身の古いキャッシュだけで、同じドメインの他アプリのキャッシュには触れません。
- 新しい版は、起動時・アプリが前面に戻ったときに裏で確認され、次回起動時に反映されます。「画面更新 / 最新化」ボタンを押すと、その場で反映して再読み込みします。
- JavaScriptの読み込みに失敗した場合や起動しない場合は、エラー内容と「再読み込みする」ボタンを表示します。

## ファイル構成

```
index.html                 エントリHTML（PWA設定・読み込み失敗時の表示）
public/manifest.json       PWAマニフェスト（start_url / scope は相対パス）
public/*.png               アプリアイコン（Android用・maskable・iOS用）
sw/sw.template.js          Service Worker のテンプレート
vite.config.ts             ビルド設定（sw.js 生成処理を含む）
src/main.tsx               起動処理・Service Worker 登録
src/App.tsx                エラー画面（ErrorBoundary）
src/components/MainAppView.tsx  画面本体
src/utils/calculator.ts    パスワード計算ロジック
src/pwa.ts                 更新・復旧処理
```

## AI Studio版からの主な変更点

- AI Studio固有のファイル（metadata.json、.env.example、assets/.aistudio）と、未使用の依存関係（@google/genai、express、dotenv、motion など）を削除
- Google Fonts の外部読み込みをやめ、同じフォントをアプリに同梱（オフラインでも同じ表示）
- manifest の start_url / scope / id を相対パス化し、アイコンを正しいPNG（192・512・maskable・iOS用180）に作り直し
- Service Worker を「キャッシュ全削除＋自己解除」から、バージョン管理された正規のオフライン対応版に置き換え
- 更新ボタン・エラー画面のボタンが、他アプリを含む全キャッシュを削除していた問題を修正（このアプリの分だけを対象に変更）
- 画面デザイン・文言・計算ロジックは変更していません
