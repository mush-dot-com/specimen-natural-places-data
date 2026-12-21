export const NATURAL_PLACES_DATA_VERSION = "world-names-addon-v2";

export type NaturalCounts = Readonly<{
  new_place_rows: number;
  distinct_upstream_code_values: number;
  feature_codes: number;
  max_per_bucket: number;
  upstream_pool_after_v1_exclusions: number;
}>;

export type NaturalPlaceRow = Readonly<{
  geonamesId: string;
  name: string;
  asciiSearchName: string;
  featureClass: string;
  featureCode: string;
  countryCode: string;
  admin1CodeUpstream: string;
  admin2CodeUpstream: string;
  admin3CodeUpstream: string;
  admin4CodeUpstream: string;
  upstreamModified: string;
}>;

export type NaturalPlacesManifest = Readonly<{
  schemaVersion: string;
  dataVersion: string;
  mode: "addon" | "standalone";
  editionNote: string;
  selectionRule: string;
  tieBreaker: string;
  maxPerBucket: number;
  coordinatesIncluded: false;
  boundariesIncluded: false;
  inputs: Readonly<Record<string, Readonly<{ bytes: number; sha256: string }>>>;
  outputs: Readonly<Record<string, Readonly<{ bytes: number; sha256: string; rows?: number }>>>;
  license: string;
  sourceUrl: string;
  requiredAttribution: string;
}>;
