/** クイズの種類 */
export const MODES = ['nanikana', 'dotchi', 'dokokana'] as const

export type Mode = (typeof MODES)[number]

export const MODE_TITLES: Record<Mode, string> = {
  nanikana: 'なにかな?',
  dotchi: 'どっちだ?',
  dokokana: 'どこかな?',
}
