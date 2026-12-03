import type { ReactNode } from 'react'
import { MODES, MODE_TITLES, type Mode } from '../lib/modes'
import styles from './Home.module.css'
import { LogoMark } from './Shapes'

type Props = {
  onSelect: (mode: Mode) => void
  onShowCredits: () => void
}

// 字が読めなくても選べるように、クイズの中身を図形で見せる
const ART: Record<Mode, ReactNode> = {
  nanikana: (
    <svg viewBox="0 0 200 100" aria-hidden="true">
      <rect x="56" y="6" width="88" height="88" fill="var(--shape-red)" />
      <circle cx="100" cy="50" r="34" fill="var(--shape-blue)" />
      <text x="100" y="69" textAnchor="middle" fontSize="48" fontWeight="900" fill="#ffffff">
        ?
      </text>
    </svg>
  ),
  dotchi: (
    <svg viewBox="0 0 200 100" aria-hidden="true">
      <circle cx="48" cy="50" r="40" fill="var(--shape-red)" />
      <polygon points="108,90 152,10 196,90" fill="var(--shape-yellow)" />
      <rect x="96" y="6" width="5" height="88" fill="currentColor" />
    </svg>
  ),
  // ばらばらに置いた図形の中から、1つを丸で囲む
  dokokana: (
    <svg viewBox="0 0 200 100" aria-hidden="true">
      <rect x="14" y="14" width="22" height="22" fill="var(--shape-yellow)" transform="rotate(-14 25 25)" />
      <polygon points="58,90 72,64 86,90" fill="var(--shape-red)" />
      <circle cx="148" cy="22" r="11" fill="var(--shape-blue)" />
      <rect x="164" y="62" width="22" height="22" fill="var(--shape-red)" transform="rotate(18 175 73)" />
      <polygon points="40,52 52,30 64,52" fill="var(--shape-blue)" transform="rotate(12 52 41)" />
      <circle cx="132" cy="80" r="10" fill="var(--shape-yellow)" />
      <circle cx="100" cy="46" r="14" fill="var(--shape-red)" />
      <circle cx="100" cy="46" r="27" fill="none" stroke="currentColor" strokeWidth="5" />
    </svg>
  ),
}

/** 最初の画面。クイズの種類を選ぶ */
export function Home({ onSelect, onShowCredits }: Props) {
  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <LogoMark size={44} />
        <h1 className={styles.title}>クイズ</h1>
      </header>

      <ul className={styles.list}>
        {MODES.map((mode) => (
          <li key={mode}>
            <button type="button" className={styles.card} onClick={() => onSelect(mode)}>
              {ART[mode]}
              {MODE_TITLES[mode]}
            </button>
          </li>
        ))}
      </ul>

      <footer className={styles.footer}>
        <button type="button" className={styles.creditsLink} onClick={onShowCredits}>
          がぞうについて
        </button>
      </footer>
    </main>
  )
}
