<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'

import { clearCustomSongs, parseSongsFile, slugify, toSongsJson } from '@/services/songService'
import { useSongDraftStore, type DraftDiff } from '@/stores/songDraftStore'
import { useSongStore } from '@/stores/songStore'
import { DifficultyList, type Difficulty } from '@/types/difficulty'
import type { DraftSong } from '@/types/song'
import { difficultyClasses } from '@/utils/difficultyClasses'

const songs = useSongStore()
const draft = useSongDraftStore()
const bundledSongsUrl = import.meta.env.BASE_URL + 'songs.json'

const sortedSongs = computed(() => [...songs.songs].sort((a, b) => a.sortNumber - b.sortNumber))

// --- feedback ---------------------------------------------------------------

const notice = ref<string | null>(null)
const invalidRow = ref<number | null>(null)

function clearFeedback() {
  notice.value = null
  invalidRow.value = null
}

// --- toolbar actions --------------------------------------------------------

function startEdit() {
  clearFeedback()
  draft.start()
}

async function onImport(event: Event) {
  clearFeedback()
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = '' // allow choosing the same file again
  if (!file) return

  try {
    const raw = await parseSongsFile(file)
    if (draft.isDirty && !window.confirm('Replace your draft with this file?')) return
    draft.startFrom(raw, file.name)
  } catch (error) {
    notice.value = error instanceof Error ? error.message : 'Invalid song file.'
  }
}

function download(json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'songs.json'
  link.click()
  URL.revokeObjectURL(url)
}

async function resetToBundled() {
  if (!window.confirm('Reset to the bundled song list? Your custom list will be removed.')) return
  clearFeedback()
  clearCustomSongs()
  await songs.load()
}

// default 10: one song pack
function addRows() {
  const answer = window.prompt('How many songs to add? (1 to 50)', '10')
  if (answer === null) return
  const count = Number(answer.trim())
  if (!Number.isInteger(count) || count < 1 || count > 50) {
    notice.value = 'Enter a whole number from 1 to 50.'
    return
  }

  clearFeedback()
  const first = draft.rows.length
  draft.addRows(count)
  nextTick(() =>
    document.querySelector<HTMLElement>(`input[aria-label="Song ${first + 1} title"]`)?.focus(),
  )
}

function deleteRow(key: string) {
  clearFeedback() // the error names a row by its position
  draft.deleteRow(key)
}

function discard() {
  if (draft.isDirty && !window.confirm('Discard your draft changes?')) return
  clearFeedback()
  draft.discard()
}

// --- apply + review ---------------------------------------------------------

const reviewDialog = ref<HTMLDialogElement | null>(null)
const review = ref<DraftDiff | null>(null)
const reviewJson = computed(() => (review.value ? toSongsJson(draft.songs) : ''))

function applyDraft() {
  clearFeedback()
  const problem = draft.check()
  if (problem) {
    notice.value = problem.message
    invalidRow.value = problem.row
    // the bad row can be far down the list
    nextTick(() => document.querySelector<HTMLElement>('tr[aria-invalid] input')?.focus())
    return
  }
  review.value = draft.diff()
  reviewDialog.value?.showModal()
}

function confirmApply() {
  draft.apply()
  reviewDialog.value?.close()
}

const changeCount = computed(() => {
  if (!draft.isDirty) return 0
  const { added, changed, removed } = draft.diff()
  return added.length + changed.length + removed.length
})

// --- cell editing -----------------------------------------------------------

// Imported rows may hold missing or wrong-typed values; cells show those as empty.
const text = (value: unknown) => (typeof value === 'string' ? value : '')
const strings = (value: unknown) =>
  Array.isArray(value) ? value.filter((x) => typeof x === 'string') : []
const listText = (value: unknown) => strings(value).join(', ')
const numberText = (value: unknown) => (Number.isInteger(value) ? String(value) : '')

// shortcut: comma split, switch to chip input if an artist name ever contains a comma
const parseList = (value: string) =>
  value
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)

const parseNumber = (value: string) => (value.trim() === '' ? null : Number(value))

function setChart(song: DraftSong, diff: Difficulty, value: string) {
  if (typeof song.charts !== 'object' || song.charts === null) song.charts = {}
  song.charts[diff] = parseNumber(value)
}

const chartValue = (song: DraftSong, diff: Difficulty) =>
  typeof song.charts === 'object' && song.charts !== null ? numberText(song.charts[diff]) : ''

const draftAlbums = computed(() => {
  const byCode = new Map<string, string>()
  for (const song of draft.songs) {
    const code = song.album?.code
    if (typeof code === 'string' && code && !byCode.has(code))
      byCode.set(code, text(song.album?.name))
  }
  return [...byCode].map(([code, name]) => ({ code, name }))
})

