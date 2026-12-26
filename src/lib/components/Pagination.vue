<template>
  <nav class="pagination mfs-row mfs-text" aria-label="Pagination" :aria-busy="loading || undefined">
    <div class="pagination__controls">
      <button
        v-if="!isCursor || showFirstLast"
        type="button"
        class="pagination__btn pagination__btn--nav mfs-surface mfs-shadow mfs-rounded-md mfs-interactive mfs-gap-1"
        :disabled="isFirstDisabled"
        :aria-label="firstLabel || 'First page'"
        @click="handleFirst"
      >
        <slot name="first">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="11 17 6 12 11 7" />
            <polyline points="18 17 13 12 18 7" />
          </svg>
          <span v-if="firstLabel" class="pagination__nav-label">{{ firstLabel }}</span>
        </slot>
      </button>

      <button
        type="button"
        class="pagination__btn pagination__btn--nav mfs-surface mfs-shadow mfs-rounded-md mfs-interactive mfs-gap-1"
        :disabled="isPrevDisabled"
        :aria-label="prevLabel || 'Previous page'"
        @click="handlePrev"
      >
        <slot name="prev">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <span v-if="prevLabel" class="pagination__nav-label">{{ prevLabel }}</span>
        </slot>
      </button>

      <template v-if="!isCursor">
        <template v-for="(entry, idx) in pages" :key="idx">
          <span v-if="entry === 'ellipsis'" class="pagination__ellipsis mfs-text-muted" aria-hidden="true">
            &hellip;
          </span>
          <button
            v-else
            type="button"
            class="pagination__btn pagination__btn--page mfs-shadow mfs-rounded-md mfs-interactive"
            :class="entry === currentPage ? 'pagination__btn--active mfs-bg-primary' : 'mfs-surface'"
            :disabled="isDisabled"
            :aria-label="`Page ${entry}`"
            :aria-current="entry === currentPage ? 'page' : undefined"
            @click="goToPage(entry)"
          >
            {{ entry }}
          </button>
        </template>
      </template>

      <button
        type="button"
        class="pagination__btn pagination__btn--nav mfs-surface mfs-shadow mfs-rounded-md mfs-interactive mfs-gap-1"
        :disabled="isNextDisabled"
        :aria-label="nextLabel || 'Next page'"
        @click="handleNext"
      >
        <slot name="next">
          <span v-if="nextLabel" class="pagination__nav-label">{{ nextLabel }}</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </slot>
      </button>

      <button
        v-if="!isCursor || showFirstLast"
        type="button"
        class="pagination__btn pagination__btn--nav mfs-surface mfs-shadow mfs-rounded-md mfs-interactive mfs-gap-1"
        :disabled="isLastDisabled"
        :aria-label="lastLabel || 'Last page'"
        @click="handleLast"
      >
        <slot name="last">
          <span v-if="lastLabel" class="pagination__nav-label">{{ lastLabel }}</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="13 17 18 12 13 7" />
            <polyline points="6 17 11 12 6 7" />
          </svg>
        </slot>
      </button>
    </div>

    <div v-if="effectivePerPageOptions.length || (!isCursor && showJumpTo)" class="pagination__extras mfs-flex-wrap">
      <div v-if="effectivePerPageOptions.length" class="pagination__per-page">
        <span class="pagination__label mfs-text-muted">Rows</span>
        <Select
          size="sm"
          :model-value="effectivePerPage"
          :options="effectivePerPageOptions"
          :disabled="isDisabled"
          aria-label="Items per page"
          @update:model-value="handlePerPageSelect"
        />
      </div>

      <form v-if="!isCursor && showJumpTo" class="pagination__jump" @submit.prevent="handleJumpSubmit">
        <label class="pagination__label mfs-text-muted">
          Go
          <input
            v-model="jumpInput"
            type="number"
            min="1"
            :max="totalPages"
            :disabled="isDisabled"
            class="pagination__input mfs-surface mfs-rounded-md mfs-shadow-inset"
            aria-label="Jump to page"
          />
        </label>
      </form>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import Select from './Select.vue'

