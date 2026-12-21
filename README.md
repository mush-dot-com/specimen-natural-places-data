# specimen-natural-places-data

Explore 388,068 GeoNames natural feature records across 235 country and region codes. Stream a coordinate-free TSV in Node.js.

**[Try it in your browser](https://mush-dot-com.github.io/specimen-natural-places-data/)** · [All 7 tools / 用途別一覧](#biolabeler-tools) · [Download v0.2.0](https://github.com/mush-dot-com/specimen-natural-places-data/releases/tag/v0.2.0) · [Related project](https://github.com/mush-dot-com/specimen-field-label-kit)

Enter JP to see coverage by feature code. Download the package to work with individual names.<br>
「JP」で日本の地物種別ごとの件数を表示します。個別の地名は配布データに含まれます。

## Install from GitHub · Node.js 20+

[Open the runnable example / 実行用サンプル](examples/quickstart.mjs)

```sh
npm install https://github.com/mush-dot-com/specimen-natural-places-data/releases/download/v0.2.0/specimen-natural-places-data-0.2.0.tgz
```

Save as `example.mjs` and run `node example.mjs` after installing in an empty project.<br>
インストール後、次のコードを `example.mjs` に保存し、`node example.mjs` を実行します。

```js
import { readNaturalCounts } from "specimen-natural-places-data/node";
const counts = readNaturalCounts();
console.log(counts.new_place_rows, counts.feature_codes);
```

Expected output / 実行結果

```text
388068 29
```

### Development / 開発用

From a source checkout run `npm ci`, `npm run typecheck` and `npm test`. Keep sensitive collecting sites out of public issues.

[MIT for original code](LICENSE) · [Data sources and terms](DATA-SOURCES-AND-LICENSES.md) · [Notices](THIRD-PARTY-LICENSES.md)

**JA** — GeoNames 由来の自然地名追加索引（`addon` v2: 388,068 行 / 235 国・地域コード / 29 地物種別、座標・境界なし）とストリーミング読込・再生成スクリプトを提供するデータ専用 OSS パッケージ。  
**EN** — Standalone GeoNames natural place-name additive index (`world-names-addon-v2`, 388,068 rows, zero coordinates/boundaries) with filtered streaming reads and deterministic standalone/addon builder script.

## 重要な制限 / Important Limitations
- **座標・行政境界は一切含みません**。GPS 座標から最寄りの山を探す用途には使えません（文字検索専用）。
- 同梱の `388,068` 件は旧索引 `world-place-index.tsv.gz`（非同梱）の ID を除外した**追加版（`addon`）**です。
- 国×地物上限 `420` 件は別名数（`alternatenames`）の多さ順で選抜されており、現地での重要性・正確さの指標ではありません。

## 実測パフォーマンス / Measured Stats
- 環境: Windows / Node.js `v26.15.1`
- 圧縮サイズ: `5,964,484` bytes (`natural-places-addon.tsv.gz`, SHA-256: `7527dbd401bda0d94be20c3c2a4bc1d458f9eef8edb10cc514c3d8f943424f84`)
- 全件ストリーミング走査時間: `199 ms`（RSS `49.9 MB`）

## 再生成 CLI / Builder CLI (`data/build-natural-addon.py`, Python 3.10+)
※この検証環境には Python が未インストールのため、スクリプトの実行確認は**未検証**です。
```powershell
# 独立版（旧索引不要）
python data/build-natural-addon.py --mode standalone --input allCountries.zip --out ./out-standalone --limit 420

# 追加版（--base 必須）
python data/build-natural-addon.py --mode addon --base world-place-index.tsv.gz --input allCountries.zip --out ./out-addon --limit 420
```

## コマンド / Commands (PowerShell)
```powershell
npm ci
npm run typecheck
npm run build
npm test
npm pack --dry-run --json
```

## 変更履歴・ライセンス
- [CHANGELOG.md](./CHANGELOG.md) / [THIRD-PARTY-LICENSES.md](./THIRD-PARTY-LICENSES.md) / [DATA-SOURCES-AND-LICENSES.md](./DATA-SOURCES-AND-LICENSES.md)

## Data credits

Derived from [GeoNames](https://www.geonames.org/export/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). BioLabeler selected and restructured records, omitting coordinates. Retain attribution, license links and modification notices when reusing these data. No endorsement is implied.

## BioLabeler tools

Choose by task. Each demo works with sample data. Please keep real collecting sites out of public issues.

| Task / 用途 | Source / コード | Try / 体験 |
|---|---|---|
| Check browser GPS readings · GPS測位の品質判定 | [field-gps-quality](https://github.com/mush-dot-com/field-gps-quality) | [Demo](https://mush-dot-com.github.io/field-gps-quality/demo/) |
| Format a field label · 採集ラベルの作成 | [specimen-field-label-kit](https://github.com/mush-dot-com/specimen-field-label-kit) | [Demo](https://mush-dot-com.github.io/specimen-field-label-kit/) |
| Expand label abbreviations · 地名略語の展開 | [specimen-locality-expander](https://github.com/mush-dot-com/specimen-locality-expander) | [Demo](https://mush-dot-com.github.io/specimen-locality-expander/) |
| Look up regional rules · 国別ルールの確認 | [specimen-locale-rules-data](https://github.com/mush-dot-com/specimen-locale-rules-data) | [Demo](https://mush-dot-com.github.io/specimen-locale-rules-data/) |
| Trace a historical locality · 旧地名の照合 | [specimen-locality-kit](https://github.com/mush-dot-com/specimen-locality-kit) | [Demo](https://mush-dot-com.github.io/specimen-locality-kit/) |
| Inspect historical evidence · 旧地名の根拠資料 | [specimen-world-history-data](https://github.com/mush-dot-com/specimen-world-history-data) | [Demo](https://mush-dot-com.github.io/specimen-world-history-data/) |
| Check natural feature coverage · 山・川などの収録範囲 | **specimen-natural-places-data** | [Demo](https://mush-dot-com.github.io/specimen-natural-places-data/) |
