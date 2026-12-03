import { useEffect, useState, type CSSProperties } from 'react'
import { makeDokokana } from '../lib/dokokana'
import { phraseAudio, spokenLang, spokenText, type Genre, type QuizItem } from '../lib/loadAssets'
import { preloadAudio, speak, speakSequence, stopSpeaking, type SpeechPart } from '../lib/speak'
import { Button } from './Button'
import styles from './DokokanaQuiz.module.css'
import { Progress } from './Progress'
import { Result } from './Result'
import { SelectButton } from './SelectButton'
import { NextIcon } from './Shapes'

type Props = {
  genre: Genre
  /** 盤の後ろの色ブロックの色（ジャンルカードの図形と同じ色） */
  color: string
  onHome: () => void
  /** ジャンル選択に戻る */
  onSelect: () => void
  onRetry: () => void
}

/** asking: 問題を出したところ / wrong: まちがえた（正解を押すまで続く） / solved: 正解した */
type Phase = 'asking' | 'wrong' | 'solved'

const MESSAGES: Record<Phase, string> = { asking: 'は どこかな?', wrong: 'ざんねん', solved: 'せいかい!' }

const sayPhrase = (text: string) => speak(text, { audio: phraseAudio(text) })

const namePart = (item: QuizItem): SpeechPart => ({
  text: spokenText(item),
  lang: spokenLang(item),
  audio: item.audio,
})

const ask = (item: QuizItem) =>
  // 音声ファイルがないときに「は」を「わ」と読むよう、読み上げ用の文はひらがなの「わ」で渡す
  speakSequence([namePart(item), { text: 'わ、どこかな', audio: phraseAudio('はどこかな') }])

const lengthOf = (text: string) => ({ '--len': [...text].length }) as CSSProperties

export function DokokanaQuiz({ genre, color, onHome, onSelect, onRetry }: Props) {
  // マウントのたびに1回だけ問題を作る（もういっかい は key を変えて作り直す）
  const [deck] = useState(() => makeDokokana(genre.items))
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('asking')
  /** この問題でまちがえて押したマス */
  const [missed, setMissed] = useState<ReadonlySet<number>>(new Set())

  const current = deck[index]

  // 問題が変わったら読み上げる。次の問題へ進んだり画面を離れたりしたら止める
  useEffect(() => {
    const target = deck[index]?.target
    if (!target) return
    ask(target)
    return stopSpeaking
  }, [deck, index])

  // 次の問題の音声と、正解・まちがいの音声を先読みしておく
  useEffect(() => {
    preloadAudio(phraseAudio('せいかい'))
    preloadAudio(phraseAudio('ざんねん'))
    preloadAudio(deck[index + 1]?.target.audio)
  }, [deck, index])

  if (!current) {
    return <Result onRetry={onRetry} onSelect={onSelect} onHome={onHome} />
  }

  const { target, cells } = current
  const solved = phase === 'solved'

  const choose = (cell: number, item: QuizItem) => {
    if (solved) {
      // 正解したあとは、押した文字を読む
      speakSequence([namePart(item)])
    } else if (item === target) {
      setPhase('solved')
      sayPhrase('せいかい')
    } else {
      setPhase('wrong')
      setMissed((prev) => new Set(prev).add(cell))
      sayPhrase('ざんねん')
    }
  }

  const next = () => {
    setPhase('asking')
    setMissed(new Set())
    setIndex((i) => i + 1)
  }

  return (
    <main className={styles.screen}>
      <div className={styles.top}>
        <SelectButton onClick={onSelect} />
        <Progress ids={deck.map((question) => question.target.id)} index={index} />
      </div>

      <div className={styles.prompt}>
        <button type="button" className={styles.question} onClick={() => ask(target)} aria-label="もんだいを きく">
          <span className={styles.name} style={lengthOf(target.answer)}>
            {target.answer}
          </span>
        </button>
        <p className={[styles.message, styles[phase]].join(' ')} aria-live="polite">
          {MESSAGES[phase]}
        </p>
      </div>

      <div className={styles.board} style={{ '--block': color } as CSSProperties}>
        {cells.map((piece, i) => {
          if (!piece) return <span key={`${index}-${i}`} className={styles.cell} aria-hidden="true" />
          const isTarget = piece.item === target
          return (
            <span key={`${index}-${i}`} className={styles.cell}>
              <button
                type="button"
                className={[
                  styles.piece,
                  styles[`c${piece.color}`],
                  missed.has(i) ? styles.missed : '',
                  solved && !isTarget ? styles.faded : '',
                ].join(' ')}
                style={
                  {
                    ...lengthOf(piece.item.answer),
                    '--dx': piece.dx,
                    '--dy': piece.dy,
                    '--tilt': `${piece.tilt}deg`,
                  } as CSSProperties
                }
                // まちがえた文字は、もう押せない
                disabled={missed.has(i)}
                onClick={() => choose(i, piece.item)}
                aria-label={solved ? piece.item.answer : `${i + 1}ばんめの もじ`}
              >
                {piece.item.answer}
                {solved && isTarget && (
                  <svg className={styles.maru} viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="var(--bh-paper)" strokeWidth="12" />
                    <circle cx="50" cy="50" r="42" fill="none" stroke="var(--bh-red)" strokeWidth="8" />
                  </svg>
                )}
              </button>
            </span>
          )
        })}
      </div>

      {/* 正解するまでは場所だけとっておく（盤の大きさが変わらないように） */}
      <div className={[styles.next, solved ? '' : styles.nextHidden].join(' ')}>
        <Button variant="primary" block onClick={next}>
          つぎへ
          <NextIcon />
        </Button>
      </div>
    </main>
  )
}
