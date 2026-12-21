# 昆虫標本ラベルの地名・略記OSS | 追加パック v2

前回の地名索引と略記候補に追記する独立したZIP。TSVはUTF-8、.gzはgzip。**旧地名の同定、現在の測位や行政境界は別タスク**。

**実測**：自然地名 388,068件を追加。前回と合わせて地名索引 **841,690件**。今回の追加は 235の国・地域コード、29地物種別。各国・種別枠は最大 420件。略記・保護ルール148行。

## 追加内容

- `natural-places-addon.tsv.gz`：前回の453,622件から地物IDが重複しない、GeoNames由来の自然地名。山・峰・峠・谷・河川・沢・滝・森林・島・湾・湖など。行政区画が同じ、または地名が同じでも別地物IDを自動統合しない。検索用索引であり、採集座標・山頂座標は含まない。コードや名前はそのまま、現況や境界を保証しない。
- `natural-places-coverage.tsv`：国・地域コード×地物種別ごとに、前回未収録だった候補プール、今回収録、今回未収録を表示。実用的なサイズに抑えるため各枠に上限を設け、別名が多い地物を先に収録。別名が多いことは現地での重要性・正確さの指標ではない。
- `locale-rules-addon.tsv`：9か国・地域の表記例、行政コード候補、短縮を避ける例。全行に出典・用途・適用条件がある。デフォルトの自動変換ルールにはしない。郵便コードはその国の行政区画フィールドで明示選択したときだけ、地図の略記は固有名詞全体ではなく型が確認された語だけ。
- `natural-counts.json`：今回同梱した自然地名の実測集計。`build-natural-addon.py`：前回ZIPの `world-place-index.tsv.gz` と [GeoNamesの全件ZIP](https://download.geonames.org/export/dump/allCountries.zip) を用意し、`python build-natural-addon.py <前回索引.tsv.gz> <allCountries.zip> <既存出力先> [国×種別ごとの上限]`。Python標準ライブラリのみ。毎回同じ上流版を使うなら順位・行順は再現できる。

## 短くする前の具体的な判断

- **マレーシア**：[JUPEM](https://www.jupem.gov.my/storage/upload/pdf/Guidelines-for-Determination-of-Geographical-Names-Malaysia-Third-Edition-%281%29-1759887709.pdf#page=57) の地図表記、Bukit→Bkt. と Batu→Bt. は別。Parit→Pt. は英語Pointではない。インドネシアにルールを流用しない。
- **ベトナム**：[合冊版地図規定](https://cdn.haiphong.gov.vn/gov-hpg/6781/tintuc/2026/2/95-vbhn-bnnmt639065056436094256.pdf#page=51) の Núi→N.・Suối→S. などは、行政略記・方角と別の型。旧規格の H. (Huyện) は古いラベルでは保持し、現在の地図表記と混同しない。
- **カナダ**：[政府の省・準州表](https://our-languages.canada.ca/en/writing-tips-plus/abbreviations-canadian-provinces-and-territories) の British Columbia→B.C. / BC は、伝統的略記と郵便用の別候補。[同政府ガイド](https://our-languages.canada.ca/en/writing-tips-plus/abbreviations-geographical-names) に沿って Mount Robson の固有名をそのまま保持する設定を優先。
- **米国と南アフリカ**：米国州コードの CA は California、省略された国コードでは Canada。文脈を削らない。南アの Gauteng は統計資料ごとにGPやGTが現れるため、固定の世界共通略記としない。
- **タイ・台湾・メキシコ・アルジェリア**：行政種別、道路種別、地形種別は別。台湾の St. は道路文脈の Street。メキシコの C. は確認した起伏地形。アルジェリア固有名の Oued/Djebel を削らない。

### 出典・加工

自然地名は [GeoNames](https://www.geonames.org/export/) の [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 下のデータ。前回IDで除外、国・地物種別ごとの絞り込み、座標除去を実施。帰属と加工記録を残す。略記表は公式資料に見られる形の候補と適用条件を行ごとに整理したもの。各資料全文や表画像の再配布許可を示すものではない。
