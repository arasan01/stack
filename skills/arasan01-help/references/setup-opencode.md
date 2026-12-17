# OpenCode v2 に stack を導入する

stack は OpenCode v2 の[サーバープラグイン](https://opencode.ai/docs/build/plugins/)です。プラグイン ID は `arasan01.stack` です。導入するとサーバー上でコードが動くため、先に配布元と変更内容を確認してください。

`yomiyasu`、`imozuru`、`imogui` は stack に含まれます。導入・更新は stack だけで済みます。ほかのプラグインやスキルは変更しません。

## 導入前の確認

stack のリポジトリでは、コメントを書ける [`opencode.jsonc`](../../../opencode.jsonc) を使います。設定ファイルを手動で新しく作るときも `opencode.jsonc` を使います。すでに `opencode.json` がある場合はそのファイルを編集し、同じ設定を両方に書かないでください。

stack を使うプロジェクトで次のコマンドを実行します。

```sh
opencode debug config
opencode debug agents
```

ユーザー設定とプロジェクト設定の `plugins` を出力と照合します。すでに stack の指定があれば、GitHub 版とローカル版を重ねて追加しません。無効化、バージョン固定、別の配布元、手元の変更はそのままにします。導入元が分からなければ変更せず、確認できた範囲を報告します。

OpenCode 2.5.1 では起動直後に `opencode plugin list` を実行すると、読み込みが終わる前に `No plugins found` と表示されることがあります。空の一覧だけで未導入や読み込み失敗と判断しないでください。

### 同名のエージェントがある場合

設定と `debug agents` の一覧で `architect`、`comment-sicko`、`reviewer` を確認します。既存の定義がある名前だけ `options` で `false` にします。たとえば `reviewer` がある場合は設定ファイルの `plugins` 配列に次のどちらか一方を追加します。

- GitHub 版：`{"package":"github:arasan01/stack","options":{"reviewer":false}}`
- ローカル版：`{"package":"/home/me/src/arasan01-stack","options":{"reviewer":false}}`

OpenCode 2.5.1 はプラグインの後にエージェント設定を適用します。既存の定義で `mode` を省略していると、通常の `primary` ではなく stack の `subagent` を引き継ぎます。`options.reviewer` を `false` にすると stack は既定の定義を追加せず、既存のモード、プロンプト、権限を保てます。`reviewer` には引き続き `skill:nuclear-code-quality-review` のレビュー観点が届きます。

## GitHub から導入する

同名のエージェントがなければ、次のコマンドで GitHub の既定ブランチからユーザー全体の設定に stack を追加します。

```sh
opencode plugin add github:arasan01/stack
```

## 開発中のチェックアウトを使う

公開前や手元の変更を試すときは、GitHub 版の代わりにローカルのディレクトリを指定します。

1. stack のルートで `bun install --frozen-lockfile` を実行します。
2. 試したいプロジェクトの設定ファイルの `plugins` 配列に stack を追加します。同名のエージェントがあれば上のローカル版の指定を使います。なければ次の例のように stack のルートの絶対パスを指定します。

```json
{
  "plugins": ["/home/me/src/arasan01-stack"]
}
```

`package.json` があるディレクトリを指定してください。`opencode/index.js` 単体や `skills/` は指定しません。相対パスを使う場合は設定ファイルの場所が基準です。

## 以前の外部版がある場合

`opencode debug config` で追加の `skills` を調べ、ユーザー設定内の `.agents/skills/` と `skills/`、共有先の `~/.agents/skills/` と `~/.claude/skills/`、リンク先を確認します。以前の `skills` CLI で導入した同名のスキルは更新しません。新たな読み込み先の追加も不要です。

同じ ID があれば、下の手順で実際の読み込み元を確認します。外部版と競合する場合は両方のパスと影響を報告します。本人の同意があり、旧版専用の追加パスと確認できた場合だけ、その指定を外して `opencode reload` 後に再確認します。他のスキルを含む読み込み先、共有ファイル、手元の変更、`skills-lock.json` はそのまま残します。

## 読み込みを確認する

導入後と更新後に、対象のプロジェクトで確認します。

```sh
opencode debug config
opencode debug agents
```

`debug config` で意図した配布元を確認します。`debug agents` が完了するまで待ち、一覧に `architect`、`comment-sicko`、`reviewer` があることを確認します。既存のエージェントは導入前とモードや権限を比較します。表示されない場合は stack を追加し直さず、無効化の設定や読み込み時のエラーを調べます。

stack 既定の `reviewer` は読み取り専用のサブエージェントです。実行時に使えるツールは OpenCode が許可した `read`、`glob`、`grep`、`skill` に限ります。全体設定で許可していても、編集、シェル実行、ほかのエージェントへの委任はできません。この制限はエージェント一覧の権限だけでは確認できません。

エージェント一覧だけではスキル本文を読めたかは分かりません。モデルを使える場合は `opencode` で新しいセッションを開き、次のように依頼します。

```text
@arasan01-help 相談だけしたいときの依頼例を一つ教えてください。作業は始めないでください。
```

セッションで `arasan01-help` の読み込みを確認します。回答だけで成功と判断しません。読めない場合は、対象エージェントの `skill` 権限と同じ ID の別のスキルがないかを調べます。権限を勝手に緩めないでください。

次の依頼で、3つとも stack から読み込まれたか確認します。モデルが使えないときはファイルの配置までを報告し、本文の読み込みは未確認とします。

```text
@yomiyasu と @imozuru と @imogui の説明をそれぞれ一文で教えてください。推敲や調査、スクリプトの実行はしないでください。
```

`imozuru` と `imogui` のスクリプトには Python 3.10 以上が必要です。[追加の依存関係](../../imozuru/references/tools.md)の有無はスキルの読み込みと分けて報告します。

## stack だけを更新する

`github:arasan01/stack` で導入した場合は自動更新されません。`opencode plugin check github:arasan01/stack` で更新の有無を調べ、変更内容を確認してから更新します。引数なしの `plugin update` は他のプラグインも更新します。

```sh
opencode plugin update github:arasan01/stack
```

ローカルのディレクトリは `plugin update` の対象外です。手元の変更を保ってチェックアウトを更新し、依存関係が変わったら導入時と同じコマンドで入れ直します。設定を読み直すには `opencode reload` を使います。監視対象外の変更が反映されず、共有サーバーの再起動が必要な場合は、ほかのセッションへの影響を確認し、利用者の了承を得てから `opencode service restart` を実行します。

## stack を削除する

上の GitHub 版をユーザー設定から外す場合は次を実行します。

```sh
opencode plugin remove github:arasan01/stack
```

ローカル版は追加したパスまたは `package` と `options` を含む stack の項目だけを `plugins` から削除します。チェックアウトは残します。対象のプロジェクトで `opencode debug config` を再実行し、別の設定元に stack の指定が残っていないか確認します。

公式資料：[プラグインの管理](https://opencode.ai/docs/plugins/) · [CLI コマンド](https://opencode.ai/docs/cli/commands/) · [スキルの読み込みと権限](https://opencode.ai/docs/skills/)
