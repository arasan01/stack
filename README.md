# arasan01/stack

ChatGPT Work、ChatGPT デスクトップアプリの Codex、Codex CLI、Oh My Pi（OMP）向けの調査・設計・実装・レビュー用スキル集です。

## セットアップ

### ChatGPT Work

[GitHub Releases](https://github.com/arasan01/stack/releases) の **Assets** から 1.6.1 以降の `stack-<バージョン>.zip` をダウンロードし、ChatGPT に添付します。初回と更新のどちらかの依頼文をそのまま送ってください。

**初回導入**

```text
添付 ZIP 内の skills/arasan01-help/references/setup.md の「個人版の実行手順」に従い、stack を個人用の非公開プラグインとして導入してください。既に stack がある場合は変更せずに教えてください。導入後は同梱のスクリプトで保存内容を照合し、結果を報告してください。
```

**更新**

```text
添付 ZIP 内の skills/arasan01-help/references/setup.md の「個人版の実行手順」に従い、既存の個人用 stack を更新してください。新規作成や共有範囲の変更はしないでください。同梱のスクリプトで更新対象と削除するファイルを確認し、更新後は保存内容を照合して結果を報告してください。
```

[実行手順とブラウザでの操作](skills/arasan01-help/references/setup.md#chatgpt-work)

### Codex と OMP

初回も定期更新も、使う環境の依頼文をそのまま送れます。stack と [yomiyasu、imozuru](docs/awesome-other-plugins.md) は毎回導入状況を確認し、不足分を補います。AWS のプラグインが `aws-core` だけなら、更新するのも `aws-core` だけです。新しく入れたいときは「aws-core も追加して」と書き添えてください。

**ChatGPT デスクトップの Codex / Codex CLI**

```text
https://github.com/arasan01/stack/blob/main/skills/arasan01-help/references/setup.md に従い、この Codex の個人用に stack、yomiyasu、imozuru を導入・更新してください。AWS を含む導入済みの全ユーザープラグインも更新し、結果を確認してください。既存の設定を保ち、任意のツールは指定したものだけ追加してください。AWS や定期更新の希望を聞く必要はありません。
```

**Oh My Pi（OMP）**

```text
https://github.com/arasan01/stack/blob/main/skills/arasan01-help/references/setup.md に従い、今の OMP プロファイルに stack、yomiyasu、imozuru を導入・更新してください。AWS を含む導入済みの全ユーザープラグインも更新し、結果を確認してください。既存の設定を保ち、任意のツールは指定したものだけ追加してください。AWS や定期更新の希望を聞く必要はありません。
```

## 使い方

**[arasan01-help](skills/arasan01-help/SKILL.md)** が、目的に合うスキルや作業の進め方を案内する窓口です。

[導入と更新](skills/arasan01-help/references/setup.md) · [相談と依頼の例](skills/arasan01-help/references/recipes.md)

[変更履歴](CHANGES.md) · [MIT ライセンス](LICENSE) · [上流プロジェクトと著作権表記](NOTICE.md)
