# stack の導入と更新

[ChatGPT Work / Codex](#chatgpt-work--codex) は同じアカウント・同じ保存先のプラグインを共有します。[Oh My Pi（OMP）](#omp-に-stack-だけを導入する) は OMP のマーケットプレイスを使います。

## ChatGPT Work / Codex

### 自分用の stack を ChatGPT に任せる

[README の ChatGPT Work / Codex 欄](https://github.com/arasan01/stack/blob/main/README.md#chatgpt-work--codex)から共通の依頼文をコピーして送ります。配布 ZIP は実行時に取得するため、事前のダウンロードは不要です。

Plugin Creator は選択中のワークスペースに非公開で新規作成します。ワークスペースを選択していない場合は個人アカウントに保存します。ChatGPT Work と Codex の片方に表示されない場合は、両方のアカウントと保存先を確認します。

同じ保存先で自分が作成した stack が 0 件なら新規作成し、1 件なら同じ ID で更新します。他の人が作成した共有版は対象外です。複数件ある場合や所有状況が不明な場合は保存しません。同一版で内容が一致すれば変更しません。旧版で廃止したファイルは配布時と一致するものだけを削除します。個別編集や出所不明のファイルは保存前に該当パスを報告します。

### 自分用の実行手順

[GitHub Releases の最新安定版](https://github.com/arasan01/stack/releases/latest)を使います。GitHub API では `GET /repos/arasan01/stack/releases/latest` の `tag_name` から先頭の `v` を除き、`assets` で対応する `stack-<バージョン>.zip` を選びます。取得した ZIP の SHA-256 がそのアセットの `digest` と一致し、ルートの `plugin.json` の `name` が `stack`、`version` がタグの版と一致することを実行前に確認します。確認できない場合は保存せず、リリース URL と理由を報告します。

Plugin Creator と Python 3.9 以降を使います。配布元を確認した ZIP から `skills/arasan01-help/scripts/stack_zip.py` だけを一時ディレクトリに取り出します。以下では配布 ZIP を `stack.zip` と表記します。元の ZIP は変更しません。ツールが使えない場合やコマンドが失敗した場合は、処理を止めて理由を伝えます。

#### 保存先を確認して pages.json を作る

現在のアカウントとワークスペースの選択状態を確認します。ツールの有無や取得エラーだけで保存先を推測しません。保存完了まで選択を変えません。

- **個人アカウント**では `list_owned_personal_plugins(limit=50)` の `next_cursor` がなくなるまで全ページ取得します。各ページの `plugins` と `next_cursor` を含む結果を順に JSON 配列にして `pages.json` に保存します。欠けたページを空の一覧で代用しません。
- **ワークスペース**では個人一覧を使いません。ChatGPT の Plugins で自分が作成した stack の全件を確認します。画面で確認できない場合は本人にこのワークスペースで作成済みかを聞き、作成済みなら対象のリンクも確認します。`search_plugins` は ID を探すために使えますが、検索結果は網羅的ではありません。検索 0 件は未導入の証拠になりません。`PRIVATE`、編集権限、インストール済みの表示だけでは作成者を判別できません。
  - 自分が作成したものが 0 件と確認できた場合だけ、`{"scope":"WORKSPACE","ownership_confirmed":true,"owned_stack":[]}` を `pages.json` に保存します。
  - 1 件なら検索結果の `id` または過去の Plugin Creator の `plugin_id` をそのまま使って `get_plugin_metadata` を呼びます。現在のワークスペースの対象と一致することを確認し、上記の `owned_stack` 配列に応答の `result` オブジェクトを 1 件入れます。ID を特定できない場合や取得失敗時は新規作成せず停止します。

#### 保存と照合

1. `python3 stack_zip.py sync stack.zip pages.json > plan.json` を実行します。`action` が `get_owned_plugin_archive` の場合だけ、返された `args` で現行版を取得します。下記の形式で保存し、`python3 stack_zip.py sync stack.zip pages.json before.json before.tar.gz > plan.json` を実行します。更新だけを明示された場合は両コマンドの `sync` を `update` に、新規導入だけの場合は `install` に置き換えます。
2. `plan.json` が `noop` なら照合済みの同一版です。`blocked` なら理由を報告します。どちらも送信しません。`create_plugin` または `update_plugin` のときだけ、`action` のツールに `args` をそのまま一度渡します。確認のみの依頼ならここで止めます。競合や応答不明時は再送せず、一覧と現行版を再取得して結果を報告します。
3. 保存結果の `result` オブジェクトを `receipt.json` に保存します。返された `plugin_id` で現行版を取得し、`python3 stack_zip.py verify plan.json receipt.json after.json after.tar.gz` を実行します。`verified: true` の場合のみ照合成功です。保存先リンク、保存先の種別、版、削除件数、スキル数を伝えます。保存後に確認できなければ、未確認の項目を明示し、再送しません。

現行版の取得には `get_owned_plugin_archive` を使い、`release_id` を省きます。結果の `plugin` と `release` を1つの JSON オブジェクトとして `before.json` または `after.json` に保存します。同じ応答の `download_url` から取得したアーカイブを `before.tar.gz` または `after.tar.gz` に保存します。URL は記録しません。

配布 ZIP のハッシュと内容はすべて検証します。保存後の照合と次回の同期では、Plugin Creator が変更することのある作者情報（`author`、`developerName`）、アイコンの参照（`logo`、`composerIcon`）、`assets/stack-icon.png` の差分を無視します。更新時にこのアイコンは配布版で上書きされる場合があります。スキル内の画像やフックは引き続き照合します。

Plugin Creator は ZIP にないファイルを保持します。スクリプトは ZIP 内の `release-index.json` で旧版と照合し、削除が必要なパスを `delete_paths` に列挙します。生成された互換マニフェストは削除しません。削除指定に対応しない環境では、削除を省いて更新しないでください。

### ブラウザで操作する

[GitHub Releases](https://github.com/arasan01/stack/releases/latest) の **Assets** から `stack-<バージョン>.zip` をダウンロードします。**Source code (zip)** はリポジトリ全体を含むため、導入には使えません。

- 個人で初めて使う場合は ChatGPT の **Plugins** → **Add ZIP file** から ZIP を選びます。再度追加すると別のコピーができます。
- 管理者がワークスペースに配布する場合は [Admin console](https://admin.openai.com/) で対象のワークスペースを選び、**Plugins** → **Add** → **Upload plugin** から ZIP をアップロードします。
- 更新時は導入済みの **stack** の詳細を開き、**Upload new version** から新しい ZIP を選びます。

導入や更新が終わったら、Work の新しい会話で **stack** を選び、「arasan01-help で使えるスキルを教えて」と依頼して確認します。

ZIP で導入したプラグインは GitHub Releases に新版が出ても自動では更新されません。アップロードの項目が見つからないときは、[必要な権限](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)を確認してください。管理者が GitHub から同期している場合は、ZIP を重ねて導入せずに[同期機能](https://help.openai.com/en/articles/20001504-importing-and-syncing-plugin-marketplaces-from-github)で更新します。

Work では Codex の `SessionStart` フックは動きません。必要なスキルは依頼文で指定してください。ローカルコマンドに依存する手順は、そのコマンドを実行できる環境で使います。

### Codex で同じ自分用の stackを確認する

新しいセッションで `arasan01-help` と `arasan01-mode` の読み込み元、版、有効状態を確認します。自分で作成したものは `stack@created-by-me-remote` と表示される場合があります。Plugin Creator が使えない環境では、同じアカウントで使える環境から更新します。Git のマーケットプレイスやローカルフォルダから別の stack を追加しません。

従来の `stack@arasan01` や `pstack@pstack` がある場合は、自分用の stack との重複を確認します。旧版しかない場合は、移行先と既存設定を確認してから自分用の stack に切り替えます。旧版の無効化や削除は本人の同意を得てから行います。旧版の `poteto-mode` と `poteto-help` はそれぞれ `arasan01-mode` と `arasan01-help` に対応します。[フックの信頼設定](#codex-で自動で使う場合)も確認してください。

## README の依頼を受けたら

ここからは OMP の依頼だけが対象です。初回も更新時も、OMP の個人用プロファイルで次の手順を実行します。AWS の利用予定や定期更新の希望は聞きません。「stack だけ」と指定された場合は、この下の環境別の手順で stack だけを扱います。

1. [外部ツール一覧](https://github.com/arasan01/stack/blob/main/docs/awesome-other-plugins.md)に従い、変更前に導入済みのプラグインとスキルを調べます。配布元、バージョン、有効かどうかを記録します。配布元に掲載されているだけのものは除きます。
2. 必須の `stack@arasan01`、`yomiyasu`、`imozuru` のうち、確認して未導入と分かったものを導入します。ほかのツールは追加を依頼されたものだけ導入します。下の環境別の手順と外部ツール一覧を使います。
3. 最初に導入を確認した必須ツールと全ユーザープラグインをそれぞれの配布元から更新します。AWS も対象です。stack が最新でも残りを確認します。配布元の不一致、手元の変更、権限不足などで更新できないものがあれば、その項目だけ保留して続けます。
4. 導入状況を再取得し、`arasan01-help`、`arasan01-mode` と外部スキルの動作を確認します。新規導入、更新前後のバージョン、変更なし、保留と失敗の理由を報告します。必須のツールが欠けていればセットアップは未完了です。新しいセッションや本人の操作が必要なら、未確認の項目と次の操作を伝えます。

無効化やバージョン固定などの設定は維持します。OMP ではユーザースコープを使い、`config.yml` は置き換えません。認証、フックの信頼、システムツールの追加、再起動は本人に任せます。

## GitHub からの定期更新

ChatGPT Work / Codex の自分用の stackは [GitHub Releases の最新安定版](https://github.com/arasan01/stack/releases/latest) と比較します。更新するときは[自分用の実行手順](#自分用の実行手順)を使います。同じアカウント・保存先には更新処理を1件だけ登録します。

OMP で [README の依頼](#readme-の依頼を受けたら)を定期実行すると、毎回その時点の導入状況から更新対象を決めます。前回の一覧を使い回すと、その後に追加したプラグインを更新できず、削除した任意のツールを再導入してしまいます。実行中は回答を待たず、本人の操作が必要な項目をまとめて報告します。

- 更新の適用を任された場合は、指定された範囲で導入・更新と確認まで進めます。既存の「stack だけ」の定期処理は対象を広げません。
- 通知だけの場合は、導入済みのバージョンと配布元の公開情報を読み取って差分と未確認の項目を伝えます。OMP の stack は GitHub の `arasan01/stack` の `main` にある `VERSION` と比較します。マーケットプレイスの更新、導入、設定変更は行いません。

定期処理の作成や変更は依頼されたときだけ行います。そのときに限り、対象、通知のみか適用までか、頻度、時刻、タイムゾーンのうち不足する情報を確認します。対象のプロファイルと配布元にアクセスできる環境で既存の処理との重複を確認し、登録後に範囲と次回の予定を伝えます。定期実行機能がなければ登録できなかったことを伝えます。

## Codex で自動で使う場合

プラグインの導入とフックの信頼は別です。CLI では `/hooks`、デスクトップでは利用できるフックの管理画面で、stack の `SessionStart` の実行内容を確認してください。信頼できる場合のみ許可し、新しいセッションを開きます。

Windows では標準の Windows PowerShell（`powershell.exe`）を使うため、フックの実行に Git Bash や WSL は不要です。更新後にフックが未信頼に戻った場合は、変更内容を確認してから再度許可してください。

`hooks/hooks.json` で指定したフックは、セッション開始時に「`skill:arasan01-mode` を読み、UI の作業では `skill:human-interface-design` も読む」という指示を渡します。フック自体は設定や `AGENTS.md` を書き換えません。モデル、ツール、承認の条件は Codex 側で決まります。

フックを使わない場合は、依頼ごとに「stack の skill:arasan01-mode を使って」と指定できます。プロジェクトで毎回使いたい場合だけ、既存の `AGENTS.md` を残して次の文を追記し、新しいセッションを開いてください。

```text
作業前に stack の skill:arasan01-mode を読んでください。UI の設計、実装、レビューでは skill:human-interface-design も読んでください。
```

[最初の相談例](recipes.md#最初の相談と作業依頼)で、相談と作業依頼の違いを確認できます。内部スキルが一覧に見えても異常ではありません。`agents/openai.yaml` の `allow_implicit_invocation: false` は自動選択を止める指定で、非表示にする指定ではありません。

## OMP に stack だけを導入する

旧版の `pstack@pstack` を使っている場合は、旧版を無効にしてから導入します。`ttsr.disabledRules` 内の旧ルール名は `arasan01-mode` に変更します。

OMP が起動し、モデルと会話できるプロファイルで作業してください。

```sh
omp plugin marketplace add arasan01/stack
omp plugin install --scope user stack@arasan01
```

マーケットプレイスを登録済みなら `omp plugin marketplace list` で登録元を確認し、同じ登録元なら `add` を省きます。stack も導入済みなら、再インストールせず下の更新手順を使います。導入後は `omp plugin list` と `omp read skill://arasan01-help` で、使いたいプロファイルから読み込めるか確認します。

[最初の相談例](recipes.md#最初の相談と作業依頼)では、相談から作業依頼までの流れを紹介しています。

## OMP で stack だけを更新する

```sh
omp plugin marketplace update arasan01
omp plugin upgrade --scope user --dry-run stack@arasan01
```

新しい版に更新できる場合は、2つ目のコマンドから `--dry-run` を外して実行します。`omp plugin list` で導入済みの版を確認します。

## OMP のルールと依存ツール

メインは `arasan01-mode` の全文を読みます。作業を委任されたエージェントは `worker.md` を通じて「Working together」を参照します。直接起動したエージェントにはこの案内は届きません。

特定のルールだけを無効にするには、対象の設定の `ttsr.disabledRules` に `tool-routing`、`arasan01-mode`、`nuclear-review` のうち不要な名前だけを追加します。既存の項目は残してください。`--no-rules` はほかのルールもすべて無効にします。

プロバイダーの認証は別途行い、`omp models --json` で利用できるモデルを確認します。PR の監視や公開には GitHub CLI の認証（`gh auth login`）、同梱の `watch-pr` スクリプトには Bun が必要です。これらのツールは使う作業に合わせて用意します。

## OMP に環境全体のセットアップと更新を依頼する

ここからは、README のセットアップに加えて [arasan01 のベース設定](https://github.com/arasan01/stack/blob/main/config.yml)も使いたい場合だけの手順です。適用すると、現在のモデル、サブエージェント、自動更新などの設定が置き換わります。README の依頼だけでは適用しません。

環境全体を揃えたい場合は、対象のプロファイルで OMP を開き、次の依頼を送ります。初回と更新で同じ文を使えます。

```text
今開いている OMP を、このセッションから https://github.com/arasan01/stack に沿ってセットアップしてください。導入済みのものは更新してください。手順の説明だけで終わらず、実行できる操作は自分で実行してください。

1. 現在の OMP プロファイルを確認し、同じプロファイルで全コマンドを実行する。
   `omp config path` が示すエージェントディレクトリを確認し、その中の `config.yml` を対象にする。プロジェクト設定や起動時のオーバーレイは変更しない。
   対象を特定できない場合や、既存の対象が通常ファイルでない場合は設定を変更しない。シンボリックリンクはたどらない。
2. https://github.com/arasan01/stack/blob/main/skills/arasan01-help/references/setup.md の「README の依頼を受けたら」に従い、必須のツールと導入済みの全ユーザープラグインを更新する。任意のツールの新規導入は指定されたものに限る。
3. 同じ公式リポジトリの最新版の `config.yml` を取得する。取得できなければ古い設定で代用しない。
4. リポジトリの `config.yml` と、適用先の `config.yml` のキーと値をローカルで比較する。既存設定とのマージは行わない。
   `config.yml` がまだなければ、新規作成として扱う。
   内容が同じ場合や、既存ファイルを読み取れず差分を確認できない場合は書き換えない。
   既存のキー・値・コメントを失う場合や、自動更新・権限・同意に関わる設定が変わる場合は、対象パス、追加・変更・削除するキーと影響を示す。
   `ask` で上書きの明示承認を取り、承認を既定の選択肢にしない。秘密値や未加工の差分はチャットやログに出さない。
   却下・取消・未回答の場合は設定を変更しない。`ask` が使えなければ、チャットで明示承認を得るまで設定を変更しない。
5. 設定を適用する場合は、作業中に対象ファイルが変わっていないことを確かめる。
   既存ファイルがあれば、本人だけが読める日時付きバックアップを新規作成する。
   リポジトリの `config.yml` を適用先と同じディレクトリの一時ファイルに書き出す。YAML を検証してから、対象ファイルを原子的に置き換える。
   プロジェクト設定やオーバーレイの影響がない状態で `omp config get task.maxConcurrency --json` と `omp config get personality --json` を実行し、リポジトリの設定と一致することを確認する。
   読み込みに失敗したら、自分が書いたファイルが変更されていないことを確認してから復元する。
   読み込みに失敗し、元ファイルがなかった場合は、自分が作成したファイルがその後変更されていなければ取り除く。
6. `omp plugin marketplace list` と `omp plugin list` で登録・導入・更新結果を、`omp models --json` で設定済みモデルの利用可否を確認する。
   新規導入、更新、変更なし、失敗を分け、適用した設定パス、バックアップ先、残っている作業を報告する。
   認証、システム依存の導入、現在の OMP の再起動は勝手に行わない。
```
