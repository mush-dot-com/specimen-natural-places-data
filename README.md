# specimen-natural-places-data

Explore 388,068 GeoNames natural feature records across 235 country and region codes. Stream a coordinate-free TSV in Node.js.

[Interactive demo](https://mush-dot-com.github.io/specimen-natural-places-data/) · [Download v0.2.0](https://github.com/mush-dot-com/specimen-natural-places-data/releases/tag/v0.2.0) · [Related project](https://github.com/mush-dot-com/specimen-field-label-kit)

## Install from GitHub · Node.js 20+

```sh
npm install https://github.com/mush-dot-com/specimen-natural-places-data/releases/download/v0.2.0/specimen-natural-places-data-0.2.0.tgz
```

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
