import type { QuizItem, TextItem } from './loadAssets'
import { shuffle } from './shuffle'

/** 1回に出す数の上限 */
const MAX_QUESTIONS = 10

/** 盤のマスの数（たて向きは 3×4、よこ向きは 4×3 に並べる） */
export const BOARD_CELLS = 12

/** 文字を置くマスの数（残りは空けて、散らばって見えるようにする） */
const FILLED_CELLS = 9

/** マスの中でずらす幅（マスの大きさに対する割合。±この値） */
const MAX_SHIFT = 0.18

/** 傾ける角度の上限（±度） */
const MAX_TILT = 20

/** 文字の色の数（Dokokana.module.css の .c0〜.c3） */
export const PIECE_COLORS = 4

export type Piece = {
  item: TextItem
  /** マスの中でのずれ（-MAX_SHIFT〜MAX_SHIFT、マスの大きさに対する割合） */
  dx: number
  dy: number
  /** 傾き（度） */
  tilt: number
  /** 色の番号（0〜PIECE_COLORS-1） */
  color: number
}

export type DokokanaQuestion = {
  target: TextItem
  /** BOARD_CELLS 個のマス。null は空きマス。target はちょうど1つだけ入っている */
  cells: (Piece | null)[]
}

// 同じ音の文字は聞き分けられないので、同じ盤に入れない（どっちだ と同じ）
const SAME_SOUND: Record<string, string> = { を: 'お', ぢ: 'じ', づ: 'ず' }

const soundKey = (item: TextItem) => SAME_SOUND[item.answer] ?? item.answer

const textItems = (items: readonly QuizItem[]) => items.filter((item): item is TextItem => item.kind === 'text')

/** 「どこかな」で遊べるか（文字の問題で、ちがう音の文字が2つ以上あるか） */
export function canPlayDokokana(items: readonly QuizItem[]): boolean {
  return new Set(textItems(items).map(soundKey)).size >= 2
}

/**
 * 「どこかな」の問題を作る。盤の BOARD_CELLS マスのうち FILLED_CELLS マスに文字を置き、
 * 1つだけを正解の文字にする。ほかは同じジャンルの ちがう音の文字（足りなければ重ねて使う）。
 * 文字はマスの中で少しずらし、傾け、色を変えて、ばらばらに置いたように見せる。
 */
export function makeDokokana(items: readonly QuizItem[], random: () => number = Math.random): DokokanaQuestion[] {
  const texts = textItems(items)
  const between = (max: number) => (random() * 2 - 1) * max
  const piece = (item: TextItem): Piece => ({
    item,
    dx: between(MAX_SHIFT),
    dy: between(MAX_SHIFT),
    tilt: between(MAX_TILT),
    color: Math.floor(random() * PIECE_COLORS),
  })

  return shuffle(texts, random)
    .slice(0, MAX_QUESTIONS)
    .flatMap((target): DokokanaQuestion[] => {
      const others = texts.filter((item) => soundKey(item) !== soundKey(target))
      if (others.length === 0) return []
      // ちがう文字をなるべく重ならないように選ぶ。足りなければもう一巡する
      const decoys: TextItem[] = []
      while (decoys.length < FILLED_CELLS - 1) decoys.push(...shuffle(others, random))
      const pieces = shuffle([target, ...decoys.slice(0, FILLED_CELLS - 1)], random).map(piece)

      const filled = new Set(shuffle([...Array(BOARD_CELLS).keys()], random).slice(0, FILLED_CELLS))
      let next = 0
      const cells = [...Array(BOARD_CELLS).keys()].map((i) => (filled.has(i) ? pieces[next++] : null))
      return [{ target, cells }]
    })
}
