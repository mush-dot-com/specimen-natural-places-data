"""Deterministic builder for GeoNames natural place index. Python 3.10+ stdlib only.

Supports both:
  1. Legacy positional: python build-natural-addon.py <base_index.tsv.gz> <allCountries.zip> <out_dir> [limit]
  2. Flag CLI:
     - standalone: python build-natural-addon.py --mode standalone --input allCountries.zip --out DIR [--limit 420] [--force]
     - addon:      python build-natural-addon.py --mode addon --base world-place-index.tsv.gz --input allCountries.zip --out DIR [--limit 420] [--force]
"""
from __future__ import annotations

import argparse
import collections
import csv
import gzip
import hashlib
import heapq
import io
import json
import sys
import zipfile
from pathlib import Path

FEATURE_CODES = sorted(
    "MT MTS PK VLC HLL HLLS RDGE PASS GAP VAL VALG IS ISL ISLS ARCH ATOL "
    "LK LKS STM STMS RIV RVN WTRF BAY COVE CAPE PT PEN FRST GRSL SWMP PRK RESN RESV DELT".split()
)
FEATURE_BYTES = {c.encode("ascii") for c in FEATURE_CODES}
OUT_HEADER = (
    "geonames_id name ascii_search_name feature_class feature_code country_code "
    "admin1_code_upstream admin2_code_upstream admin3_code_upstream admin4_code_upstream upstream_modified"
).split()
COV_HEADER = "country_code feature_code upstream_new_pool excluded_from_base added remaining_not_included".split()


def sha256_file(path: Path) -> dict[str, object]:
    h = hashlib.sha256()
    size = 0
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
            size += len(chunk)
    return {"bytes": size, "sha256": h.hexdigest()}


