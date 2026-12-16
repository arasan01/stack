# スキルの運用

- `README.md` はセットアップと案内リンクに限る。個別のスキルやコマンドの説明、使用例、注意書きは追加しない。
- スキルの作成・変更は[作成手順](skills/arasan01-mode/playbooks/authoring-a-skill.md)に従う。`skills/<name>/SKILL.md` に適用条件、成果物、どこで作業を止めるかを明記する。
- スキルやコマンドの追加・変更・削除は、同じ変更で `docs/reference.md` と `skills/arasan01-help/` に反映する。選び方は `choose.md`、使用例は `references/recipes.md`、導入手順は `references/setup-*.md` に書く。
- `node tools/validate-package.mjs` を実行し、変更した機能を `docs/verification.md` に沿って確認する。