const draftTags = computed(() =>
  [...new Set(draft.songs.flatMap((song) => strings(song.tags)))].sort((a, b) =>
    a.localeCompare(b),
  ),
)

// rows entering a brand-new album show code + name inputs instead of the select
const newAlbumRows = reactive(new Set<string>())
const NEW_ALBUM = '__new__'

function setAlbum(key: string, song: DraftSong, code: string) {
  if (code === NEW_ALBUM) {
    newAlbumRows.add(key)
    song.album = { name: '', code: '' }
    return
  }
  newAlbumRows.delete(key)
  const name = draftAlbums.value.find((album) => album.code === code)?.name ?? ''
  // Set in place: the order of the keys counts when the draft is compared with the active list.
  setAlbumField(song, 'code', code)
  setAlbumField(song, 'name', name)
}

function setAlbumField(song: DraftSong, field: 'code' | 'name', value: string) {
  if (typeof song.album !== 'object' || song.album === null) song.album = { name: '', code: '' }
  song.album[field] = value
}

const isRenamed = (baseId: string | null, title: unknown) =>
  slugify(text(title)) !== baseId && songs.songs.some((song) => song.id === baseId)

const inputBase =
  'focus rule w-full min-w-0 border bg-transparent px-1.5 py-1 text-sm hover:border-charcoal/50 dark:hover:border-cream/50'
const buttonOutline =
  'focus press rule-ink hover:bg-charcoal/6 dark:hover:bg-cream/8 shrink-0 border-[1.5px] px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40'
const buttonInk =
  'focus press border-charcoal bg-charcoal text-cream hover:bg-charcoal/85 dark:border-cream dark:bg-cream dark:text-charcoal dark:hover:bg-cream/85 shrink-0 border-[1.5px] px-4 py-2 text-sm font-semibold'
const cell = 'rule border-b px-2 py-2 align-top'
</script>

