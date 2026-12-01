import { useEffect, useRef, useState } from 'react'
import { Snowflake, Volume2 } from 'lucide-react'
import './new-year-banner.css'

// The season uses Baku midnight regardless of the visitor's time zone.
const seasonStart = Date.parse('2026-12-01T00:00:00+04:00')
const newYearDateTime = '2027-01-01T00:00:00+04:00'
const newYear = Date.parse(newYearDateTime)
const seasonEnd = Date.parse('2027-01-08T00:00:00+04:00')

export function NewYearBanner() {
  const [now, setNow] = useState(Date.now)
  const chime = useRef<HTMLAudioElement>(null)

  function playChime() {
    const audio = chime.current
    if (!audio) return
    audio.currentTime = 0
    void audio.play().catch(() => {
      // Sound can be unavailable when the browser or device blocks playback.
    })
  }

  useEffect(() => {
    let timeout: number
    const tick = () => {
      window.clearTimeout(timeout)
      const current = Date.now()
      setNow(current)

      if (current >= seasonStart && current < newYear) {
        timeout = window.setTimeout(tick, 1000 - current % 1000)
      } else if (current >= newYear && current < seasonEnd) {
        timeout = window.setTimeout(tick, seasonEnd - current)
      }
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  if (now < seasonStart || now >= seasonEnd) return null

  const celebrating = now >= newYear
  const secondsLeft = Math.ceil((newYear - now) / 1000)
  const countdown = [
    { label: 'gün', value: Math.floor(secondsLeft / 86400) },
    { label: 'saat', value: Math.floor(secondsLeft / 3600) % 24 },
    { label: 'dəqiqə', value: Math.floor(secondsLeft / 60) % 60 },
    { label: 'saniyə', value: secondsLeft % 60 },
  ]

  return (
    <section className="new-year-banner" aria-labelledby="new-year-title">
      <button
        type="button"
        className="new-year-decoration"
        aria-label="Yeni il zəngini səsləndir"
        title="Yeni il zəngini səsləndir"
        onClick={playChime}
      >
        <span aria-hidden="true">
          <span className="new-year-bauble new-year-bauble-small" />
          <span className="new-year-bauble new-year-bauble-large" />
          <span className="new-year-bauble new-year-bauble-medium" />
          <Snowflake className="new-year-flake" size={16} strokeWidth={1.4} />
          <Volume2 className="new-year-sound-icon" size={13} strokeWidth={1.65} />
        </span>
      </button>
      <audio ref={chime} src="/new-year-chime.wav" preload="auto" />
      <div className="new-year-copy">
        <p id="new-year-title">{celebrating ? 'Yeni iliniz mübarək!' : 'Yeni ilə geri sayım'}</p>
        <time dateTime={newYearDateTime}>
          {celebrating ? '2027' : '1 yanvar 2027 · Bakı vaxtı'}
        </time>
      </div>
      {!celebrating && (
        <div role="timer" aria-labelledby="new-year-title" aria-live="off">
          <dl className="new-year-countdown">
            {countdown.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{String(value).padStart(2, '0')}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}
