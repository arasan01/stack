# 今の困りごとから選ぶ

名前を知らなくても、近い場面を開いてください。各項目のリンク先に、送れる依頼文と、そこで何が返るかを並べました。名前だけ知っているときは、このページでその名前を検索してください。

[頼む前](#頼む前) · [コードを読む](#コードを読む) · [作り方を決める](#作り方を決める) · [動作を確かめる](#動作を確かめる) · [レビューとPR](#レビューとpr) · [離席から戻る](#離席から戻る) · [チームに伝える](#チームに伝える) · [同じ注意を繰り返す](#同じ注意を繰り返す)

## 頼む前

- OMP で変更後のレビューだけを自動化するなら `free`。依頼に合う手順の選択から検証、差し戻しまで Rails に任せるなら `guided`、担当ごとに使うスキルも指定するなら `restricted`。後者の 2 モードでは収集担当の `modelRoles.smol` を明示します。検証コマンドは `@smol` が選び、`ovnfs` の一時チェックアウトで実行します。→ [作業の進め方を選ぶ `/drive`](references/recipes.md#omp-で作業の進め方を選ぶ)

- 相談しただけで修正が始まると困る → [依頼文を一緒に作る `skill:arasan01-help`](references/recipes.md#最初の相談と作業依頼)。直して実際に確かめてほしいなら [作業を頼む `skill:arasan01-mode`](references/recipes.md#最初の相談と作業依頼)。
- こちらの意図が伝わったか不安 → [相手の理解を聞く `skill:in-your-own-words`](references/recipes.md#依頼のすれ違いを防ぐ)。
- 「ちゃんと調べて」では何を確認するか曖昧 → [根拠と完了条件を補う `skill:sharpen`](references/recipes.md#依頼のすれ違いを防ぐ)。そもそも何と呼ぶのか分からない → [用語の違いを知る `skill:reframe`](references/recipes.md#依頼のすれ違いを防ぐ)。OMP の入力欄で両方使うなら [送信前の `/refine <依頼文>`](references/recipes.md#omp-で送信前に依頼文を推敲する)。

## コードを読む

- どこで値が変わる？ → [処理を追う `skill:how`](references/recipes.md#調査と理解)。なぜこの仕様？ → [判断の記録を探す `skill:why`](references/recipes.md#調査と理解)。自分でも説明できるようになりたい → [一例を追って学ぶ `skill:teach`](references/recipes.md#調査と理解)。
- 問題の発端が X の投稿で、返信と投稿者の続きが混ざっている → [公開スレッドを読む `skill:twitter`](references/recipes.md#調査と理解)。

## 一次資料を調べる

- 原文を探し、引用元をたどって手元に残したい → [収集する `skill:imozuru`](references/recipes.md#一次資料の収集と検証)。集めた原文から判断できることと反例を知りたい → [根拠を照合する `skill:imogui`](references/recipes.md#一次資料の収集と検証)。

## 作り方を決める

- 今の保存処理に機能を足すと、誰が状態を持つか曖昧になる → [変更後の境界を決める `skill:architect`](references/recipes.md#設計の進め方)。移行をどこで区切れば再開できる？ → [手順を設計する `skill:figure-it-out`](references/recipes.md#設計の進め方)。
- 同じ問題に別解が欲しい → [比較して一案に仕上げる `skill:arena`](references/recipes.md#並行して進める)。調べたい箇所が多い → [分担して全件を報告する `skill:swarm`](references/recipes.md#並行して進める)。今の編集を残して試したい → [作業場所を分ける `skill:ovnfs`](references/recipes.md#並行して進める)。
- どんな画面なら迷わず操作できる？ → [動く画面で試す `skill:human-interface-design`](references/recipes.md#設計と計画)。彫刻を一周したときの見え方や、成長による形の変化、霧を通る光を比べたい → [立体を作る・批評する `skill:three-dimensional-design`](references/recipes.md#3dの造形見せ方を相談する)。見せる順番や音を決めたい → [絵コンテや動画を作る `skill:launch-video`](references/recipes.md#製品紹介とリリース動画)。

## 動作を確かめる

- 直す前に不具合が出るテストを残したい → [失敗を先に示す `skill:tdd`](references/recipes.md#実装と修正)。型で成功と失敗を区別したい → [TypeScript の書き方 `skill:typescript-best-practices`](references/recipes.md#実装と修正)。
- ビルドは通ったが、本当に操作した？ → [繰り返し試せる手順を作る `skill:create-verification-skill`](references/recipes.md#動作と性能の検証)。検証手順が古そう → [実物と照合する `skill:maintain-verification-skill`](references/recipes.md#動作と性能の検証)。
- たまにしか起きない二重処理が心配 → [操作の順序をモデルで検査する `skill:create-formal-verification-skill`](references/recipes.md#競合や再試行を調べる)。実装を変えた後なら [モデルのずれを調べる `skill:maintain-formal-verification-skill`](references/recipes.md#競合や再試行を調べる)。反例や証明を読み解くなら [図で追う `skill:statechart`](references/recipes.md#競合や再試行を調べる)。
- 速くなったのはキャッシュのせい？ → [計測条件を疑う `skill:benchmark-checklist`](references/recipes.md#動作と性能の検証)。

## レビューとPR

- 小さな変更なのに影響先が不安 → [差分の外を試す `skill:blast-radius`](references/recipes.md#レビューとマージ)。自分の見落としを探したい → [複数の視点で反証する `skill:interrogate`](references/recipes.md#レビューとマージ)。修正のたびに分岐が増える → [保守性を厳しく見る `skill:nuclear-code-quality-review`](references/recipes.md#レビューとマージ)。コメントを残すか迷う → [ソースの注釈を点検する `skill:no-comments`](references/recipes.md#レビューとマージ)。
- 読む順番を伝えたい → [PR本文を下書きする `skill:make-pr-easy-to-review`](references/recipes.md#prを出す前と出した後)。何を指摘された？ → [レビューの会話を読む `skill:get-pr-comments`](references/recipes.md#prを出す前と出した後)。
- チェックが落ちた → [ログから直す `skill:fix-ci`](references/recipes.md#prを出す前と出した後)。変更が衝突した → [両方の意図を残す `skill:fix-merge-conflicts`](references/recipes.md#prを出す前と出した後)。この先も見てほしい → [PRの継続対応 `skill:babysit`](references/recipes.md#prを出す前と出した後)。

## 離席から戻る

- 前のチャットで何を決めた？ → [過去の会話を探す `skill:recall`](references/recipes.md#離席と再開)。今のチャットで何が変わった？ → [判断待ちを読む `skill:ketchup`](references/recipes.md#離席と再開)・[字幕付きで見る `skill:ketchup-video`](references/recipes.md#離席と再開)。直前の答えだけ難しい → [短く言い直す `skill:bro`](references/recipes.md#離席と再開)。
- 留守中の判断を後で調べたい → [理由と証拠を記録する `skill:show-me-your-work`](references/recipes.md#離席と再開)。会話の圧縮後にエージェント自身が続きを確認するのは [自動の `skill:resume`](#作業中に任せられること)。

## チームに伝える

- 週報に書く成果を拾いたい → [自分のコミットを集計する `skill:what-did-i-get-done`](references/recipes.md#文章の作成と推敲)。利用者向けに書き起こしたい → [読み手に合わせる `skill:technical-writing`](references/recipes.md#文章の作成と推敲)。原稿はあるが長い → [意味を保って直す `skill:unslop`](references/recipes.md#文章の作成と推敲)。

- 日本語の案内で「できる」と「してよい」を取り違えていないか、読み手に合わせて推敲したい → [原文と比べる `skill:yomiyasu`](references/recipes.md#文章の作成と推敲)。

## 同じ注意を繰り返す

- また同じミスをされた → [過去の失敗を防げる仕組みに変える `skill:correct`](references/recipes.md#エージェントへの指示を整理する)。指示が増えすぎた → [削っても困らないか試す `skill:no-prose`](references/recipes.md#エージェントへの指示を整理する)。うまくいった手順を別の案件でも使いたい → [個人スキルを提案してもらう `skill:better-days`](references/recipes.md#個人スキルの見直し)。

## 作業中に任せられること

上の例は自分で目的を指定したいときの頼み方です。次の表は [mode](../arasan01-mode/SKILL.md) が[作業の種類](../arasan01-mode/workflows.md)や[手順](../arasan01-mode/playbooks.md)に応じて選ぶものです。両方にあるものは、普段は名前を省けます。**途中の判断だけを結果として受け取りたいとき**に指名してください。表にないスキルも、各スキルの説明と依頼内容が合えばホストが選ぶことがあります。

| 任せられる場面 | あえて指名するとき |
| --- | --- |
| 開始時は `arasan01-mode`。目的や許可の範囲が曖昧なら `in-your-own-words` | 作業の前に理解の確認だけで止める |
| 変更前は `how`、経緯を調べるなら `why`、構造が未決なら `architect` | 今の仕組み、過去の判断、次の設計のどれかに絞る |
| 独立した分担は `swarm`、同じ課題の競合案は `arena`。別の作業場所が必要なら `ovnfs` | 全件の結果か、選び抜いた一案かを指定する。隔離だけでも頼める |
| 既存の手順で扱えない複合作業は `figure-it-out`。長時間・自律・複数段階の作業は `show-me-your-work` | 実行前に計画を受け取る。短い作業にも判断記録を残す |
| 不具合を手元で安く再現できるなら `tdd`。性能の数値で判断する前は `benchmark-checklist` | 失敗するテストだけ、または測定の妥当性だけを求める |
| 設計への反論を検討するなら `interrogate`、厳しい構造監査は `nuclear-code-quality-review`、実装をレビューに出す準備では `no-comments` | 疑う箇所を決め、修正せず指摘だけ受け取る |
| 公開 X 投稿の参照は `twitter`。文書作成は `technical-writing`、返答の推敲や実装差分の整理は `unslop`、PRの説明やコミット整理は `make-pr-easy-to-review` | 投稿の出典、特定の読者向けの原稿、公開しないPR本文など成果物を絞る |
| 依頼された日本語の執筆・推敲は `yomiyasu`。普段の進捗や完了報告には使わない | 文種と読者を指定し、原文から条件や確度が変わった箇所だけを点検する |
| 先行研究の探索は `imozuru`、手元の根拠からの検証・統合は `imogui` | 収集だけで止めるか、新たに検索せず既存の資料だけを使うかを指定する |
| [以前の作業の引き継ぎ](../arasan01-mode/playbooks/session-pickup.md)で記録への参照がなければ `recall`。Autopilot の状況報告は `ketchup` | 作業を再開せず、過去の決定や今の判断待ちだけを聞く |

圧縮後は `skill:resume` が同じ会話の目的、直近の訂正、未完了の作業を確認します。利用者への報告ではありません。[PRの状況確認](../arasan01-mode/playbooks/babysit.md)は mode 内の手順で、外で使う同名のスキルとは別です。PRを作っただけでは監視を始めません。

## Choose an interface workflow

画面の設計・実装・レビューでは `skill:human-interface-design` が[目的別の手順](../human-interface-design/workflows.md#choose-the-outcome)を選びます。[依頼例](references/recipes.md#設計と計画)のように、操作、使う環境、変えてはいけない部分を伝えます。既存部分を保つ Preserve、作例から借りる Adapt、新しく設計する Original は同じ画面でも組み合わせられます。

候補で迷ったら、今使う案と、もう一度試す価値がある案を分けて比較できます。[推薦を伏せて見る](../human-interface-design/evaluation/task-review.md#compare-without-the-pitch)こともできます。批評だけなら次の試作の提案まで。実際に試す場合は変更してよい範囲を伝えます。

| ここだけ頼むときの言い方 | 選ばれる手順と結果 |
| --- | --- |
| 「字幕と再生位置が連動する作例を調べて」 | `skill:interface-design-workflow-study-reference` で動作とソースを照合し、応用できる条件を説明 |
| 「実際に予約せず座席選択を試せる作例を作って」 | `skill:interface-design-workflow-build-example` で操作できる教材を作成 |
| 「今の配色を DESIGN.md にまとめて」 | `skill:interface-design-workflow-visual-specification` で仕様と描画結果を照合 |
| 「空き時間より部屋名が目立っていない？」 | `skill:interface-design-workflow-review-appearance` で見た目を参照例と比較 |
| 「本番を変えず、触れる案を見せて」 | `skill:interface-design-workflow-review-preview` で確認済みのプレビューを共有。新しい方向を本番に反映するには承認と実装依頼が必要 |
| 「キーボードで予約を取り消して元の席に戻れる？」 | `skill:interface-design-workflow-evaluate` で実際の環境での操作、復帰、アクセシビリティと見た目を評価 |

## Engineering principles

[設計・検証の原則](../arasan01-mode/principles.md)は個別の作業ではありません。「保存中に切断して再送しても注文が増えないようにして」のように、守りたい条件を伝えます。表では名前の先頭の `principle-` を省いています。

| どんなときに何を判断するか | 原則 |
| --- | --- |
| 実装前にデータの持ち主と作業順を決める。新要件に無理があれば設計から見直す | `foundational-thinking`、`redesign-from-first-principles` |
| 使う人が目的を果たせるかで比べる。前例で決まらない案は試作する | `experience-first`、`exhaust-the-design-space` |
| 変更を小さく保ち、不要な処理を先に外し、値の出所を追いやすくする | `laziness-protocol`、`subtract-before-you-add`、`minimize-reader-load` |
| 分岐が増えたら状態を表現し直す。不正な組み合わせは型で防ぎ、外部入力は入口で検証する | `model-the-domain`、`type-system-discipline`（TypeScript では `typescript-best-practices` も参照）、`boundary-discipline` |
| 再試行で結果が重複しないようにする。同時書き込みはロックの前に保存先を分けられるか検討する | `make-operations-idempotent`、`separate-before-serializing-shared-state` |
| 移行時は確認できる単位に分け、仮の互換層を増やさず、呼び出し元を移して旧APIを撤去する | `sequence-verifiable-units`、`outcome-oriented-execution`、`migrate-callers-then-delete-legacy-apis` |
| 不具合は最初の誤りまでたどる。同じ前提の修正が二度失敗したら前提を試す | `fix-root-causes`、`attack-the-premise` |
| 検証を再現可能にし、利用者が観察できる動作をテストし、完了前に実物で確認する | `build-the-lever`、`test-behavior-not-implementation`、`prove-it-works` |
| 測定前や数値を信頼する前に、何が結果を左右するか調べる | `explain-the-number` |
| 大量の出力で根拠を見失わないようにする。返事待ちでも許可済みの可逆な作業は進める | `guard-the-context-window`、`never-block-on-the-human` |
| 同じ注意を繰り返すなら検査や型で防ぐ | `encode-lessons-in-structure` |
