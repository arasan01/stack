# arasan01/stack

ChatGPT Work、ChatGPT デスクトップアプリの Codex、Codex CLI、Oh My Pi（OMP）向けの調査・設計・実装・レビュー用スキル集です。

## セットアップ

### ChatGPT Work / Codex

ChatGPT Work と Codex で同じ stack を使うには、両方で同じアカウントとワークスペースを選びます。初回も更新も、Plugin Creator が使える方で次の依頼文をそのまま送ってください。

```text
ChatGPT Work / Codex で現在選択中のワークスペース（未選択なら個人アカウント）に、自分用の stack をセットアップしてください。他の人から共有されたものは変更せず、自分が作成した stack を対象にしてください。未導入なら非公開で新規導入し、導入済みなら同じプラグインを更新してください。最新版なら変更せず、共有範囲は維持してください。

https://github.com/arasan01/stack/releases/latest で最新の安定版を確認し、Assets から stack-<バージョン>.zip を取得してください。Source code (zip) は使わないでください。
GitHub が示す SHA-256 と ZIP のハッシュ、タグと plugin.json の版を照合してください。取得や照合ができなければ、変更せずに理由とリリース URL を教えてください。

ZIP 内の skills/arasan01-help/references/setup.md の「自分用の実行手順」に従い、同梱の stack_zip.py sync で処理を決めてください。保存後は verify で照合し、実行結果、版、削除件数、プラグインのリンクを報告してください。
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