export type PaginationMode = 'offset' | 'cursor'
export type PaginationCursorDirection = 'first' | 'prev' | 'next' | 'last'
export interface PaginationCursorChangePayload {
  direction: PaginationCursorDirection
}

const props = withDefaults(
  defineProps<{
    modelValue?: number
    total?: number
    mode?: PaginationMode
    showFirstLast?: boolean
    hasFirst?: boolean
    hasLast?: boolean
    hasMore?: boolean
    hasPrev?: boolean
    perPage?: number
    perPageOptions?: number[]
    rowsPerPage?: number
    rowsPerPageOptions?: number[]
    firstLabel?: string
    prevLabel?: string
    nextLabel?: string
    lastLabel?: string
    showJumpTo?: boolean
    siblingCount?: number
    loading?: boolean
    disabled?: boolean
  }>(),
  {
    modelValue: 1,
    total: 0,
    mode: 'offset',
    showFirstLast: true,
    hasFirst: undefined,
    hasLast: undefined,
    hasMore: false,
    hasPrev: false,
    perPage: 10,
    perPageOptions: () => [10, 25, 50, 100],
    showJumpTo: false,
    siblingCount: 1,
    loading: false,
    disabled: false
  }
)

const isCursor = computed(() => props.mode === 'cursor')
const isDisabled = computed(() => props.disabled || props.loading)
const effectivePerPage = computed(() => Math.max(1, props.rowsPerPage ?? props.perPage))
const effectivePerPageOptions = computed(() => props.rowsPerPageOptions ?? props.perPageOptions)

const emit = defineEmits<{
  'update:modelValue': [page: number]
  'update:perPage': [perPage: number]
  'update:rowsPerPage': [rowsPerPage: number]
  change: [payload: { page: number; perPage: number }]
  first: []
  prev: []
  next: []
  last: []
  'cursor-change': [payload: PaginationCursorChangePayload]
}>()

const jumpInput = ref('')

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / effectivePerPage.value)))
const currentPage = computed(() => Math.min(Math.max(1, props.modelValue), totalPages.value))
const isFirstDisabled = computed(() =>
  isDisabled.value || (isCursor.value ? !(props.hasFirst ?? props.hasPrev) : currentPage.value <= 1)
)
const isPrevDisabled = computed(() =>
  isDisabled.value || (isCursor.value ? !props.hasPrev : currentPage.value <= 1)
)
const isNextDisabled = computed(() =>
  isDisabled.value || (isCursor.value ? !props.hasMore : currentPage.value >= totalPages.value)
)
const isLastDisabled = computed(() =>
  isDisabled.value || (isCursor.value ? !(props.hasLast ?? props.hasMore) : currentPage.value >= totalPages.value)
)

const pages = computed<(number | 'ellipsis')[]>(() => {
  const total = totalPages.value
  const current = currentPage.value
  const siblings = props.siblingCount
  const totalNumbers = siblings * 2 + 5

  if (total <= totalNumbers) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const leftSibling = Math.max(current - siblings, 1)
  const rightSibling = Math.min(current + siblings, total)
  const showLeftEllipsis = leftSibling > 2
  const showRightEllipsis = rightSibling < total - 1

  const result: (number | 'ellipsis')[] = [1]

  if (showLeftEllipsis) {
    result.push('ellipsis')
  } else {
    for (let i = 2; i < leftSibling; i++) result.push(i)
  }

  for (let i = Math.max(2, leftSibling); i <= Math.min(total - 1, rightSibling); i++) {
    result.push(i)
  }

  if (showRightEllipsis) {
    result.push('ellipsis')
  } else {
    for (let i = rightSibling + 1; i < total; i++) result.push(i)
  }

  if (total > 1) result.push(total)
  return result
})

