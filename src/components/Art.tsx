/**
 * Ilustrasi netral pengganti foto di mockup (tanpa merek/orang nyata).
 * Semua berupa SVG supaya ringan dan tajam di semua ukuran layar.
 */

type ArtProps = { className?: string }

const fill = 'xMidYMid slice'

export function FlagMark({ className = 'h-9 w-9' }: ArtProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M6 14c8-6 14 2 22-2s12-4 14-3v12c-3-1-6 0-14 3s-14-5-22 1z" fill="#fff" />
      <path d="M6 26c8-6 14 2 22-2s12-4 14-3v10c-3-1-6 0-14 3s-14-5-22 1z" fill="#ffd9dd" />
      <path d="M6 12v28" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function SuperAppLogo({ className = 'h-10 w-10' }: ArtProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#fff" />
      <path
        d="M32 15.5c-1.8-1.6-4.6-2.6-7.6-2.6-5 0-8.6 2.6-8.6 6.6 0 8.1 13.6 5 13.6 9.6 0 1.6-1.8 2.7-4.6 2.7-3 0-5.8-1.3-7.6-3.2l-2.6 4c2.4 2.3 6.2 3.6 10.1 3.6 5.6 0 9.6-2.8 9.6-7.2 0-8.1-13.6-5.2-13.6-9.4 0-1.4 1.5-2.4 3.9-2.4 2.3 0 4.6.9 6.2 2.3z"
        fill="#c8102e"
      />
      <path d="M13 36l22-24" stroke="#1d1d22" strokeWidth="2.4" strokeLinecap="round" opacity=".85" />
    </svg>
  )
}

export function ArtLake({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio={fill} className={className} aria-hidden>
      <defs>
        <linearGradient id="lk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5aa6e8" />
          <stop offset="1" stopColor="#d6ecfb" />
        </linearGradient>
        <linearGradient id="lk-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b82c4" />
          <stop offset="1" stopColor="#1e4f86" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#lk-sky)" />
      <circle cx="250" cy="38" r="16" fill="#fff6d6" opacity=".9" />
      <path d="M40 118 140 30l40 34 22-14 78 68z" fill="#4b6b7d" />
      <path d="M120 48l20-18 22 19-10 6-12-8z" fill="#e8eef2" />
      <path d="M0 120c40-14 70-10 110-4s80 2 110-6 70-6 100 2v68H0z" fill="#3f8a4a" />
      <rect y="126" width="320" height="54" fill="url(#lk-water)" />
      <g fill="#fff" opacity=".28">
        <rect x="30" y="140" width="60" height="2" rx="1" />
        <rect x="150" y="152" width="80" height="2" rx="1" />
        <rect x="90" y="166" width="50" height="2" rx="1" />
      </g>
      <g>
        <rect x="236" y="78" width="16" height="50" fill="#f1f1f4" />
        <rect x="254" y="92" width="12" height="36" fill="#dfe3ea" />
        <rect x="222" y="96" width="12" height="32" fill="#e8ebf0" />
        <g fill="#8fb6d9">
          <rect x="239" y="84" width="4" height="4" />
          <rect x="245" y="84" width="4" height="4" />
          <rect x="239" y="94" width="4" height="4" />
          <rect x="245" y="94" width="4" height="4" />
          <rect x="239" y="104" width="4" height="4" />
          <rect x="245" y="104" width="4" height="4" />
        </g>
      </g>
    </svg>
  )
}

export function ArtCafe({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio={fill} className={className} aria-hidden>
      <defs>
        <linearGradient id="cf-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6b3a1f" />
          <stop offset="1" stopColor="#2c160a" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill="url(#cf-bg)" />
      <g fill="#ffcf8a" opacity=".55">
        <circle cx="22" cy="20" r="5" />
        <circle cx="62" cy="14" r="4" />
        <circle cx="110" cy="22" r="5" />
        <circle cx="140" cy="12" r="3" />
      </g>
      <path d="M50 58h56l-6 38a8 8 0 0 1-8 7H64a8 8 0 0 1-8-7z" fill="#f4efe9" />
      <path d="M106 66h6a10 10 0 0 1 0 20h-8" fill="none" stroke="#f4efe9" strokeWidth="6" />
      <ellipse cx="78" cy="58" rx="28" ry="5" fill="#8a4b25" />
      <path d="M66 44c-4-6 4-8 0-14M80 44c-4-6 4-8 0-14M94 44c-4-6 4-8 0-14" stroke="#fff" strokeWidth="3" fill="none" opacity=".7" strokeLinecap="round" />
      <ellipse cx="78" cy="106" rx="44" ry="6" fill="#000" opacity=".25" />
    </svg>
  )
}

export function ArtConcert({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio={fill} className={className} aria-hidden>
      <defs>
        <linearGradient id="cc-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a0a4a" />
          <stop offset="1" stopColor="#0b0418" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill="url(#cc-bg)" />
      <g opacity=".75">
        <path d="M30 0 60 90H0z" fill="#ff3d81" opacity=".35" />
        <path d="M80 0 110 90H50z" fill="#7c5cff" opacity=".4" />
        <path d="M130 0 160 90h-60z" fill="#21d4fd" opacity=".3" />
      </g>
      <rect x="20" y="70" width="120" height="8" fill="#3b1d63" />
      <g fill="#000">
        {[8, 22, 36, 50, 64, 78, 92, 106, 120, 134, 148].map((x, i) => (
          <circle key={x} cx={x} cy={102 - (i % 2) * 4} r="9" />
        ))}
        <rect y="104" width="160" height="16" />
      </g>
      <g fill="#fff" opacity=".8">
        <circle cx="40" cy="20" r="1.5" />
        <circle cx="120" cy="30" r="1.5" />
        <circle cx="90" cy="14" r="1.2" />
      </g>
    </svg>
  )
}

