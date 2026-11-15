// @unocss-include
// Literal class strings so UnoCSS can find them; colors live in uno.config.ts (theme.colors.diff).
import type { Difficulty } from '@/types/difficulty'

const filterOff =
  'bg-white/40 dark:bg-charcoal/40 text-charcoal/60 dark:text-white/60 hover:bg-white/5 dark:hover:bg-charcoal/5'

export const difficultyClasses: Record<
  Difficulty,
  {
    text: string
    softBg: string
    solidBg: string
    card: string
    button: string
    filterOn: string
    filterOff: string
  }
> = {
  CASUAL: {
    text: 'text-diff-casual',
    softBg: 'bg-diff-casual/10',
    solidBg: 'bg-diff-casual',
    card: 'border-diff-casual/30 bg-diff-casual/15 text-diff-casual',
    button: 'bg-diff-casual text-black hover:brightness-110',
    filterOn: 'border-diff-casual bg-diff-casual/20 text-diff-casual',
    filterOff: `border-diff-casual/20 ${filterOff}`,
  },
  NORMAL: {
    text: 'text-diff-normal',
    softBg: 'bg-diff-normal/10',
    solidBg: 'bg-diff-normal',
    card: 'border-diff-normal/30 bg-diff-normal/15 text-diff-normal',
    button: 'bg-diff-normal text-black hover:brightness-110',
    filterOn: 'border-diff-normal bg-diff-normal/20 text-diff-normal',
    filterOff: `border-diff-normal/20 ${filterOff}`,
  },
  HARD: {
    text: 'text-diff-hard',
    softBg: 'bg-diff-hard/10',
    solidBg: 'bg-diff-hard',
    card: 'border-diff-hard/30 bg-diff-hard/15 text-diff-hard',
    button: 'bg-diff-hard text-black hover:brightness-110',
    filterOn: 'border-diff-hard bg-diff-hard/20 text-diff-hard',
    filterOff: `border-diff-hard/20 ${filterOff}`,
  },
  EXPERT: {
    text: 'text-diff-expert',
    softBg: 'bg-diff-expert/10',
    solidBg: 'bg-diff-expert',
    card: 'border-diff-expert/30 bg-diff-expert/15 text-diff-expert',
    button: 'bg-diff-expert text-black hover:brightness-110',
    filterOn: 'border-diff-expert bg-diff-expert/20 text-diff-expert',
    filterOff: `border-diff-expert/20 ${filterOff}`,
  },
}
