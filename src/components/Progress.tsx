import styles from './Progress.module.css'

type Props = {
  /** 問題ごとに一意なキー */
  ids: string[]
  /** いま何問目か（0 から） */
  index: number
}

/** 何問目かを四角の並びで見せる */
export function Progress({ ids, index }: Props) {
  return (
    <ol className={styles.progress} aria-label={`${ids.length}もん ちゅう ${index + 1}もんめ`}>
      {ids.map((id, i) => (
        <li
          key={id}
          className={[styles.dot, i < index ? styles.dotDone : '', i === index ? styles.dotCurrent : ''].join(' ')}
        />
      ))}
    </ol>
  )
}
