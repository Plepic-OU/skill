import { useRef } from 'react'
import { skillTreeData } from '../data/skill-trees'
import type { SafetyZoneId } from '../types/skill-tree'
import styles from './SafetyZoneSelector.module.css'

const ZONE_IDS: SafetyZoneId[] = ['sandbox', 'normal', 'hardcore', 'impossible']

interface SafetyZoneSelectorProps {
  selected: SafetyZoneId
  onSelect: (zone: SafetyZoneId) => void
  disabled?: boolean
}

// The stakes are the context an answer is given in, so they come first, but
// they must not push the tree out of the first viewport. Desktop hangs the
// label and the question in the margin column beside the choices.
export default function SafetyZoneSelector({
  selected,
  onSelect,
  disabled,
}: SafetyZoneSelectorProps) {
  const zones = skillTreeData.safety.zones
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  // Native radio behaviour: arrows move focus and selection together, wrapping.
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = (index + step + ZONE_IDS.length) % ZONE_IDS.length
    buttons.current[next]?.focus()
    onSelect(ZONE_IDS[next])
  }

  return (
    <section className={styles.stakes} aria-labelledby="stakes-heading">
      <span id="stakes-heading" className={styles.heading}>
        Stakes
      </span>
      <p className={styles.label}>
        First, how costly is a mistake in the work you are rating yourself on?
      </p>
      <div className={styles.options} role="radiogroup" aria-label="Stakes selection">
        {ZONE_IDS.map((id, index) => {
          const zone = zones[id]
          const isActive = selected === id
          return (
            <button
              key={id}
              ref={(el) => {
                buttons.current[index] = el
              }}
              className={styles.btn}
              role="radio"
              aria-checked={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onSelect(id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              disabled={disabled}
            >
              <span className={`material-symbols-rounded ${styles.btnIcon}`} aria-hidden="true">
                {zone.icon}
              </span>
              <span className={styles.btnLabel}>{zone.label}</span>
              <span className={styles.btnHint}>{zone.hint}</span>
            </button>
          )
        })}
      </div>
      <p className={styles.desc}>
        <span className={styles.hint}>
          The right level of autonomy depends on it. It flavors your title; XP and level are
          unaffected.
        </span>{' '}
        {zones[selected].desc}
      </p>
    </section>
  )
}
