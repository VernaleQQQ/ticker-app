import { defaultTaxPolicy } from "@/src/lib/taxPolicy";
import { readStorageValue, STORAGE_KEYS } from "@/src/lib/storage";
import type { TaxPolicy } from "@/src/types/finance";

export async function getTaxPolicy(): Promise<TaxPolicy> {
  // TODO: Extend this to fetch latest tax policy JSON from /api/tax-policy.
  return readStorageValue(STORAGE_KEYS.taxPolicy, defaultTaxPolicy);
}
