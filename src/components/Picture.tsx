import type { ButtonHTMLAttributes, CSSProperties } from 'react'
import type { Shape } from '../lib/colors'
import type { QuizItem } from '../lib/loadAssets'
import { ColorShape } from './ColorShape'
import styles from './Picture.module.css'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'dir'> & {
  item: QuizItem
  /** 色の問題で出す図形 */
  shape: Shape
  /** 画像の後ろの色ブロックの色 */
  color: string
  /** 色ブロックの向き（1 = 右下 / -1 = 左下） */
  dir: 1 | -1
}

/** 問題の絵（画像・色の図形・文字）を出すボタン。children は絵の上に重ねる */
export function Picture({ item, shape, color, dir, className, children, ...rest }: Props) {
  return (
    <button
      type="button"
      className={[
        styles.picture,
        item.kind === 'color' ? styles.pictureColor : '',
        item.kind === 'text' ? styles.pictureText : '',
        className ?? '',
      ].join(' ')}
      style={{ '--block': color, '--dir': dir } as CSSProperties}
      {...rest}
    >
      {item.kind === 'image' && <img key={item.id} src={item.src} alt="" draggable={false} />}
      {item.kind === 'color' && (
        // 色の問題: 画像の代わりに、その色で塗った図形を出す（形は問題ごとに 四角→円→三角）
        <ColorShape key={item.id} hex={item.hex} shape={shape} stroke="var(--bh-ink)" className={styles.swatch} />
      )}
      {item.kind === 'text' && (
        // 文字の問題: 文字をそのまま大きく出す
        <span key={item.id} className={styles.moji} style={{ '--len': [...item.answer].length } as CSSProperties}>
          {item.answer}
        </span>
      )}
      {children}
    </button>
  )
}
