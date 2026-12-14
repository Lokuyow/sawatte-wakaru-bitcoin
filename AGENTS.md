# AGENTS.md

このリポジトリで作業するエージェント向けの運用ルールです。

## デプロイ・Git 運用

- **Issue や Pull Request（PR）の作成は不要です。**
- 変更を本番に反映するときは、直接 `main` ブランチにコミットし、`origin main` へプッシュしてそのまま GitHub Pages にデプロイしてください。

## 変更時のチェック事項

- リリースごとに `index.html` の `?v=` と `sw.js` の `CACHE`（`sawatte-zNNN`）の z 番号を揃えて上げてください。
- 翻訳（`js/en.js` や `js/` 配下の `L('日本語', 'English')`）に関わる変更をした場合は、`node tests/i18n.js` を実行して辞書と `L()` の整合性を確認してください。