<template>
  <section class="flex flex-col" aria-label="Song list">
    <!-- toolbar: sticky so actions stay in reach on a long list -->
    <div
      class="rule-ink paper sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b-2 py-4"
      :class="draft.isDrafting && 'draft-wash -mx-3 px-3'"
    >
      <div v-if="!draft.isDrafting" class="flex min-w-0 flex-1 items-baseline gap-2 text-sm">
        <span class="shrink-0 font-bold tabular-nums">{{ songs.songs.length }} songs</span>
        <span
          class="border-charcoal/30 dark:border-cream/30 min-w-6 flex-1 -translate-y-1 border-b-2 border-dotted"
          aria-hidden="true"
        />
        <span class="shrink-0 truncate font-medium">
          <template v-if="songs.isCustom">
            custom :
            <span class="text-purple-ink dark:text-purple-night">
              {{ songs.sourceName ?? 'override.json' }}
            </span>
          </template>
          <template v-else>
            default :
            <a
              :href="bundledSongsUrl"
              target="_blank"
              class="focus text-purple-ink dark:text-purple-night underline underline-offset-3"
            >
              /songs.json
            </a>
          </template>
        </span>
      </div>
      <div v-else class="flex min-w-0 flex-1 items-baseline gap-2 text-sm">
        <span class="text-purple-ink dark:text-purple-night font-bold tracking-[0.06em] uppercase">
          Draft
        </span>
        <span v-if="draft.origin" class="truncate font-medium">from {{ draft.origin }}</span>
        <span class="ink-soft tabular-nums">
          {{ changeCount ? `${changeCount} change${changeCount === 1 ? '' : 's'}` : 'no changes' }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <!-- input stays in the tab order; the label is the visible button -->
        <label
          :class="[
            buttonOutline,
            'focus-within:outline-charcoal dark:focus-within:outline-cream flex cursor-pointer items-center gap-2 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2',
          ]"
        >
          <div class="i-ph-upload-simple" />
          Import
          <input type="file" accept=".json,application/json" class="sr-only" @change="onImport" />
        </label>

        <template v-if="!draft.isDrafting">
          <button
            type="button"
            :class="[buttonOutline, 'flex items-center gap-2']"
            @click="download(toSongsJson(songs.songs))"
          >
            <div class="i-ph-download-simple" />
            Export
          </button>
          <button
            type="button"
            :class="[buttonOutline, 'flex items-center gap-2']"
            @click="startEdit"
          >
            <div class="i-ph-pencil-simple" />
            Edit
          </button>
          <button
            type="button"
            :class="buttonOutline"
            :disabled="!songs.isCustom"
            @click="resetToBundled"
          >
            Reset
          </button>
        </template>
        <template v-else>
          <button
            type="button"
            :class="[buttonOutline, 'flex items-center gap-2']"
            @click="addRows"
          >
            <div class="i-ph-plus" />
            Add rows
          </button>
          <button type="button" :class="buttonOutline" @click="discard">Discard</button>
          <button type="button" :class="buttonInk" @click="applyDraft">Apply</button>
        </template>
      </div>
    </div>

    <p
      v-if="notice"
      role="alert"
      class="border-coral ink bg-coral/12 mt-4 border-[1.5px] px-4 py-3 text-sm"
    >
      {{ notice }}
    </p>

    <div class="mt-2 overflow-x-auto">
      <table class="w-full border-collapse text-left text-sm tabular-nums">
        <thead>
          <tr class="rule-ink border-b-2 text-[0.75rem] font-bold tracking-[0.06em] uppercase">
            <th scope="col" class="w-16 px-2 py-2">#</th>
            <th scope="col" class="min-w-48 px-2 py-2">Title</th>
            <th scope="col" class="min-w-40 px-2 py-2">Artists</th>
            <th scope="col" class="min-w-32 px-2 py-2">Album</th>
            <th scope="col" class="px-2 py-2">Access</th>
            <th
              v-for="d in DifficultyList"
              :key="d"
              scope="col"
              class="w-16 px-2 py-2"
              :class="difficultyClasses[d].text"
            >
              {{ d }}
            </th>
            <th scope="col" class="min-w-36 px-2 py-2">Tags</th>
            <th v-if="draft.isDrafting" scope="col" class="w-10 px-2 py-2">
              <span class="sr-only">Delete</span>
            </th>
          </tr>
        </thead>

        <!-- read-only -->
        <tbody v-if="!draft.isDrafting">
          <tr v-for="song in sortedSongs" :key="song.id">
            <td :class="[cell, 'ink-soft']">{{ song.sortNumber }}</td>
            <td :class="[cell, 'font-bold']">{{ song.title }}</td>
            <td :class="[cell, 'ink-soft']">{{ song.artists.join(', ') }}</td>
            <td
              :class="[cell, 'text-purple-ink dark:text-purple-night font-bold']"
              :title="song.album.name"
            >
              {{ song.album.code }}
            </td>
            <td
              :class="[
                cell,
                'text-[0.8125rem] font-semibold uppercase',
                song.access === 'paid' ? 'text-coral-ink dark:text-coral' : 'ink-soft',
              ]"
            >
              {{ song.access }}
            </td>
            <td v-for="d in DifficultyList" :key="d" :class="[cell, 'font-bold']">
              {{ song.charts[d] }}
            </td>
            <td :class="[cell, 'ink-soft']">{{ song.tags.join(', ') }}</td>
          </tr>
        </tbody>

        <!-- draft -->
        <tbody v-else>
          <tr
            v-for="(row, i) in draft.rows"
            :key="row.key"
            :class="invalidRow === i && 'bg-coral/12'"
            :aria-invalid="invalidRow === i || undefined"
          >
            <td :class="cell">
              <input
                :class="inputBase"
                type="number"
                :aria-label="`Song ${i + 1} sort number`"
                :value="numberText(row.song.sortNumber)"
                @input="
                  row.song.sortNumber = parseNumber(($event.target as HTMLInputElement).value)
                "
              />
            </td>
            <td :class="cell">
              <input
                :class="[inputBase, 'font-bold']"
                :aria-label="`Song ${i + 1} title`"
                :value="text(row.song.title)"
                @input="row.song.title = ($event.target as HTMLInputElement).value"
              />
              <p
                v-if="isRenamed(row.baseId, row.song.title)"
                class="text-coral-ink dark:text-coral mt-1 text-xs"
              >
                Renaming changes this song's ID.
              </p>
            </td>
            <td :class="cell">
              <input
                :class="inputBase"
                :aria-label="`Song ${i + 1} artists, comma separated`"
                :value="listText(row.song.artists)"
                @change="row.song.artists = parseList(($event.target as HTMLInputElement).value)"
              />
            </td>
            <td :class="cell">
              <div v-if="newAlbumRows.has(row.key)" class="flex flex-col gap-1">
                <input
                  :class="inputBase"
                  placeholder="code"
                  :aria-label="`Song ${i + 1} new album code`"
                  :value="text(row.song.album?.code)"
                  @input="
                    setAlbumField(row.song, 'code', ($event.target as HTMLInputElement).value)
                  "
                />
                <input
                  :class="inputBase"
                  placeholder="name"
                  :aria-label="`Song ${i + 1} new album name`"
                  :value="text(row.song.album?.name)"
                  @input="
                    setAlbumField(row.song, 'name', ($event.target as HTMLInputElement).value)
                  "
                />
              </div>
              <select
                v-else
                :class="[inputBase, 'paper']"
                :aria-label="`Song ${i + 1} album`"
                :value="text(row.song.album?.code)"
                @change="setAlbum(row.key, row.song, ($event.target as HTMLSelectElement).value)"
              >
                <option value="" disabled>choose</option>
                <option v-for="album in draftAlbums" :key="album.code" :value="album.code">
                  {{ album.code }}
                </option>
                <option :value="NEW_ALBUM">new album…</option>
              </select>
            </td>
            <td :class="cell">
              <button
                type="button"
                class="focus press w-14 border px-2 py-1 text-[0.8125rem] transition-colors duration-150"
                :class="
                  row.song.access === 'paid'
                    ? 'border-coral bg-coral text-black'
                    : 'rule hover:bg-charcoal/6 dark:hover:bg-cream/8'
                "
                :aria-label="`Song ${i + 1} access: ${text(row.song.access) || 'not set'}, toggle`"
                @click="row.song.access = row.song.access === 'free' ? 'paid' : 'free'"
              >
                {{ text(row.song.access).toUpperCase() || '—' }}
              </button>
            </td>
            <td v-for="d in DifficultyList" :key="d" :class="cell">
              <input
                :class="inputBase"
                type="number"
                min="1"
                max="19"
                :aria-label="`Song ${i + 1} ${d} rating`"
                :value="chartValue(row.song, d)"
                @input="setChart(row.song, d, ($event.target as HTMLInputElement).value)"
              />
            </td>
            <td :class="cell">
              <input
                :class="inputBase"
                list="song-tag-options"
                :aria-label="`Song ${i + 1} tags, comma separated`"
                :value="listText(row.song.tags)"
                @change="row.song.tags = parseList(($event.target as HTMLInputElement).value)"
              />
            </td>
            <td :class="cell">
              <button
                type="button"
                class="focus press ink-soft hover:text-coral-ink dark:hover:text-coral p-1.5"
                :aria-label="`Delete song ${i + 1}`"
                @click="deleteRow(row.key)"
              >
                <div class="i-ph-trash" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <datalist id="song-tag-options">
        <option v-for="tag in draftTags" :key="tag" :value="tag" />
      </datalist>
    </div>

    <!-- review before Apply -->
    <dialog
      ref="reviewDialog"
      class="paper ink rule-ink m-auto w-[min(48rem,calc(100vw-2rem))] border-2 p-0"
      aria-labelledby="review-heading"
      @close="review = null"
    >
      <div v-if="review" class="flex max-h-[85dvh] flex-col">
        <div class="rule-ink border-b-2 px-6 pt-5 pb-4">
          <h3 id="review-heading" class="text-lg font-bold">Review changes</h3>
          <p class="ink-soft mt-0.5 text-sm">
            Applying replaces the active song list in every open window.
          </p>
        </div>

        <div class="flex flex-col gap-5 overflow-y-auto px-6 py-5">
          <div class="grid grid-cols-3 gap-4 text-sm">
            <section
              v-for="[label, list] in [
                ['Added', review.added],
                ['Changed', review.changed],
                ['Removed', review.removed],
              ] as const"
              :key="label"
            >
              <h4 class="rule border-b pb-1 text-[0.75rem] font-bold tracking-[0.06em] uppercase">
                {{ label }} <span class="ink-soft tabular-nums">{{ list.length }}</span>
              </h4>
              <ul class="mt-2 flex flex-col gap-1">
                <li v-for="song in list" :key="song.id" class="truncate">{{ song.title }}</li>
                <li v-if="!list.length" class="ink-soft">none</li>
              </ul>
            </section>
          </div>

          <div>
            <h4 class="text-[0.75rem] font-bold tracking-[0.06em] uppercase">songs.json</h4>
            <pre class="rule mt-2 max-h-64 overflow-auto border p-3 text-xs leading-relaxed">{{
              reviewJson
            }}</pre>
            <p class="ink-soft mt-2 text-xs">Use bun run format before committing an export.</p>
          </div>
        </div>

        <div class="rule-ink flex flex-wrap justify-end gap-2 border-t-2 px-6 py-4">
          <button
            type="button"
            :class="[buttonOutline, 'mr-auto flex items-center gap-2']"
            @click="download(reviewJson)"
          >
            <div class="i-ph-download-simple" />
            Export
          </button>
          <button type="button" :class="buttonOutline" @click="reviewDialog?.close()">
            Cancel
          </button>
          <button type="button" :class="buttonInk" @click="confirmApply">Apply</button>
        </div>
      </div>
    </dialog>
  </section>
</template>
