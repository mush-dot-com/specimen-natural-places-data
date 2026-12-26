# Changelog

## 0.2.1

- Include the linked quickstart example in the package and test README links.

## 0.2.0 (2026-12-21)
- Updated `data/build-natural-addon.py` to support `--mode standalone` (no base index required) and `--mode addon` (requires `--base`) while preserving legacy positional arguments, deterministic sorting, deterministic gzip (`mtime=0`, empty filename), and manifest emission.
- Added `data/manifest.json` with exact compressed sizes, SHA-256 hashes, selection rule, and tie-breaker.
- Added `readNaturalPlacesManifest()` and `streamNaturalPlaces()` for memory-bounded filtered reads.
- Documented measured streaming speed (`199 ms`, RSS `49.9 MB`), addon-vs-standalone distinction, and no-coordinates/no-boundaries limit.
- Added `files` allowlist, `engines`, bilingual README, and CI workflow.

## 0.1.0 (2026-12-21)
- Initial extraction from `specimen-field-label-kit`.
