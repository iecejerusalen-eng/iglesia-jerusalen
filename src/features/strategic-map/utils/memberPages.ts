/** Continue until empty; advancing by received length also tolerates a smaller API row cap. */
export async function loadMapMemberPages<T>(
  load: (from: number, to: number) => Promise<T[]>,
): Promise<T[]> {
  const result: T[] = [];
  let from = 0;
  for (;;) {
    const page = await load(from, from + 199);
    if (!page.length) return result;
    result.push(...page);
    from += page.length;
  }
}