def parse_args(argv: list[str]) -> argparse.Namespace:
    if len(argv) >= 3 and not argv[0].startswith("-"):
        return argparse.Namespace(
            mode="addon",
            base=Path(argv[0]),
            input=Path(argv[1]),
            out=Path(argv[2]),
            limit=int(argv[3]) if len(argv) > 3 else 420,
            force=False,
        )
    p = argparse.ArgumentParser(description="Build deterministic GeoNames natural place index")
    p.add_argument("--mode", choices=["standalone", "addon"], required=True)
    p.add_argument("--input", type=Path, required=True, help="Path to GeoNames allCountries.zip")
    p.add_argument("--base", type=Path, default=None, help="Required for addon mode: previous index .tsv.gz")
    p.add_argument("--out", type=Path, required=True, help="Output directory")
    p.add_argument("--limit", type=int, default=420, help="Max rows per (country_code, feature_code) bucket")
    p.add_argument("--force", action="store_true", help="Allow overwriting an existing output file")
    return p.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(sys.argv[1:] if argv is None else argv)
    if args.limit < 1:
        print("Error: --limit must be >= 1", file=sys.stderr)
        return 2
    if args.mode == "addon":
        if args.base is None:
            print("Error: --mode addon requires --base <world-place-index.tsv.gz> (not bundled in this repo). Use --mode standalone to build from scratch.", file=sys.stderr)
            return 2
        if not args.base.exists():
            print(f"Error: --base file not found: {args.base}", file=sys.stderr)
            return 2
    if not args.input.exists():
        print(f"Error: --input file not found: {args.input}", file=sys.stderr)
        return 2

    out: Path = args.out
    out_gz = out / "natural-places-addon.tsv.gz" if args.mode == "addon" else out / "natural-places-standalone.tsv.gz"
    out_cov = out / "natural-places-coverage.tsv"
    if (out_gz.exists() or out_cov.exists()) and not args.force:
        print(f"Error: output already exists in {out}. Pass a new --out directory or --force.", file=sys.stderr)
        return 2
    out.mkdir(parents=True, exist_ok=True)

    old_ids: set[bytes] = set()
    if args.mode == "addon" and args.base is not None:
        with gzip.open(args.base, "rt", encoding="utf-8", newline="") as f:
            for r in csv.DictReader(f, delimiter="\t"):
                old_ids.add(r["geonames_id"].encode("utf-8"))

    buckets: dict[tuple[bytes, bytes], list[tuple[tuple[int, int, int], list[bytes]]]] = collections.defaultdict(list)
    examined: collections.Counter[tuple[bytes, bytes]] = collections.Counter()
    excluded: collections.Counter[tuple[bytes, bytes]] = collections.Counter()
    invalid_rows = 0

    with zipfile.ZipFile(args.input) as z, z.open("allCountries.txt") as f:
        for line in f:
            p = line.rstrip(b"\r\n").split(b"\t", 9)
            if len(p) != 10:
                invalid_rows += 1
                continue
            if p[7] not in FEATURE_BYTES or not p[1] or not p[0].isdigit():
                continue
            key = (p[8], p[7])
            if p[0] in old_ids:
                excluded[key] += 1
                continue
            examined[key] += 1
            # Deterministic selection: (alias count, alias string length, smallest numeric geonames_id)
            score = (p[3].count(b","), len(p[3]), -int(p[0]))
            h = buckets[key]
            if len(h) >= args.limit and score <= h[0][0]:
                continue
            q = p[9].split(b"\t")
            if len(q) < 10:
                invalid_rows += 1
                continue
            row = [p[0], p[1], p[2], p[6], p[7], p[8], q[1], q[2], q[3], q[4], q[9]]
            if len(h) < args.limit:
                heapq.heappush(h, (score, row))
            else:
                heapq.heapreplace(h, (score, row))

    n = 0
    chosen: set[bytes] = set()
    # Deterministic gzip output (mtime=0, empty filename header)
    with out_gz.open("wb") as raw_gz, gzip.GzipFile(filename="", mode="wb", fileobj=raw_gz, mtime=0) as gz:
        with io.TextIOWrapper(gz, encoding="utf-8", newline="") as f, out_cov.open("w", encoding="utf-8", newline="") as c:
            w = csv.writer(f, delimiter="\t", lineterminator="\n")
            w.writerow(OUT_HEADER)
            cw = csv.writer(c, delimiter="\t", lineterminator="\n")
            cw.writerow(COV_HEADER)
            for k in sorted(buckets.keys()):
                h = buckets[k]
                for _, row in sorted(h, key=lambda item: item[0], reverse=True):
                    assert row[0] not in chosen and row[0] not in old_ids
                    chosen.add(row[0])
                    w.writerow([s.decode("utf-8") for s in row])
                    n += 1
                cw.writerow([k[0].decode("utf-8"), k[1].decode("utf-8"), examined[k], excluded[k], len(h), examined[k] - len(h)])

    summary = {
        "mode": args.mode,
        "new_place_rows": n,
        "distinct_upstream_code_values": len({k[0] for k in buckets if k[0]}),
        "feature_codes": len({k[1] for k in buckets}),
        "max_per_bucket": args.limit,
        "upstream_pool_after_exclusions": sum(examined.values()),
        "excluded_from_base": sum(excluded.values()),
        "invalid_rows_skipped": invalid_rows,
    }
    (out / "natural-counts.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")

    manifest = {
        "schemaVersion": "0.2.0",
        "mode": args.mode,
        "featureCodes": FEATURE_CODES,
        "maxPerBucket": args.limit,
        "selectionRule": "(alias_comma_count DESC, alias_bytes_length DESC, geonames_id ASC)",
        "tieBreaker": "smallest numeric geonames_id",
        "gzipDeterministic": True,
        "inputs": {
            "allCountries.zip": sha256_file(args.input),
            **({"base": sha256_file(args.base)} if args.mode == "addon" and args.base is not None else {}),
        },
        "outputs": {
            out_gz.name: sha256_file(out_gz),
            out_cov.name: sha256_file(out_cov),
        },
        "counts": summary,
    }
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
