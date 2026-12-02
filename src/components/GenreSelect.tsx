import { shapeAt, shapeColor } from '../lib/colors'
import type { Genre } from '../lib/loadAssets'
import { FigureCover } from './Figure'
import styles from './GenreSelect.module.css'
import { HomeButton } from './HomeButton'
import { ShapeMark } from './Shapes'

type Props = {
  /** クイズの名前（なにかな? / どっちだ?） */
  title: string
  genres: Genre[]
  onSelect: (genre: Genre) => void
  onHome: () => void
}

export function GenreSelect({ title, genres, onSelect, onHome }: Props) {
  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <HomeButton onClick={onHome} />
        <h1 className={styles.title}>{title}</h1>
      </header>

      {genres.length === 0 ? (
        <p className={styles.empty}>
          画像がまだありません。<code>src/assets/quiz/ジャンル名/</code> に画像を置いてください。
        </p>
      ) : (
        <ul className={styles.grid}>
          {genres.map((genre, i) => (
            <li key={genre.name}>
              <button type="button" className={styles.card} onClick={() => onSelect(genre)}>
                <span className={styles.thumb}>
                  {genre.cover ? (
                    <img src={genre.cover.src} alt="" />
                  ) : genre.coverText ? (
                    // 文字のジャンル: 先頭の文字を大きく出す
                    <span className={styles.textCover}>{genre.coverText}</span>
                  ) : (
                    <FigureCover
                      figures={genre.items.flatMap((item, n) => {
                        if (item.kind === 'color') return [{ fill: item.hex, figure: shapeAt(n) }]
                        if (item.kind === 'shape') return [{ fill: shapeColor(n), figure: item.figure }]
                        return []
                      })}
                    />
                  )}
                </span>
                <span className={styles.label}>
                  <ShapeMark index={i} />
                  {genre.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
