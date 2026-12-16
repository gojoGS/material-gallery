import {
  BatteryFull,
  Heart,
  Home,
  Library,
  Music2,
  Pause,
  Play,
  Search,
  Signal,
  SkipBack,
  SkipForward,
  User,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import { M3Chip, M3IconButton, cx } from './m3';

interface Track {
  title: string;
  artist: string;
  duration: string;
  tone: 'primary' | 'secondary' | 'tertiary';
  playing?: boolean;
}

const TRACKS: Track[] = [
  {
    title: 'Velvet Morning',
    artist: 'Nova & June',
    duration: '3:42',
    tone: 'primary',
    playing: true,
  },
  {
    title: 'Paper Lanterns',
    artist: 'Kite Club',
    duration: '2:58',
    tone: 'secondary',
  },
  {
    title: 'Low Tide',
    artist: 'Mori',
    duration: '4:12',
    tone: 'tertiary',
  },
];

const MOODS = ['For you', 'Focus', 'Chill', 'Energize', 'Sleep'];

const NAV_ITEMS = [
  { label: 'Home', icon: <Home size={21} aria-hidden /> },
  { label: 'Search', icon: <Search size={21} aria-hidden /> },
  { label: 'Library', icon: <Library size={21} aria-hidden /> },
  { label: 'Profile', icon: <User size={21} aria-hidden /> },
];

export function MobilePreview() {
  const [playing, setPlaying] = useState(true);
  const [mood, setMood] = useState('For you');
  const [nav, setNav] = useState('Home');
  const [liked, setLiked] = useState(true);
  const [activeTrack, setActiveTrack] = useState('Velvet Morning');
  const currentTrack =
    TRACKS.find((track) => track.title === activeTrack) ?? TRACKS[0];

  return (
    <div className="mob-stage">
      <span className="mob-blob mob-blob--a" aria-hidden />
      <span className="mob-blob mob-blob--b" aria-hidden />
      <span className="mob-blob mob-blob--c" aria-hidden />

      <aside className="mob-pin mob-pin--a" data-tokens="primary-container on-primary-container">
        <span className="mob-pin__swatches">
          <i style={{ background: 'var(--md-sys-color-primary-container)' }} />
          <i style={{ background: 'var(--md-sys-color-on-primary-container)' }} />
        </span>
        <span>
          <b>Hero card</b>
          <code>primaryContainer</code>
        </span>
      </aside>
      <aside className="mob-pin mob-pin--b" data-tokens="secondary-container on-secondary-container">
        <span className="mob-pin__swatches">
          <i style={{ background: 'var(--md-sys-color-secondary-container)' }} />
          <i style={{ background: 'var(--md-sys-color-on-secondary-container)' }} />
        </span>
        <span>
          <b>Active pill</b>
          <code>secondaryContainer</code>
        </span>
      </aside>
      <aside className="mob-pin mob-pin--c" data-tokens="surface-container-high on-surface">
        <span className="mob-pin__swatches">
          <i style={{ background: 'var(--md-sys-color-surface-container-high)' }} />
          <i style={{ background: 'var(--md-sys-color-on-surface)' }} />
        </span>
        <span>
          <b>Mini player</b>
          <code>surfaceContainerHigh</code>
        </span>
      </aside>

      <div className="mob-phone">
        <div className="mob-screen" data-tokens="surface on-surface">
          {/* Status bar */}
          <div className="mob-status" data-tokens="on-surface">
            <span>9:41</span>
            <span className="mob-status__icons">
              <Signal size={13} aria-hidden />
              <Wifi size={14} aria-hidden />
              <BatteryFull size={17} aria-hidden />
            </span>
          </div>

          {/* Header */}
          <header className="mob-header">
            <span
              className="mob-avatar"
              data-tokens="secondary-container on-secondary-container"
            >
              MC
            </span>
            <div className="mob-header__copy">
              <span data-tokens="on-surface-variant">Good evening, Maya</span>
              <h2 data-tokens="on-surface">Made for you</h2>
            </div>
            <M3IconButton label="Search" tokens="on-surface-variant">
              <Search size={21} aria-hidden />
            </M3IconButton>
          </header>

          {/* Hero */}
          <section
            className="mob-hero"
            data-tokens="primary-container on-primary-container"
            aria-label="Daily Mix 01"
          >
            <div className="mob-cover" data-tokens="secondary-container on-secondary-container" aria-hidden>
              <span className="mob-cover__sun" data-tokens="tertiary" />
              <span className="mob-cover__hill mob-cover__hill--back" />
              <span className="mob-cover__hill mob-cover__hill--front" />
              <Music2 size={18} className="mob-cover__note" />
            </div>
            <div className="mob-hero__copy">
              <span className="mob-hero__eyebrow" data-tokens="on-primary-container">
                Daily Mix 01
              </span>
              <h3 data-tokens="on-primary-container">Golden Hour</h3>
              <p data-tokens="on-primary-container">Sona Radio · 24 tracks</p>
              <div className="mob-hero__actions">
                <button
                  type="button"
                  className="mob-play"
                  aria-label={playing ? 'Pause' : 'Play'}
                  onClick={() => setPlaying((current) => !current)}
                  data-tokens="primary on-primary"
                >
                  {playing ? (
                    <Pause size={22} fill="currentColor" aria-hidden />
                  ) : (
                    <Play size={22} fill="currentColor" aria-hidden />
                  )}
                </button>
                <button
                  type="button"
                  className={cx('mob-round', liked && 'is-liked')}
                  aria-label={liked ? 'Remove from favourites' : 'Add to favourites'}
                  aria-pressed={liked}
                  onClick={() => setLiked((current) => !current)}
                  data-tokens="on-primary-container"
                >
                  <Heart size={19} fill={liked ? 'currentColor' : 'none'} aria-hidden />
                </button>
              </div>
            </div>
            <span className="mob-hero__disc" aria-hidden />
          </section>

          {/* Mood chips */}
          <div className="mob-chips" role="group" aria-label="Moods">
            {MOODS.map((item) => (
              <M3Chip
                key={item}
                selected={mood === item}
                onClick={() => setMood(item)}
              >
                {item}
              </M3Chip>
            ))}
          </div>

          {/* Track list */}
          <div className="mob-section-head">
            <h3 data-tokens="on-surface">Up next</h3>
            <button type="button" data-tokens="primary">
              See all
            </button>
          </div>
          <ul className="mob-tracks">
            {TRACKS.map((track) => {
              const isActive = activeTrack === track.title;
              return (
                <li key={track.title}>
                  <button
                    type="button"
                    className={cx('mob-track', isActive && 'is-active')}
                    onClick={() => setActiveTrack(track.title)}
                    aria-pressed={isActive}
                    data-tokens={
                      isActive
                        ? 'primary-container on-primary-container'
                        : 'surface on-surface'
                    }
                  >
                    <span
                      className={cx(
                        'mob-track__cover',
                        `tone-${isActive ? 'tertiary' : track.tone}`,
                      )}
                      data-tokens={
                        isActive
                          ? 'tertiary-container on-tertiary-container'
                          : `${track.tone}-container on-${track.tone}-container`
                      }
                    >
                      {isActive && playing ? (
                        <span className="mob-eq" aria-hidden>
                          <i />
                          <i />
                          <i />
                        </span>
                      ) : (
                        <Music2 size={18} aria-hidden />
                      )}
                    </span>
                    <span className="mob-track__copy">
                      <b data-tokens={isActive ? 'on-primary-container' : 'on-surface'}>
                        {track.title}
                      </b>
                      <small data-tokens={isActive ? 'on-primary-container' : 'on-surface-variant'}>
                        {track.artist}
                      </small>
                    </span>
                    <span
                      className="mob-track__dur"
                      data-tokens={isActive ? 'on-primary-container' : 'on-surface-variant'}
                    >
                      {track.duration}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Mini player */}
          <div
            className="mob-player"
            data-tokens="surface-container-high on-surface on-surface-variant outline-variant"
          >
            <span
              className="mob-player__cover tone-secondary"
              data-tokens="secondary-container on-secondary-container"
              aria-hidden
            >
              <Music2 size={17} />
            </span>
            <div className="mob-player__copy">
              <b data-tokens="on-surface">{currentTrack.title}</b>
              <small data-tokens="on-surface-variant">
                {playing ? 'Now playing' : 'Paused'} · {currentTrack.artist}
              </small>
            </div>
            <M3IconButton
              label="Previous track"
              size="sm"
              tokens="on-surface"
            >
              <SkipBack size={18} aria-hidden />
            </M3IconButton>
            <button
              type="button"
              className="m3-icon-btn m3-icon-btn--filled m3-icon-btn--sm"
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={() => setPlaying((current) => !current)}
              data-tokens="primary on-primary"
            >
              {playing ? (
                <Pause size={17} fill="currentColor" aria-hidden />
              ) : (
                <Play size={17} fill="currentColor" aria-hidden />
              )}
            </button>
            <M3IconButton label="Next track" size="sm" tokens="on-surface">
              <SkipForward size={18} aria-hidden />
            </M3IconButton>
            <span className="mob-player__progress" aria-hidden>
              <i style={{ width: '42%' }} data-tokens="primary" />
            </span>
          </div>

          {/* Navigation bar */}
          <nav
            className="mob-nav"
            aria-label="Demo app tabs"
            data-tokens="surface-container on-surface-variant"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                className={nav === item.label ? 'is-active' : undefined}
                aria-current={nav === item.label ? 'page' : undefined}
                onClick={() => setNav(item.label)}
                data-tokens={
                  nav === item.label
                    ? 'secondary-container on-secondary-container'
                    : 'on-surface-variant'
                }
              >
                <span className="mob-nav__pill">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
