import type { FigureName } from '../lib/shapes'
import { POLYGONS } from '../lib/shapes'

type FigureProps = {
  /** 塗る色 */
  fill: string
  figure: FigureName
  /** 枠線の色。背景に合わせて渡す */
  stroke?: string
  className?: string
}

/** 色・かたちの問題で出す図形。100x100 の中に描き、表示サイズは CSS で決める */
export function Figure({ fill, figure, stroke = 'var(--border)', className }: FigureProps) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <FigurePath fill={fill} figure={figure} stroke={stroke} x={0} y={0} size={100} />
    </svg>
  )
}

type CoverProps = {
  figures: { fill: string; figure: FigureName }[]
  className?: string
}

/** 画像のない（色・かたちだけの）ジャンルのカード。先頭の4つを 2x2 に並べる */
export function FigureCover({ figures, className }: CoverProps) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      {figures.slice(0, 4).map(({ fill, figure }, i) => (
        <FigurePath
          key={i}
          fill={fill}
          figure={figure}
          // カードの背景はダークモードでも白なので、枠線は常に黒
          stroke="var(--bh-ink)"
          x={(i % 2) * 50 + 4}
          y={Math.floor(i / 2) * 50 + 4}
          size={42}
        />
      ))}
    </svg>
  )
}

type PathProps = { fill: string; figure: FigureName; stroke: string; x: number; y: number; size: number }

function FigurePath({ fill, figure, stroke, x, y, size }: PathProps) {
  // 枠線が切れないよう、少し内側に描く
  const inset = size * 0.04
  const s = size - inset * 2
  const left = x + inset
  const top = y + inset
  const common = { fill, stroke, strokeWidth: 4, vectorEffect: 'non-scaling-stroke' as const }

  const points = POLYGONS[figure]
  if (points) {
    return <polygon points={points.map(([px, py]) => `${left + px * s},${top + py * s}`).join(' ')} {...common} />
  }

  /** 1x1 の枠の中の座標を並べて、パスの文字列にする */
  const at = (...coords: number[]) => coords.map((c, i) => (i % 2 === 0 ? left : top) + c * s).join(' ')
  switch (figure) {
    case 'circle':
      return <circle cx={left + s / 2} cy={top + s / 2} r={s / 2} {...common} />
    case 'ellipse':
      return <ellipse cx={left + s / 2} cy={top + s / 2} rx={s / 2} ry={s * 0.3} {...common} />
    case 'rectangle':
      return <rect x={left} y={top + s * 0.23} width={s} height={s * 0.54} {...common} />
    case 'semicircle':
      return <path d={`M ${at(0, 0.75)} A ${s / 2} ${s / 2} 0 0 1 ${at(1, 0.75)} Z`} {...common} />
    case 'heart':
      return (
        <path
          d={`M ${at(0.5, 0.96)} C ${at(0.12, 0.66, 0, 0.48, 0, 0.32)} C ${at(0, 0.14, 0.13, 0.06, 0.26, 0.06)} C ${at(0.37, 0.06, 0.46, 0.13, 0.5, 0.24)} C ${at(0.54, 0.13, 0.63, 0.06, 0.74, 0.06)} C ${at(0.87, 0.06, 1, 0.14, 1, 0.32)} C ${at(1, 0.48, 0.88, 0.66, 0.5, 0.96)} Z`}
          {...common}
        />
      )
    default:
      return <rect x={left} y={top} width={s} height={s} {...common} />
  }
}
