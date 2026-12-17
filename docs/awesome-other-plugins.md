# stack と一緒に使う外部ツール

`yomiyasu`、`imozuru`、`imogui` は stack に含まれます。同名の外部版は以下の導入・更新の対象から外します。以前に導入した場合は、[OMP](../skills/arasan01-help/references/setup-omp.md#同名のスキルがある場合)、[OpenCode v2](../skills/arasan01-help/references/setup-opencode.md#以前の外部版がある場合)、[ChatGPT Work / Codex](../skills/arasan01-help/references/setup-chatgpt.md#以前の外部版がある場合) の手順で読み込み元を確認してください。

Codex で以下の手順を使うのは外部ツールを依頼された場合だけです。stack と旧版の pstack は対象から外します。

OMP と Codex では、初回も定期実行も、変更前に現在のプロファイルを調べます。下の表を各ツールに適用してください。AWS 以外のプラグインも同じ扱いです。

| 実行前の状態 | 実行すること |
|---|---|
| 導入済み | 対象のユーザープラグインを元の配布元から更新する |
| 未導入で追加の依頼がある | 配布元が未登録なら登録し、対象だけを導入する |
| 未導入で、それ以外 | 配布元の登録も導入も省く。希望は聞かず、OMP の推奨プラグインは結果の備考で紹介する |
| 導入状況や配布元が不明 | その項目は変更せず、確認できなかった理由を報告する |

同じ配布元の情報は1回だけ更新します。手元の変更や同名の別の配布元を上書きせず、無効化とバージョン固定を維持します。設定を保てない項目は保留し、残りを続けます。

## ChatGPT デスクトップの Codex / Codex CLI

`codex plugin marketplace list` で配布元を、`codex plugin list --json` の `installed` で導入済みの ID、バージョン、有効かどうかを確認します。`available` には未導入の候補も含まれます。CLI がない場合は同じプロファイルのプラグイン管理画面で確認します。

### Codex のプラグインを更新する

1. Git から登録した配布元ごとに `codex plugin marketplace upgrade <マーケットプレイス名>` を実行します。すでに更新した配布元は省きます。
2. 対象の外部ツールの各 ID について、配布元に新しいバージョンがあれば本体に適用します。有効で固定のない個人用プラグインを同じ配布元から更新できる CLI では `codex plugin add <プラグイン名@マーケットプレイス名> --json` を使えます。無効なものに `add` を使うと有効に戻ることがあります。無効のまま更新する場合や別の方法で管理している場合は、`/plugins` や管理画面など元の管理方法で更新します。
3. 導入済みの一覧を再取得し、バージョンと有効状態を照合します。`local` と表示される場合は `add` が返す `installedPath` 内の `plugin.json` などで実際のバージョンを確認します。配布情報だけ更新できた場合は、本体の更新を保留として報告します。

## Oh My Pi（OMP）

現在のプロファイルで `omp plugin marketplace list` と `omp plugin list --scope user --json` を確認します。`marketplace` のうち `scope` が `user` の対象だけを更新します。`npm` など別の方法で導入したユーザープラグインも元の管理方法で更新します。

対象の配布元ごとに `omp plugin marketplace update <マーケットプレイス名>` を実行します。対象の各 ID について `omp plugin upgrade --scope user --dry-run <プラグイン名@マーケットプレイス名>` で差分を確認します。更新があれば `--dry-run` を外して実行し、導入済みの一覧で結果を確認します。

## Agent Toolkit for AWS（任意）

[Agent Toolkit for AWS](https://github.com/aws/agent-toolkit-for-aws) の `aws-core` は設計・構築・運用に、`aws-startup-advisor` はスタートアップ向けの構成や費用の相談に使います。導入済みかどうかは個別に判定します。たとえば `aws-core` だけが入っていれば、上の更新手順で `aws-core` を更新します。`aws-startup-advisor` を一緒に追加するのは依頼があったときだけです。

新規導入を頼まれた場合は、使う環境で未登録なら配布元を追加し、依頼されたプラグインの行だけを実行します。

### Codex で AWS を追加する

```sh
codex plugin marketplace add aws/agent-toolkit-for-aws
codex plugin add aws-core@agent-toolkit-for-aws
codex plugin add aws-startup-advisor@agent-toolkit-for-aws
```

### OMP で AWS を追加する

```sh
omp plugin marketplace add aws/agent-toolkit-for-aws
omp plugin install --scope user aws-core@agent-toolkit-for-aws
omp plugin install --scope user aws-startup-advisor@agent-toolkit-for-aws
```

AWS の MCP サーバーの起動には [uvx](https://docs.astral.sh/uv/getting-started/installation/) が必要です。導入確認のために AWS へサインインしたり、アカウントのリソースを操作したりする必要はありません。[AWS の利用ガイド](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/)

## 導入後の確認

導入済みのものだけを確認します。`aws-core` は `aws-serverless`、`aws-startup-advisor` は `architect-for-startups` が目印です。Codex は新しいセッションのスキル一覧で提供元を確認し、OMP は `omp read skill://aws-serverless` のように読み込みます。
