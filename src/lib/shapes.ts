/** 描ける図形。shapes.json にはこの名前を書く（多角形は六角形まで） */
export const FIGURES = [
  'square',
  'circle',
  'triangle',
  'rectangle',
  'diamond',
  'trapezoid',
  'pentagon',
  'hexagon',
  'ellipse',
  'semicircle',
  'star',
  'heart',
] as const

export type FigureName = (typeof FIGURES)[number]

export function isFigureName(value: unknown): value is FigureName {
  return FIGURES.some((name) => name === value)
}

type Point = readonly [number, number]

/** 中心 (0.5, 0.5 + dy) の円周に等間隔で並ぶ点。radii をくりかえし使うと星になる */
function ring(count: number, startDeg: number, radii: readonly number[], dy = 0): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = ((startDeg + (360 / count) * i) * Math.PI) / 180
    const r = radii[i % radii.length]
    return [0.5 + r * Math.cos(angle), 0.5 + dy + r * Math.sin(angle)]
  })
}

// 五角形と星は上下の幅が違うので、見た目の中央にくるよう少し下げる
const FIVE_DY = 0.5 - (1 + Math.cos(Math.PI / 5)) / 4

/** 頂点で描く図形。1x1 の枠の中の座標 */
export const POLYGONS: Partial<Record<FigureName, readonly Point[]>> = {
  triangle: [[0.5, 0], [1, 1], [0, 1]],
  diamond: [[0.5, 0], [0.86, 0.5], [0.5, 1], [0.14, 0.5]],
  trapezoid: [[0.26, 0.2], [0.74, 0.2], [1, 0.8], [0, 0.8]],
  pentagon: ring(5, -90, [0.5], FIVE_DY),
  hexagon: ring(6, 0, [0.5]),
  star: ring(10, -90, [0.5, 0.21], FIVE_DY),
}
