import { useEffect, useState } from 'react'
import { Credits } from './components/Credits'
import { DokokanaQuiz } from './components/DokokanaQuiz'
import { DotchiQuiz } from './components/DotchiQuiz'
import { GenreSelect } from './components/GenreSelect'
import { Home } from './components/Home'
import { NanikanaQuiz } from './components/NanikanaQuiz'
import { shapeColor } from './lib/colors'
import { warnMissingCredits } from './lib/credits'
import { canPlayDokokana } from './lib/dokokana'
import { canPlayDotchi } from './lib/dotchi'
import { loadAllImages, loadGenres, type Genre } from './lib/loadAssets'
import { MODE_TITLES, type Mode } from './lib/modes'
import { unlockAudio } from './lib/speak'

type Screen =
  | { name: 'home' }
  | { name: 'genres'; mode: Mode }
  | { name: 'quiz'; mode: Mode; genre: Genre; round: number }
  | { name: 'credits' }

const genres = loadGenres()

const genresByMode: Record<Mode, Genre[]> = {
  nanikana: genres,
  dotchi: genres.filter((genre) => canPlayDotchi(genre.items)),
  // どこかな は文字のジャンルだけ
  dokokana: genres.filter((genre) => canPlayDokokana(genre.items)),
}

const QUIZZES = {
  nanikana: NanikanaQuiz,
  dotchi: DotchiQuiz,
  dokokana: DokokanaQuiz,
}

// 開発時のみ: credits.json にない画像をコンソールで警告する（本番ビルドでは何もしない）
warnMissingCredits(loadAllImages())

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  // 画面が切り替わったら いちばん上から表示する
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  const goHome = () => setScreen({ name: 'home' })

  switch (screen.name) {
    case 'genres':
      return (
        <GenreSelect
          title={MODE_TITLES[screen.mode]}
          genres={genresByMode[screen.mode]}
          onSelect={(genre) => {
            // どっちだ・どこかな は画面が出た瞬間に問題を読み上げるので、タップのうちに準備する
            unlockAudio()
            setScreen({ name: 'quiz', mode: screen.mode, genre, round: 0 })
          }}
          onHome={goHome}
        />
      )
    case 'quiz': {
      const Quiz = QUIZZES[screen.mode]
      return (
        <Quiz
          // round を変えると作り直され、再シャッフルされる
          key={`${screen.mode}-${screen.genre.name}-${screen.round}`}
          genre={screen.genre}
          color={shapeColor(genres.indexOf(screen.genre))}
          onHome={goHome}
          onSelect={() => setScreen({ name: 'genres', mode: screen.mode })}
          onRetry={() => setScreen({ ...screen, round: screen.round + 1 })}
        />
      )
    }
    case 'credits':
      return <Credits genres={genres} onBack={goHome} />
    default:
      return (
        <Home
          onSelect={(mode) => setScreen({ name: 'genres', mode })}
          onShowCredits={() => setScreen({ name: 'credits' })}
        />
      )
  }
}