const goToPage = (page: number) => {
  if (isDisabled.value) return
  const clamped = Math.min(Math.max(1, page), totalPages.value)
  if (clamped === currentPage.value) return
  emit('update:modelValue', clamped)
  emit('change', { page: clamped, perPage: effectivePerPage.value })
}

const handleFirst = () => {
  if (isFirstDisabled.value) return
  if (isCursor.value) {
    emit('first')
    emit('cursor-change', { direction: 'first' })
    return
  }
  goToPage(1)
}

const handlePrev = () => {
  if (isPrevDisabled.value) return
  if (isCursor.value) {
    emit('prev')
    emit('cursor-change', { direction: 'prev' })
    return
  }
  goToPage(currentPage.value - 1)
}

const handleNext = () => {
  if (isNextDisabled.value) return
  if (isCursor.value) {
    emit('next')
    emit('cursor-change', { direction: 'next' })
    return
  }
  goToPage(currentPage.value + 1)
}

const handleLast = () => {
  if (isLastDisabled.value) return
  if (isCursor.value) {
    emit('last')
    emit('cursor-change', { direction: 'last' })
    return
  }
  goToPage(totalPages.value)
}

const handlePerPageSelect = (val: string | number | null) => {
  if (isDisabled.value || val === null || val === '') return
  const nextPerPage = Number(val)
  if (Number.isNaN(nextPerPage) || nextPerPage <= 0) return
  emit('update:perPage', nextPerPage)
  emit('update:rowsPerPage', nextPerPage)
  if (isCursor.value) {
    emit('change', { page: currentPage.value, perPage: nextPerPage })
    return
  }
  const nextTotalPages = Math.max(1, Math.ceil(props.total / Math.max(1, nextPerPage)))
  const nextPage = Math.min(currentPage.value, nextTotalPages)
  if (nextPage !== currentPage.value) {
    emit('update:modelValue', nextPage)
  }
  emit('change', { page: nextPage, perPage: nextPerPage })
}

const handleJumpSubmit = () => {
  if (isDisabled.value) return
  const parsed = Number.parseInt(jumpInput.value, 10)
  if (!Number.isNaN(parsed)) {
    goToPage(parsed)
  }
  jumpInput.value = ''
}
</script>

<style scoped>
.pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--text);
}

.pagination__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.pagination__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 38px;
  height: 38px;
  padding: 0 10px;
  border-radius: var(--radius-md, 12px);
  border: var(--border-width, 1px) solid var(--border, transparent);
  background-color: var(--surface);
  color: var(--text);
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  box-shadow: var(--clay-shadow);
  backdrop-filter: var(--backdrop-blur, none);
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease, opacity 0.18s ease;
  user-select: none;
}

.pagination__btn:hover:not(:disabled):not(.pagination__btn--active) {
  background-color: var(--surface-subtle);
  transform: translateY(-1px);
}

.pagination__btn:active:not(:disabled) {
  box-shadow: var(--clay-shadow-active);
  transform: scale(0.96);
}

.pagination__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pagination__btn--active {
  background: var(--primary);
  color: var(--primary-text, #ffffff);
  box-shadow: var(--clay-shadow-active);
}

.pagination__ellipsis {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  color: var(--text-muted);
  font-weight: 600;
  user-select: none;
}

.pagination__extras {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination__per-page,
.pagination__jump {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.pagination__label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  color: var(--text-muted);
  font-weight: 500;
}

.pagination__input {
  height: 36px;
  padding: 0 10px;
  border-radius: var(--radius-md, 12px);
  border: var(--border-width, 1px) solid var(--border, transparent);
  background-color: var(--surface);
  color: var(--text);
  font-family: inherit;
  font-size: 0.88rem;
  box-shadow: var(--input-shadow);
  outline: none;
  width: 64px;
  text-align: center;
}

[data-theme="neo"] .pagination__btn--active {
  box-shadow: var(--clay-shadow);
}

@media (max-width: 640px) {
  .pagination {
    justify-content: center;
  }

  .pagination__btn {
    min-width: 36px;
    height: 36px;
    padding: 0 8px;
  }
}
</style>
