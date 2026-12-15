# OpenCode v2 に stack を導入する

stack は OpenCode v2 の[サーバープラグイン](https://opencode.ai/docs/build/plugins/)です。プラグイン ID は `arasan01.stack` です。導入するとサーバー上でコードが動くため、先に配布元と変更内容を確認してください。

README のセットアップでは、stack に加えて日本語の推敲用の [yomiyasu](https://github.com/nanaism/yomiyasu) と資料調査用の [imozuru](https://github.com/MaryCache/imozuru) を個人用スキルとして導入・更新します。「stack だけ」と指定された場合は、外部スキルの導入・更新・確認をすべて省きます。どちらの場合も、ほかのプラグインやスキルは変更しません。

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

## 外部スキルを導入・更新する

外部スキルは stack に含まれず、`opencode plugin update` でも更新されません。対象は `yomiyasu` と `imozuru` です。`imogui` は明示的な依頼がない限り追加も更新もしません。

`opencode debug config` で使用中のユーザー設定ディレクトリと追加の `skills` を確認します。以下は標準の `~/.config/opencode` を使う例です。別の場所を使っている場合は、コマンドと設定の両方を読み替えてください。

まずユーザー設定内の `.agents/skills/` と `skills/`、共有先の `~/.agents/skills/` と `~/.claude/skills/`、追加の読み込み先とリンク先を確認します。共有先にあるものはそのまま使います。同じ ID を重複して導入せず、配布元が不明なもの、無効化やバージョン固定、手元の変更があるものは変更せず理由を報告します。

### OpenCode 専用に導入する（既定）

OpenCode のユーザー設定ディレクトリを [skills CLI](https://github.com/vercel-labs/skills) のプロジェクトとして使います。`-p` でプロジェクト内に限定します。未登録の `.agents/skills/` に対象外のスキルが混在している場合は、下の `cd` と更新時の `cd` を空の専用ディレクトリに変更し、読み込み先にもその配下の `.agents/skills/` を指定します。

CLI の設定で `lockfile: false` なら導入を保留します。既存の設定と `skills-lock.json` を退避し、未導入のものだけ次の `add` を実行します。失敗した場合やロックに記録されなかった場合は、今回追加した分だけを取り消し、設定とロックを元に戻します。

```sh
cd ~/.config/opencode || exit 1
npx --yes skills@1.11.0 add nanaism/yomiyasu -p -a opencode --skill yomiyasu -y
npx --yes skills@1.11.0 add MaryCache/imozuru -p -a opencode --skill imozuru -y
```

`.agents/skills/<名前>/SKILL.md` と `skills-lock.json` の配布元・コミットを確認します。ユーザー設定の `skills` 配列に次のパスを一度だけ追加します。既存の `plugins` やほかの読み込み先は残してください。

```json
{
  "skills": ["~/.config/opencode/.agents/skills"]
}
```

[追加の読み込み先](https://opencode.ai/docs/skills/#sources)に相対パスを使うと作業ディレクトリによって参照先が変わるため、`~/` からのパスか絶対パスを使います。`opencode reload` を実行し、普段の作業ディレクトリで[読み込みを確認](#読み込みを確認する)します。

### OpenCode 専用のスキルを更新する

導入時と同じディレクトリで、`skills-lock.json` の記録と実際の配置が一致し、手元の変更がないものだけを名前で指定します。片方だけを更新するときは、その名前だけを残してください。実行前に対象フォルダとロックのコピーを読み込み対象外に保存します。

```sh
cd ~/.config/opencode || exit 1
npx --yes skills@1.11.0 update -p yomiyasu imozuru
```

更新後はロックのコミットと配置を確認します。更新に失敗した場合や記録と配置が一致しない場合は、今回の対象フォルダとロックをまとめて復元します。整合が取れてから `opencode reload` を実行し、読み込み元を確認します。

### 以前の手動配置から移行する

`~/.config/opencode/skills/<名前>/` に直接置いたものは `update -p` の管理外です。導入済みのタグかコミットを特定し、[yomiyasu](https://github.com/nanaism/yomiyasu) または [imozuru](https://github.com/MaryCache/imozuru) の同じ版の `skills/<名前>/` と付属ファイルを含めて比較します。版が分からない場合や差分がある場合は移行を保留します。

一致した場合は一つずつ、旧フォルダを読み込み対象外に退避してから上の専用導入手順を実行します。失敗したら、その作業で追加した分だけを取り消し、旧フォルダ、設定、ロックを元に戻します。

### 共有先の変更を明示的に依頼された場合

`skills@1.11.0` は `-g -a opencode --copy` でも `~/.agents/skills/<名前>/` に書き込みます。Codex などにも反映され、管理記録 `~/.agents/.skill-lock.json` も共有されます。`npx --yes skills@1.11.0 list -g -a opencode` で `not linked` と表示されても未導入とは限りません。実際の配置と OpenCode の読み込み元で判断してください。

`-y` は上書き確認を省きます。共有先への新規導入か、同じ CLI で導入し上の手順で旧版との一致を確認できた更新に限り、依頼された行だけを実行します。一括更新の `skills update` は使いません。

```sh
npx --yes skills@1.11.0 add nanaism/yomiyasu -g -a opencode --skill yomiyasu --copy -y
npx --yes skills@1.11.0 add MaryCache/imozuru -g -a opencode --skill imozuru --copy -y
```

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

外部スキルも対象なら、新しいセッションで次のように依頼し、それぞれの読み込み元を確認します。モデルが使えないときはファイルの配置までを報告し、本文の読み込みは未確認とします。

```text
@yomiyasu と @imozuru の説明をそれぞれ一文で教えてください。推敲や調査、スクリプトの実行はしないでください。
```

`imozuru` のスクリプトには Python 3.10 以上が必要です。[追加の依存関係](https://github.com/MaryCache/imozuru#必要なもの)の有無はスキルの読み込みと分けて報告します。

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
