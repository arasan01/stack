# arasan01/stack

ChatGPT Work、ChatGPT デスクトップアプリの Codex、Codex CLI、Oh My Pi（OMP）向けの調査・設計・実装・レビュー用スキル集です。

## セットアップ

### ChatGPT Work / Codex

同じアカウントの ChatGPT Work と Codex では、個人用の stack を共有します。どちらか一方で初回導入を済ませたら、以後は両方とも更新用の依頼文を使ってください。

Plugin Creator が使える環境で、次の依頼文をそのまま送ります。配布 ZIP は [GitHub Releases](https://github.com/arasan01/stack/releases/latest) から取得します。

**初回導入**

```text
ChatGPT Work / Codex で使う個人用の stack を非公開プラグインとして新規導入してください。既に stack がある場合は変更せずに教えてください。

https://github.com/arasan01/stack/releases/latest から最新の安定版（v1.6.1 以降）を確認し、Assets の stack-<バージョン>.zip を取得してください。たとえば v1.6.1 なら stack-1.6.1.zip です。Source code (zip) は使わないでください。
GitHub が示す SHA-256 と ZIP のハッシュ、タグと plugin.json の版が一致することを確認してください。取得や照合ができなければ、変更せずに理由と対象のリリース URL を教えてください。

ZIP 内の skills/arasan01-help/references/setup.md の「個人版の実行手順」に従い、同梱のスクリプトで導入前の確認と保存後の照合を行ってください。導入した版とプラグインのリンク、照合結果を報告してください。
```

**更新**

```text
ChatGPT Work / Codex で使っている個人用の stack を更新してください。新規作成や共有範囲の変更はしないでください。

https://github.com/arasan01/stack/releases/latest から最新の安定版（v1.6.1 以降）を確認し、Assets の stack-<バージョン>.zip を取得してください。たとえば v1.6.1 なら stack-1.6.1.zip です。Source code (zip) は使わないでください。
GitHub が示す SHA-256 と ZIP のハッシュ、タグと plugin.json の版が一致することを確認してください。取得や照合ができなければ、変更せずに理由と対象のリリース URL を教えてください。

ZIP 内の skills/arasan01-help/references/setup.md の「個人版の実行手順」に従い、同梱のスクリプトで更新対象と削除するファイルを確認し、保存後に照合してください。更新前後の版、削除件数、プラグインのリンク、照合結果を報告してください。
```

[実行手順とブラウザでの操作](skills/arasan01-help/references/setup.md#chatgpt-work--codex)

Codex で [外部スキルや AWS プラグイン](docs/awesome-other-plugins.md) も使う場合は、必要なものだけ追加できます。

### Oh My Pi（OMP）

OMP では初回も更新も次の依頼文を使います。stack、[yomiyasu、imozuru](docs/awesome-other-plugins.md) と導入済みのユーザープラグインが対象です。

```text
https://github.com/arasan01/stack/blob/main/skills/arasan01-help/references/setup.md に従い、今の OMP プロファイルに stack、yomiyasu、imozuru を導入・更新してください。AWS を含む導入済みの全ユーザープラグインも更新し、結果を確認してください。既存の設定を保ち、任意のツールは指定したものだけ追加してください。AWS や定期更新の希望を聞く必要はありません。
```

## 使い方

**[arasan01-help](skills/arasan01-help/SKILL.md)** が、目的に合うスキルや作業の進め方を案内する窓口です。

[導入と更新](skills/arasan01-help/references/setup.md) · [相談と依頼の例](skills/arasan01-help/references/recipes.md)

[変更履歴](CHANGES.md) · [MIT ライセンス](LICENSE) · [上流プロジェクトと著作権表記](NOTICE.md)