export function ArtPark({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio={fill} className={className} aria-hidden>
      <defs>
        <linearGradient id="pk-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a5a" />
          <stop offset="1" stopColor="#ffd88a" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill="url(#pk-bg)" />
      <g stroke="#7a2b12" strokeWidth="2.2" fill="none">
        <circle cx="62" cy="54" r="34" />
        <circle cx="62" cy="54" r="4" fill="#7a2b12" />
        {[0, 30, 60, 90, 120, 150].map((a) => (
          <line key={a} x1={62 - 34 * Math.cos((a * Math.PI) / 180)} y1={54 - 34 * Math.sin((a * Math.PI) / 180)} x2={62 + 34 * Math.cos((a * Math.PI) / 180)} y2={54 + 34 * Math.sin((a * Math.PI) / 180)} />
        ))}
        <path d="M50 120 62 54l12 66" />
      </g>
      <g fill="#c8102e">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <rect key={a} x={62 + 34 * Math.cos((a * Math.PI) / 180) - 4} y={54 + 34 * Math.sin((a * Math.PI) / 180) - 3} width="8" height="7" rx="2" />
        ))}
      </g>
      <path d="M98 120c4-30 18-46 30-46s24 16 32 46z" fill="#2f7d63" />
      <path d="M0 108h160v12H0z" fill="#3b8f6f" />
    </svg>
  )
}

export function ArtVideo({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 120" preserveAspectRatio={fill} className={className} aria-hidden>
      <rect width="120" height="120" fill="#111116" />
      <circle cx="96" cy="22" r="26" fill="#c8102e" opacity=".55" />
      <circle cx="22" cy="100" r="30" fill="#2563eb" opacity=".35" />
      <rect x="34" y="30" width="52" height="60" rx="12" fill="#fff" opacity=".12" />
      <path d="M52 46v28l24-14z" fill="#fff" />
    </svg>
  )
}

export function ArtMarket({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio={fill} className={className} aria-hidden>
      <rect width="160" height="120" fill="#fde7c8" />
      <rect x="20" y="52" width="120" height="56" fill="#fff7ec" />
      <path d="M14 34h132l-6 22H20z" fill="#c8102e" />
      <g fill="#fff">
        {[26, 54, 82, 110].map((x) => (
          <path key={x} d={`M${x} 34h14l-3 22h-11z`} />
        ))}
      </g>
      <rect x="32" y="72" width="22" height="20" rx="3" fill="#f59e0b" />
      <rect x="62" y="66" width="22" height="26" rx="3" fill="#16a34a" />
      <rect x="92" y="74" width="22" height="18" rx="3" fill="#2563eb" />
      <rect x="20" y="92" width="120" height="6" fill="#8a4b25" />
    </svg>
  )
}

export function ArtCulture({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio={fill} className={className} aria-hidden>
      <defs>
        <linearGradient id="cu-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a1020" />
          <stop offset="1" stopColor="#3a0710" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill="url(#cu-bg)" />
      <g fill="none" stroke="#f5c451" strokeWidth="2" opacity=".55">
        {[20, 60, 100, 140].map((x) => (
          <circle key={x} cx={x} cy="30" r="14" />
        ))}
        {[40, 80, 120].map((x) => (
          <circle key={x} cx={x} cy="70" r="14" />
        ))}
      </g>
      <path d="M0 96c30-10 50 6 80 0s50-12 80-2v26H0z" fill="#f5c451" opacity=".85" />
    </svg>
  )
}

export function ArtPhone({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden>
      <rect x="22" y="8" width="76" height="136" rx="14" fill="#1d1d22" transform="rotate(10 60 76)" />
      <rect x="27" y="14" width="66" height="124" rx="10" fill="#fff" transform="rotate(10 60 76)" />
      <g transform="rotate(10 60 76)">
        <rect x="27" y="14" width="66" height="34" rx="10" fill="#c8102e" />
        <g transform="translate(46 22) scale(.55)">
          <SuperAppLogoPath />
        </g>
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={34 + c * 19} y={58 + r * 22} width="14" height="14" rx="4" fill="#ffe8ea" />),
        )}
      </g>
    </svg>
  )
}

function SuperAppLogoPath() {
  return (
    <>
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#fff" />
      <path
        d="M32 15.5c-1.8-1.6-4.6-2.6-7.6-2.6-5 0-8.6 2.6-8.6 6.6 0 8.1 13.6 5 13.6 9.6 0 1.6-1.8 2.7-4.6 2.7-3 0-5.8-1.3-7.6-3.2l-2.6 4c2.4 2.3 6.2 3.6 10.1 3.6 5.6 0 9.6-2.8 9.6-7.2 0-8.1-13.6-5.2-13.6-9.4 0-1.4 1.5-2.4 3.9-2.4 2.3 0 4.6.9 6.2 2.3z"
        fill="#c8102e"
      />
    </>
  )
}

/** Logo koin TMP milik tim (dari prototype wallet). */
export function Coin({ className = 'h-12 w-12' }: ArtProps) {
  return <img src="./images/logo-coin.png" alt="TMP" className={`${className} select-none object-contain drop-shadow`} draggable={false} />
}
