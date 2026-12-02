import type { CSSProperties } from 'react'

const paths = {
  pulse: 'M2 12h5l2.5-6 4 12 2.5-6H22',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  down: 'M12 4v15m-6-6 6 6 6-6',
  globe: 'M2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20z M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
  grid: 'M4 4h6v6H4z m10 0h6v6h-6z M4 14h6v6H4z m10 0h6v6h-6z',
  settings: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4',
  play: 'm8 5 12 7-12 7z',
  pause: 'M9 5v14m6-14v14',
  reset: 'M4 11a8 8 0 1 1 2 6M4 5v6h6',
  check: 'm5 12 4 4 10-10',
  book: 'M12 6c-3-3-7-3-10-2v14c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2zm0 0v14',
  target: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10z M12 12h.01',
}

export function Icon({ name, size = 18, style }: { name: keyof typeof paths; size?: number; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}><path d={paths[name]}/></svg>
}
