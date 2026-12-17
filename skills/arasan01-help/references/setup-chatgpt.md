# ChatGPT Work / Codex に stack を導入・更新する

## 自分用の stack を ChatGPT に任せる

[README の ChatGPT Work / Codex 欄](https://github.com/arasan01/stack/blob/main/README.md#chatgpt-work--codex)から共通の依頼文をコピーして送ります。配布 ZIP は実行時に取得するため、事前のダウンロードは不要です。

Plugin Creator は選択中のワークスペースに非公開で新規作成します。ワークスペースを選択していない場合は個人アカウントに保存します。ChatGPT Work と Codex の片方に表示されない場合は、両方のアカウントと保存先を確認します。

同じ保存先で自分が作成した stack が 0 件なら新規作成し、1 件なら同じ ID で更新します。他の人が作成した共有版は対象外です。複数件ある場合や所有状況が不明な場合は保存しません。同一版で内容が一致すれば変更しません。旧版で廃止したファイルは配布時と一致するものだけを削除します。個別編集や出所不明のファイルは保存前に該当パスを報告します。

## 自分用の実行手順

[GitHub Releases の最新安定版](https://github.com/arasan01/stack/releases/latest)を使います。GitHub API では `GET /repos/arasan01/stack/releases/latest` の `tag_name` から先頭の `v` を除き、`assets` で対応する `stack-<バージョン>.zip` を選びます。取得した ZIP の SHA-256 がそのアセットの `digest` と一致し、ルートの `plugin.json` の `name` が `stack`、`version` がタグの版と一致することを実行前に確認します。確認できない場合は保存せず、リリース URL と理由を報告します。

Plugin Creator と Python 3.9 以降を使います。配布元を確認した ZIP から `skills/arasan01-help/scripts/stack_zip.py` だけを一時ディレクトリに取り出します。以下では配布 ZIP を `stack.zip` と表記します。元の ZIP は変更しません。ツールが使えない場合やコマンドが失敗した場合は、処理を止めて理由を伝えます。

### 保存先を確認して pages.json を作る

現在のアカウントとワークスペースの選択状態を確認します。ツールの有無や取得エラーだけで保存先を推測しません。保存完了まで選択を変えません。

- **個人アカウント**では `list_owned_personal_plugins(limit=50)` の `next_cursor` がなくなるまで全ページ取得します。各ページの `plugins` と `next_cursor` を含む結果を順に JSON 配列にして `pages.json` に保存します。欠けたページを空の一覧で代用しません。
- **ワークスペース**では個人一覧を使いません。ChatGPT の Plugins で自分が作成した stack の全件を確認します。画面で確認できない場合は本人にこのワークスペースで作成済みかを聞き、作成済みなら対象のリンクも確認します。`search_plugins` は ID を探すために使えますが、検索結果は網羅的ではありません。検索 0 件は未導入の証拠になりません。`PRIVATE`、編集権限、インストール済みの表示だけでは作成者を判別できません。
  - 自分が作成したものが 0 件と確認できた場合だけ、`{"scope":"WORKSPACE","ownership_confirmed":true,"owned_stack":[]}` を `pages.json` に保存します。
  - 1 件なら検索結果の `id` または過去の Plugin Creator の `plugin_id` をそのまま使って `get_plugin_metadata` を呼びます。現在のワークスペースの対象と一致することを確認し、上記の `owned_stack` 配列に応答の `result` オブジェクトを 1 件入れます。ID を特定できない場合や取得失敗時は新規作成せず停止します。

### 保存と照合

1. `python3 stack_zip.py sync stack.zip pages.json > plan.json` を実行します。`action` が `get_owned_plugin_archive` の場合だけ、返された `args` で現行版を取得します。下記の形式で保存し、`python3 stack_zip.py sync stack.zip pages.json before.json before.tar.gz > plan.json` を実行します。更新だけを明示された場合は両コマンドの `sync` を `update` に、新規導入だけの場合は `install` に置き換えます。
2. `plan.json` が `noop` なら照合済みの同一版です。`blocked` なら理由を報告します。どちらも送信しません。`create_plugin` または `update_plugin` のときだけ、`action` のツールに `args` をそのまま一度渡します。確認のみの依頼ならここで止めます。競合や応答不明時は再送せず、一覧と現行版を再取得して結果を報告します。
3. 保存結果の `result` オブジェクトを `receipt.json` に保存します。返された `plugin_id` で現行版を取得し、`python3 stack_zip.py verify plan.json receipt.json after.json after.tar.gz` を実行します。`verified: true` の場合のみ照合成功です。保存先リンク、保存先の種別、版、削除件数、スキル数を伝えます。保存後に確認できなければ、未確認の項目を明示し、再送しません。

現行版の取得には `get_owned_plugin_archive` を使い、`release_id` を省きます。結果の `plugin` と `release` を1つの JSON オブジェクトとして `before.json` または `after.json` に保存します。同じ応答の `download_url` から取得したアーカイブを `before.tar.gz` または `after.tar.gz` に保存します。URL は記録しません。

配布 ZIP のハッシュと内容はすべて検証します。保存後の照合と次回の同期では、Plugin Creator が変更することのある作者情報（`author`、`developerName`）、アイコンの参照（`logo`、`composerIcon`）、`assets/stack-icon.png` の差分を無視します。更新時にこのアイコンは配布版で上書きされる場合があります。スキル内の画像やフックは引き続き照合します。

Plugin Creator は ZIP にないファイルを保持します。スクリプトは ZIP 内の `release-index.json` で旧版と照合し、削除が必要なパスを `delete_paths` に列挙します。生成された互換マニフェストは削除しません。削除指定に対応しない環境では、削除を省いて更新しないでください。

## ブラウザで操作する

[GitHub Releases](https://github.com/arasan01/stack/releases/latest) の **Assets** から `stack-<バージョン>.zip` をダウンロードします。**Source code (zip)** はリポジトリ全体を含むため、導入には使えません。

- 個人で初めて使う場合は ChatGPT の **Plugins** → **Add ZIP file** から ZIP を選びます。再度追加すると別のコピーができます。
- 管理者がワークスペースに配布する場合は [Admin console](https://admin.openai.com/) で対象のワークスペースを選び、**Plugins** → **Add** → **Upload plugin** から ZIP をアップロードします。
- 更新時は導入済みの **stack** の詳細を開き、**Upload new version** から新しい ZIP を選びます。

導入や更新が終わったら、Work の新しい会話で **stack** を選び、「arasan01-help で使えるスキルを教えて」と依頼して確認します。

ZIP で導入したプラグインは GitHub Releases に新版が出ても自動では更新されません。アップロードの項目が見つからないときは、[必要な権限](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)を確認してください。管理者が GitHub から同期している場合は、ZIP を重ねて導入せずに[同期機能](https://help.openai.com/en/articles/20001504-importing-and-syncing-plugin-marketplaces-from-github)で更新します。

Work では Codex の `SessionStart` フックは動きません。必要なスキルは依頼文で指定してください。ローカルコマンドに依存する手順は、そのコマンドを実行できる環境で使います。

## 以前の外部版がある場合

`yomiyasu`、`imozuru`、`imogui` は stack の ZIP に含まれます。個別に導入・更新しません。新しい会話で stack を指定し、各スキルの提供元を確認します。Codex では `~/.agents/skills/` などの共有先にも同名のスキルが残っている場合があります。競合時は stack 側の名前空間を指定し、区別できなければ読み込み元と未確認の項目を報告します。外部版の無効化や移動は他のツールへの影響を示し、本人の同意を得てから行います。

## Codex で同じ自分用の stack を確認する

新しいセッションで `arasan01-help` と `arasan01-mode` の読み込み元、版、有効状態を確認します。自分で作成したものは `stack@created-by-me-remote` と表示される場合があります。Plugin Creator が使えない環境では、同じアカウントで使える環境から更新します。Git のマーケットプレイスやローカルフォルダから別の stack を追加しません。

従来の `stack@arasan01` や `pstack@pstack` がある場合は、自分用の stack との重複を確認します。旧版しかない場合は、移行先と既存設定を確認してから自分用の stack に切り替えます。旧版の無効化や削除は本人の同意を得てから行います。旧版の `poteto-mode` と `poteto-help` はそれぞれ `arasan01-mode` と `arasan01-help` に対応します。[フックの信頼設定](#codex-で自動で使う場合)も確認してください。

## Codex で自動で使う場合

プラグインの導入とフックの信頼は別です。CLI では `/hooks`、デスクトップでは利用できるフックの管理画面で、stack の `SessionStart` の実行内容を確認してください。信頼できる場合のみ許可し、新しいセッションを開きます。

Windows では標準の Windows PowerShell（`powershell.exe`）を使うため、フックの実行に Git Bash や WSL は不要です。更新後にフックが未信頼に戻った場合は、変更内容を確認してから再度許可してください。

`hooks/hooks.json` で指定したフックは、セッション開始時に「`skill:arasan01-mode` を読み、UI の作業では `skill:human-interface-design` も読む」という指示を渡します。フック自体は設定や `AGENTS.md` を書き換えません。モデル、ツール、承認の条件は Codex 側で決まります。

フックを使わない場合は、依頼ごとに「stack の skill:arasan01-mode を使って」と指定できます。プロジェクトで毎回使いたい場合だけ、既存の `AGENTS.md` を残して次の文を追記し、新しいセッションを開いてください。

```text
作業前に stack の skill:arasan01-mode を読んでください。UI の設計、実装、レビューでは skill:human-interface-design も読んでください。
```

[最初の相談例](recipes.md#最初の相談と作業依頼)で、相談と作業依頼の違いを確認できます。内部スキルが一覧に見えても異常ではありません。`agents/openai.yaml` の `allow_implicit_invocation: false` は自動選択を止める指定で、非表示にする指定ではありません。

## GitHub からの定期更新

ChatGPT Work / Codex の自分用の stack は [GitHub Releases の最新安定版](https://github.com/arasan01/stack/releases/latest) と比較します。更新するときは[自分用の実行手順](#自分用の実行手順)を使います。同じアカウント・保存先には更新処理を1件だけ登録します。

通知だけを依頼された場合は、版の違いと確認できなかった項目を報告し、保存しません。

定期処理の作成や変更は依頼されたときだけ行います。そのときに限り、対象、通知のみか適用までか、頻度、時刻、タイムゾーンのうち不足する情報を確認します。対象のアカウント、保存先、配布元にアクセスできる環境で既存の処理との重複を確認し、登録後に範囲と次回の予定を伝えます。定期実行機能がなければ登録できなかったことを伝えます。
