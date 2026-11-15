// @unocss-include
// Literal class strings so UnoCSS can find them; colors live in uno.config.ts (theme.colors.diff).
// Game colors are used as fills and rules; text uses the contrast-safe ink/night variants.
import type { Difficulty } from '@/types/difficulty'

export const difficultyClasses: Record<
  Difficulty,
  {
    /** text on the themed page (cream or charcoal) */
    text: string
    /** large display text (>= 3:1 is enough): keeps the game red for HARD in dark */
    display: string
    /** text on the always-dark lane cover */
    laneText: string
    /** solid fill with black text */
    fill: string
    /** light wash behind a selected cell */
    tint: string
    /** colored rule or band */
    band: string
    border: string
    filterOff: string
  }
> = {
  CASUAL: {
    text: 'text-diff-ink-casual dark:text-diff-casual',
    display: 'text-diff-ink-casual dark:text-diff-casual',
    laneText: 'text-diff-casual',
    fill: 'bg-diff-casual text-black',
    tint: 'bg-diff-casual/12',
    band: 'bg-diff-casual',
    border: 'border-diff-casual',
    filterOff: 'hover:bg-diff-casual/15',
  },
  NORMAL: {
    text: 'text-diff-ink-normal dark:text-diff-normal',
    display: 'text-diff-ink-normal dark:text-diff-normal',
    laneText: 'text-diff-normal',
    fill: 'bg-diff-normal text-black',
    tint: 'bg-diff-normal/12',
    band: 'bg-diff-normal',
    border: 'border-diff-normal',
    filterOff: 'hover:bg-diff-normal/15',
  },
  HARD: {
    text: 'text-diff-ink-hard dark:text-diff-night-hard',
    display: 'text-diff-ink-hard dark:text-diff-hard',
    laneText: 'text-diff-hard',
    fill: 'bg-diff-hard text-black',
    tint: 'bg-diff-hard/12',
    band: 'bg-diff-hard',
    border: 'border-diff-hard',
    filterOff: 'hover:bg-diff-hard/15',
  },
  EXPERT: {
    text: 'text-diff-ink-expert dark:text-diff-expert',
    display: 'text-diff-ink-expert dark:text-diff-expert',
    laneText: 'text-diff-expert',
    fill: 'bg-diff-expert text-black',
    tint: 'bg-diff-expert/12',
    band: 'bg-diff-expert',
    border: 'border-diff-expert',
    filterOff: 'hover:bg-diff-expert/15',
  },
}
