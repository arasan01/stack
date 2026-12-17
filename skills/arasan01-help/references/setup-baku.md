# 3D制作に使う Baku の準備

[three-dimensional-design](../../three-dimensional-design/SKILL.md) は、造形や見せ方を判断します。シーンの制作とレンダリングには、stack とは別に [Baku 本体と同梱の公式スキル](https://github.com/anomalyco/baku#install) が必要です。提供された画像の批評だけなら、インストールは不要です。

1. 制作する環境で公式の手順に従い、OS に合う Baku を導入します。作例の再制作には Bash と `ba` CLI を使います。
2. インストーラーが表示した `current/skills/baku` ディレクトリを、利用するホストのスキル検索先に登録します。`SKILL.md` だけでなく参照資料も必要です。OpenCode だけで使う場合は OpenCode の設定ディレクトリ内に置き、共有のグローバル検索先には追加しません。
3. 新しいセッションで `skill:three-dimensional-design` と `skill:baku` がそれぞれ読めることを確認します。Baku 更新時は同梱スキルも同じ版に合わせます。
4. 未使用のセッション名で `ba --session stack-3d-check session.ping` を実行します。応答を確認したら自分が起動したセッションだけを `ba --session stack-3d-check session.shutdown` で閉じます。
5. [作例の再制作](../../three-dimensional-design/examples/index.md#rebuild-and-change-one-thing)で実際に画像が出るか確認します。接続できてもレンダリングに成功するとは限りません。

導入先の案内は [OMP](setup-omp.md)、[OpenCode](setup-opencode.md)、[ChatGPT Work / Codex](setup-chatgpt.md) を参照してください。ホストが外部 CLI を実行できない場合は画像の研究や批評までに留めます。
