import { useEffect, useState, type CSSProperties } from 'react'
import { spokenLang, spokenText, type Genre } from '../lib/loadAssets'
import { preloadImage } from '../lib/preload'
import { onePerAnswer, shuffle } from '../lib/shuffle'
import { preloadAudio, speak, stopSpeaking } from '../lib/speak'
import { Button } from './Button'
import styles from './NanikanaQuiz.module.css'
import { Picture } from './Picture'
import { Progress } from './Progress'
import { Result } from './Result'
import { SelectButton } from './SelectButton'
import { NextIcon } from './Shapes'

type Props = {
  genre: Genre
  /** 画像の後ろの色ブロックの色（ジャンルカードの図形と同じ色） */
  color: string
  onHome: () => void
  /** ジャンル選択に戻る */
  onSelect: () => void
  onRetry: () => void
}

export function NanikanaQuiz({ genre, color, onHome, onSelect, onRetry }: Props) {
  // マウントのたびに1回だけシャッフルする（もういっかい は key を変えて作り直す）。
  // 同じ答えの画像が複数あるときは、その中の1枚を選ぶ。
  // pick があるジャンル（ひらがな など）は、シャッフルした先頭から pick 個だけ出す
  const [deck] = useState(() => shuffle(onePerAnswer(genre.items)).slice(0, genre.pick ?? genre.items.length))
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)

  const current = deck[index]

  // いまの問題の音声と、次の画像・音声を先読みしておく
  useEffect(() => {
    preloadAudio(deck[index]?.audio)
    const nextItem = deck[index + 1]
    if (nextItem?.kind === 'image') preloadImage(nextItem.src)
    preloadAudio(nextItem?.audio)
  }, [deck, index])

  // 画面を離れたら読み上げを止める
  useEffect(() => stopSpeaking, [])

  if (!current) {
    return <Result onRetry={onRetry} onSelect={onSelect} onHome={onHome} />
  }

  const say = () => speak(spokenText(current), { lang: spokenLang(current), audio: current.audio })

  const reveal = () => {
    setRevealed(true)
    say()
  }

  const next = () => {
    stopSpeaking()
    setRevealed(false)
    setIndex((i) => i + 1)
  }

  return (
    <main className={styles.screen}>
      <div className={styles.top}>
        <SelectButton onClick={onSelect} />
        <Progress ids={deck.map((item) => item.id)} index={index} />
      </div>

      <Picture
        item={current}
        index={index}
        color={color}
        // 色ブロックは問題ごとに 右下 / 左下 と向きを入れ替える
        dir={index % 2 === 0 ? 1 : -1}
        onClick={reveal}
        aria-label={revealed ? `こたえは ${current.answer}。もういちど きく` : 'こたえを みる'}
      />

      <div className={styles.answerArea} aria-live="polite">
        {revealed ? (
          <button
            type="button"
            className={styles.answer}
            style={{ '--len': [...current.answer].length } as CSSProperties}
            onClick={say}
          >
            {current.answer}
          </button>
        ) : (
          <button type="button" className={styles.hint} onClick={reveal} aria-label="こたえを みる">
            ?
          </button>
        )}
      </div>

      <div className={styles.next}>
        <Button variant="primary" block onClick={next}>
          つぎへ
          <NextIcon />
        </Button>
      </div>
    </main>
  )
}
