import type { DataEntry, MatchedPair } from './matcher';

export function isZeroValuePair(pair: MatchedPair): boolean {
  return [pair.row1Record, pair.row2Record].every(record => !record || !record.contribution);
}

/** Zero entries are hidden in every view except the one that exists to show them. */
export function isHiddenAsZero(pair: MatchedPair, activeFilter: string, hideZero: boolean): boolean {
  return hideZero && activeFilter !== 'ZERO' && isZeroValuePair(pair);
}

export function pairEntryIds(pair: MatchedPair): string[] {
  return [pair.row1Record?.id, pair.row2Record?.id].filter((id): id is string => !!id);
}

export function isPairMarked(pair: MatchedPair, marked: ReadonlySet<string>): boolean {
  return pairEntryIds(pair).some(id => marked.has(id));
}

export function toggleMarks(markedIds: readonly string[], ids: readonly string[]): string[] {
  const marked = new Set(markedIds);
  const unmark = ids.some(id => marked.has(id));
  for (const id of ids) {
    if (unmark) marked.delete(id);
    else marked.add(id);
  }
  return [...marked];
}

export function pruneMarks(markedIds: readonly string[], ...lists: DataEntry[][]): string[] {
  const alive = new Set(lists.flatMap(list => list.map(entry => entry.id)));
  return markedIds.filter(id => alive.has(id));
}
