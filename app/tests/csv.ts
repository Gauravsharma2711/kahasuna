/** Reads a CSV file with quoted cells. */
export function csv(text: string): Record<string, string>[] {
  const rows: string[][] = [[]];
  let cell = "";
  for (const m of text.matchAll(/"((?:[^"]|"")*)"|([^",\r\n]+)|(,)|(\r?\n)/g)) {
    if (m[1] !== undefined) cell += m[1].replace(/""/g, '"');
    else if (m[2] !== undefined) cell += m[2];
    else {
      rows.at(-1)!.push(cell);
      cell = "";
      if (m[4]) rows.push([]);
    }
  }
  const [head, ...rest] = rows.filter((r) => r.length > 1);
  return rest.map((r) => Object.fromEntries(head.map((name, i) => [name, r[i] ?? ""])));
}
