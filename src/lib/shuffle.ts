/**
 * Fisher-Yates シャッフル。元の配列は変更せず、新しい配列を返す純粋関数。
 * random は テスト用に差し替えられるようにしている（0 以上 1 未満を返す関数）。
 */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = items.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const tmp = result[i]
    result[i] = result[j]
    result[j] = tmp
  }
  return result
}

/**
 * 同じ答えの項目（こまち.webp と こまち_2.webp など）から、ランダムに1つだけ残す。
 * 並びは答えが最初に現れた順のままなので、出題順は呼び出し側でシャッフルする
 * （先に選んでからシャッフルすると、画像が多い答えほど出やすくなることがない）。
 */
export function onePerAnswer<T extends { answer: string }>(items: readonly T[], random: () => number = Math.random): T[] {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const group = groups.get(item.answer)
    if (group) group.push(item)
    else groups.set(item.answer, [item])
  }
  return [...groups.values()].map((group) => group[Math.floor(random() * group.length)])
}
