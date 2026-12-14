# arasan01/stack

## セットアップ

### Oh My Pi（OMP）

```text
https://github.com/arasan01/stack/blob/main/skills/arasan01-help/references/setup-omp.md に従って、今の OMP プロファイルをセットアップしてください。導入状況を調べ、足りない必須プラグインを導入し、導入済みの全ユーザープラグインを更新してください。未導入の推奨プラグインは希望を聞かず、備考で紹介するだけにしてください。
```

[omp-config.yml](omp-config.yml) は OMP 専用の設定例です。自動では適用されません。OMP のプロファイルで使うファイル名は `config.yml` です。OpenCode では使いません。

### OpenCode v2

```text
https://github.com/arasan01/stack/blob/main/skills/arasan01-help/references/setup-opencode.md に従って、OpenCode v2 に stack と外部スキルの yomiyasu、imozuru を導入してください。外部スキルは未導入なら OpenCode 専用にし、共有先にあれば更新せずそのまま使ってください。それ以外の導入済みの対象は同じ配布元から更新し、無効化やバージョン固定、手元の変更は維持してください。他のプラグインやスキルは変更せず、reviewer の登録と各スキルの読み込みを確認して結果を教えてください。
```

外部スキルが不要なら、依頼文の末尾に「今回は stack だけを対象にしてください」と付け加えます。公開前に試す場合は[開発中のチェックアウトを使う](skills/arasan01-help/references/setup-opencode.md#開発中のチェックアウトを使う)を参照してください。

### ChatGPT Work / Codex

```text
現在のワークスペース（未選択なら個人アカウント）に、Plugin Creator で自分用の stack を非公開で導入してください。導入済みなら共有範囲を保って同じプラグインを更新してください。

https://github.com/arasan01/stack/releases/latest の Assets から stack-<バージョン>.zip を取得し、SHA-256 と版を照合してください。確認できなければ変更せず、理由を教えてください。

ZIP 内の skills/arasan01-help/references/setup-chatgpt.md の「自分用の実行手順」に従い、保存後に結果を照合してプラグインのリンクを教えてください。
```

## 使い方

[はじめに](skills/arasan01-help/SKILL.md) · [相談と依頼の例](skills/arasan01-help/references/recipes.md) · [スキル一覧](docs/reference.md#skills)
