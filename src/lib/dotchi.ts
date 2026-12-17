import type { QuizItem } from './loadAssets'
import { onePerAnswer, shuffle } from './shuffle'

/** 1回に出す数の上限 */
const MAX_QUESTIONS = 10

/** 同じ側に正解が続いてよい回数 */
const MAX_SAME_SIDE = 2

export type DotchiQuestion = {
  target: QuizItem
  /** 並べて出す2つ。片方が target */
  choices: [QuizItem, QuizItem]
}

// 文字の問題は音だけで出すので、同じ音の文字が並ぶと聞き分けられない
const SAME_SOUND: Record<string, string> = { を: 'お', ぢ: 'じ', づ: 'ず' }

/** 2択に並べてよいかを比べるキー。同じキーのものは並べない（文字は音、それ以外は答えで比べる） */
function choiceKey(item: QuizItem): string {
  return item.kind === 'text' ? (SAME_SOUND[item.answer] ?? item.answer) : item.answer
}

/** 2択を作れるか（並べられる答えが2つ以上あるか） */
export function canPlayDotchi(items: readonly QuizItem[]): boolean {
  return new Set(items.map(choiceKey)).size >= 2
}

/** 「どっちだ」の問題を作る。まちがいの選択肢は同じジャンルから、正解の位置はランダムに選ぶ */
export function makeDotchi(items: readonly QuizItem[], random: () => number = Math.random): DotchiQuestion[] {
  const sides: number[] = []
  // 同じ答えは1回の中で一度しか出さない
  const unique = onePerAnswer(items, random)
  return shuffle(unique, random)
    .slice(0, MAX_QUESTIONS)
    .flatMap((target): DotchiQuestion[] => {
      const others = unique.filter((item) => choiceKey(item) !== choiceKey(target))
      if (others.length === 0) return []
      const other = others[Math.floor(random() * others.length)]

      const recent = sides.slice(-MAX_SAME_SIDE)
      const stuck = recent.length === MAX_SAME_SIDE && recent.every((side) => side === recent[0])
      const side = stuck ? 1 - recent[0] : Math.floor(random() * 2)
      sides.push(side)
      return [{ target, choices: side === 0 ? [target, other] : [other, target] }]
    })
}
