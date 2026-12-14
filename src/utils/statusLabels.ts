import type { DiffStatus } from './matcher.ts';

export interface DatasetNames {
  a: string;
  b: string;
}

export const statusLabel = (status: DiffStatus, names: DatasetNames) =>
  ({
    IDENTICAL: 'Same',
    VALUES_CHANGED: 'Changed',
    DATASET_A_ONLY: `Only in ${names.a}`,
    DATASET_B_ONLY: `Only in ${names.b}`,
  })[status];
