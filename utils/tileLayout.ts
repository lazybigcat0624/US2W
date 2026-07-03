/** Tile bank: one row up to 7 tiles, otherwise two balanced rows. */
export function balancedTwoRowLengths(count: number): number[] {
  if (count <= 0) return [];
  if (count <= 7) return [count];
  const first = Math.ceil(count / 2);
  return [first, count - first];
}

/** Split a count into row lengths that stay as even as possible (avoid 7+2 style banks). */
export function balancedRowLengths(count: number): number[] {
  if (count <= 0) return [];
  if (count <= 4) return [count];

  let bestCols = count;
  let bestScore = count;

  for (let cols = 2; cols <= Math.min(count, 6); cols++) {
    const rows = Math.ceil(count / cols);
    const remainder = count % cols;
    const minRow = remainder === 0 ? cols : remainder;
    const score = cols - minRow;
    if (score < bestScore || (score === bestScore && rows < Math.ceil(count / bestCols))) {
      bestScore = score;
      bestCols = cols;
    }
  }

  const rows = Math.ceil(count / bestCols);
  const lengths: number[] = [];
  let left = count;
  for (let i = 0; i < rows; i++) {
    const n = Math.min(bestCols, left);
    lengths.push(n);
    left -= n;
  }
  return lengths;
}

export function chunkIntoBalancedRows<T>(items: T[]): T[][] {
  const lengths = balancedRowLengths(items.length);
  const rows: T[][] = [];
  let offset = 0;
  for (const len of lengths) {
    rows.push(items.slice(offset, offset + len));
    offset += len;
  }
  return rows;
}
