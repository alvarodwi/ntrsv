// uno.config.ts
import { createLocalFontProcessor } from '@unocss/preset-web-fonts/local'
import { defineConfig, presetWind3, presetIcons, presetAttributify, presetWebFonts } from 'unocss'

export default defineConfig({
  dark: 'class',
  presets: [
    presetWind3(),
    presetAttributify(),
    presetIcons({
      scale: 1.1,
      warn: true,
    }),
    presetWebFonts({
      provider: 'google',
      fonts: {
        // variable width axis: condensed numerals use font-stretch
        sans: { name: 'Archivo', weights: ['100..900'], widths: ['62..125'] },
      },
      processors: createLocalFontProcessor({
        cacheDir: 'node_modules/.cache/unocss/fonts',
        fontAssetsDir: 'public/assets/fonts',
        fontServeBaseUrl: '/assets/fonts',
      }),
    }),
  ],
  theme: {
    colors: {
      white: '#fdfdfd',
      cream: '#fdfcf9',
      charcoal: '#27262a',
      lane: '#0d0d0f',
      gold: '#f4cb8f',
      purple: {
        DEFAULT: '#b07bac',
        ink: '#9b5d96', // text on cream, 4.6:1
        night: '#b27eae', // text on charcoal, 4.6:1
      },
      coral: {
        DEFAULT: '#d48275',
        ink: '#c14e3c', // text on cream, 4.6:1
      },
      // album sticky notes: palette tints mixed into cream, light paper in both themes
      note: {
        gold: { DEFAULT: '#f6d7aa', pale: '#f9e8cf' },
        coral: { DEFAULT: '#dea096', pale: '#edcbc4' },
        purple: { DEFAULT: '#c39bbf', pale: '#dec8da' },
        sage: { DEFAULT: '#aac5b2', pale: '#d1dfd3' },
      },
      // game difficulty colors: fills, rules and dark-ground text
      diff: {
        casual: '#9eac53',
        normal: '#c78a03',
        hard: '#f03055',
        expert: '#cc7dfa',
        // same hues darkened for text on cream (>= 4.5:1)
        ink: {
          casual: '#6f783a',
          normal: '#976902',
          hard: '#e41139',
          expert: '#ab2af7',
        },
        // hard is the only one under 4.5:1 on charcoal
        night: { hard: '#f35876' },
      },
    },
  },
  preflights: [
    {
      getCSS: () => `
::selection { background: #f4cb8f; color: #000; }
html { scrollbar-color: rgb(39 38 42 / 0.3) transparent; scrollbar-width: thin; }
html.dark { scrollbar-color: rgb(253 252 249 / 0.3) transparent; }
input, textarea { caret-color: #b07bac; }
html.dark { color-scheme: dark; }
input[type='number'] { appearance: textfield; -moz-appearance: textfield; }
input[type='number']::-webkit-inner-spin-button, input[type='number']::-webkit-outer-spin-button { appearance: none; margin: 0; }
dialog::backdrop { background: rgb(13 13 15 / 0.45); }
.draft-wash { background-image: linear-gradient(rgb(176 123 172 / 0.15), rgb(176 123 172 / 0.15)); }
html.dark .draft-wash { background-image: linear-gradient(rgb(176 123 172 / 0.2), rgb(176 123 172 / 0.2)); }
input[type='range'] { appearance: none; background: transparent; height: 1.25rem; cursor: pointer; }
input[type='range'] { --rule: rgb(39 38 42 / 0.25); }
html.dark input[type='range'] { --rule: rgb(253 252 249 / 0.25); }
input[type='range']::-webkit-slider-runnable-track { height: 2px; background: linear-gradient(to right, var(--rule) var(--lo, 0%), #b07bac var(--lo, 0%), #b07bac var(--hi, 0%), var(--rule) var(--hi, 0%)); }
input[type='range']::-moz-range-track { height: 2px; background: linear-gradient(to right, var(--rule) var(--lo, 0%), #b07bac var(--lo, 0%), #b07bac var(--hi, 0%), var(--rule) var(--hi, 0%)); }
input[type='range']::-webkit-slider-thumb { appearance: none; width: 14px; height: 14px; margin-top: -6px; background: #fdfcf9; border: 1.5px solid #27262a; border-radius: 0; }
input[type='range']::-moz-range-thumb { width: 14px; height: 14px; background: #fdfcf9; border: 1.5px solid #27262a; border-radius: 0; box-sizing: border-box; }
html.dark input[type='range']::-webkit-slider-thumb { background: #27262a; border-color: #fdfcf9; }
html.dark input[type='range']::-moz-range-thumb { background: #27262a; border-color: #fdfcf9; }
`,
    },
  ],
  shortcuts: {
    paper: 'bg-cream dark:bg-charcoal',
    ink: 'text-charcoal dark:text-cream',
    'ink-soft': 'text-charcoal/75 dark:text-cream/75',
    rule: 'border-charcoal/20 dark:border-cream/20',
    'rule-ink': 'border-charcoal dark:border-cream',
    condensed: '[font-stretch:70%]',
    focus:
      'outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal dark:focus-visible:outline-cream',
    press:
      'transition-transform duration-150 ease-out active:translate-y-px motion-reduce:transition-none',
  },
})
