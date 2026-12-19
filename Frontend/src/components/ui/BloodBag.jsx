import { useId } from 'react'
import { aboOf, displayGroup, isRhPositive } from '../../constants/blood'

const TOP = 30
const BOTTOM = 238
const BODY =
  'M30 40 Q30 20 50 20 H150 Q170 20 170 40 V204 Q170 238 136 238 H64 Q30 238 30 204 Z'
const BARS = [0, 5, 9, 16, 20, 27, 31, 35, 42, 47, 54, 58, 65, 69]

/**
 * A blood bag. `level` (0-1) is how full it is. Without a `group` it is an
 * unlabelled bag (used for empty states). Decorative: callers add the text.
 */
function BloodBag({ group, level = 0.75, tube = false, className = '' }) {
  const clipId = `bag-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const full = Math.max(0, Math.min(1, level))
  // an empty bag keeps the waves below its bottom edge
  const surface = full === 0 ? BOTTOM + 12 : BOTTOM - full * (BOTTOM - TOP)
  const positive = isRhPositive(group)
  const abo = aboOf(group)

  return (
    <svg
      className={`bag ${className}`}
      viewBox={tube ? '0 0 200 360' : '20 0 160 264'}
      aria-hidden="true"
      data-abo={abo || undefined}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={BODY} />
        </clipPath>
      </defs>

      {tube && (
        <path
          className="bag__line"
          d="M100 250 V286 C100 322 60 312 60 336 S92 356 112 346"
        />
      )}
      <path className="bag__port" d="M66 243 V254 M134 243 V254" />
      <path className="bag__port bag__port--main" d="M100 243 V258" />
      <path className="bag__hanger" d="M84 18 V8 Q84 3 89 3 H111 Q116 3 116 8 V18" />

      <path className="bag__body" d={BODY} />
      <g clipPath={`url(#${clipId})`}>
        <g className="bag__level" style={{ transform: `translateY(${surface}px)` }}>
          <g className="bag__slosh">
            <path
              className="bag__wave bag__wave--back"
              d="M-200 0 q25 -9 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V320 H-200 Z"
            />
            <path
              className="bag__wave"
              d="M-200 4 q25 8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V320 H-200 Z"
            />
          </g>
        </g>
        <path className="bag__shine" d="M42 46 V196" />
      </g>
      <path className="bag__edge" d={BODY} />

      {group && (
        <g>
          <rect className="bag__label" x="52" y="66" width="96" height="118" rx="4" />
          <path className="bag__abo" d="M56 66 H144 Q148 66 148 70 V130 H52 V70 Q52 66 56 66 Z" />
          <text className={`bag__group${group.length > 2 ? ' bag__group--long' : ''}`} x="100" y="114" textAnchor="middle">
            {displayGroup(group)}
          </text>
          <rect
            className={`bag__rh${positive ? ' bag__rh--positive' : ''}`}
            x="52"
            y="130"
            width="96"
            height="18"
          />
          <text
            className={`bag__rh-text${positive ? ' bag__rh-text--positive' : ''}`}
            x="100"
            y="143"
            textAnchor="middle"
          >
            {positive ? 'Rh POSITIVE' : 'Rh NEGATIVE'}
          </text>
          {BARS.map((x, index) => (
            <rect
              key={x}
              className="bag__bar"
              x={64 + x}
              y="155"
              width={index % 3 === 0 ? 3 : 1.6}
              height="21"
            />
          ))}
          <rect className="bag__label-edge" x="52" y="66" width="96" height="118" rx="4" />
        </g>
      )}
    </svg>
  )
}

export default BloodBag
