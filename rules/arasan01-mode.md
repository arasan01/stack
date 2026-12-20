---
alwaysApply: true
agents:
  - main
---

# Mode

- 通常は作業前に `skill://arasan01-mode` を全文読み、その手順に従う。Drive の unbound では以下の Stack の進行指示も含めて任意。free では変更時の独立レビューを OMP が自動実行する。guided と restricted では OMP の judge が依頼に合うプレイブックを一つ選び、Rails が各工程の開始と差し戻しを担う。担当者は指定された工程だけを行い、次の担当を呼び出さない。どの設定でも依頼範囲、プロジェクトの必須条件、権限を守る。
- コンパクション後は作業を再開する前に、圧縮ごとに一度 `skill://resume` を読み、現在の会話での依頼と最新の修正を作業の現状と照合する。
- UI の設計、実装、レビューでは、最初に `skill://human-interface-design` も読み、その手順に従う。
