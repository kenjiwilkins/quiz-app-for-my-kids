import { useEffect, useState, type CSSProperties } from 'react'
import { shapeAt } from '../lib/colors'
import { makeDotchi } from '../lib/dotchi'
import { phraseAudio, spokenLang, spokenText, type Genre, type QuizItem } from '../lib/loadAssets'
import { preloadImage } from '../lib/preload'
import { preloadAudio, speak, speakSequence, stopSpeaking, type SpeechPart } from '../lib/speak'
import { Button } from './Button'
import styles from './DotchiQuiz.module.css'
import { Picture } from './Picture'
import { Progress } from './Progress'
import { Result } from './Result'
import { SelectButton } from './SelectButton'
import { NextIcon, SpeakerIcon } from './Shapes'

type Props = {
  genre: Genre
  /** 画像の後ろの色ブロックの色（ジャンルカードの図形と同じ色） */
  color: string
  onHome: () => void
  /** ジャンル選択に戻る */
  onSelect: () => void
  onRetry: () => void
}

/** asking: 問題を出したところ / wrong: まちがえた（正解を押すまで続く） / solved: 正解した */
type Phase = 'asking' | 'wrong' | 'solved'

const MESSAGES: Record<Phase, string> = { asking: 'は どっちだ?', wrong: 'ざんねん', solved: 'せいかい!' }

const sayPhrase = (text: string) => speak(text, { audio: phraseAudio(text) })

const namePart = (item: QuizItem): SpeechPart => ({
  text: spokenText(item),
  lang: spokenLang(item),
  audio: item.audio,
})

const ask = (item: QuizItem) =>
  // 音声ファイルがないときに「は」を「わ」と読むよう、読み上げ用の文はひらがなの「わ」で渡す
  speakSequence([namePart(item), { text: 'わ、どっちだ', audio: phraseAudio('はどっちだ') }])

export function DotchiQuiz({ genre, color, onHome, onSelect, onRetry }: Props) {
  // マウントのたびに1回だけ問題を作る（もういっかい は key を変えて作り直す）
  const [deck] = useState(() => makeDotchi(genre.items))
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('asking')

  const current = deck[index]

  // 問題が変わったら読み上げる。次の問題へ進んだり画面を離れたりしたら止める
  useEffect(() => {
    const target = deck[index]?.target
    if (!target) return
    ask(target)
    return stopSpeaking
  }, [deck, index])

  // 次の画像・音声と、正解・まちがいの音声を先読みしておく
  useEffect(() => {
    preloadAudio(phraseAudio('せいかい'))
    preloadAudio(phraseAudio('ざんねん'))
    const nextQuestion = deck[index + 1]
    for (const item of nextQuestion?.choices ?? []) {
      if (item.kind === 'image') preloadImage(item.src)
    }
    preloadAudio(nextQuestion?.target.audio)
  }, [deck, index])

  if (!current) {
    return <Result onRetry={onRetry} onSelect={onSelect} onHome={onHome} />
  }

  const { target, choices } = current
  const solved = phase === 'solved'
  // 文字の問題は、答えの文字を出すと見くらべるだけで解けてしまうので、正解するまで音だけで出す
  const nameShown = target.kind !== 'text' || solved

  const choose = (item: QuizItem) => {
    if (solved) {
      // 正解したあとは、押した絵の名前を読む
      speakSequence([namePart(item)])
    } else if (item === target) {
      setPhase('solved')
      sayPhrase('せいかい')
    } else {
      setPhase('wrong')
      sayPhrase('ざんねん')
    }
  }

  const next = () => {
    setPhase('asking')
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
          {nameShown ? (
            <span className={styles.name} style={{ '--len': [...target.answer].length } as CSSProperties}>
              {target.answer}
            </span>
          ) : (
            <span className={styles.name} style={{ '--len': 1 } as CSSProperties}>
              <SpeakerIcon />
            </span>
          )}
        </button>
        <p className={[styles.message, styles[phase]].join(' ')} aria-live="polite">
          {MESSAGES[phase]}
        </p>
      </div>

      <div className={styles.choices}>
        {choices.map((item, i) => {
          const isTarget = item === target
          const faded = !isTarget && phase !== 'asking'
          return (
            <Picture
              // 問題が変わったら作り直して、フェードインさせる
              key={`${index}-${i}`}
              item={item}
              // 形が手がかりにならないよう、2つとも同じ形にする
              shape={shapeAt(index)}
              color={color}
              dir={i === 0 ? 1 : -1}
              className={faded ? styles.faded : undefined}
              // まちがえた絵は、正解するまで押せない
              disabled={phase === 'wrong' && !isTarget}
              onClick={() => choose(item)}
              aria-label={solved ? item.answer : `${i + 1}ばんめの え`}
            >
              {solved && isTarget && (
                <svg className={styles.maru} viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--bh-paper)" strokeWidth="12" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--bh-red)" strokeWidth="8" />
                </svg>
              )}
            </Picture>
          )
        })}
      </div>

      {/* 正解するまでは場所だけとっておく（絵の大きさが変わらないように） */}
      <div className={[styles.next, solved ? '' : styles.nextHidden].join(' ')}>
        <Button variant="primary" block onClick={next}>
          つぎへ
          <NextIcon />
        </Button>
      </div>
    </main>
  )
}
