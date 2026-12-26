<template>
  <div class="dp-wrapper mfs-flex mfs-flex-col mfs-gap-1-5 mfs-w-full" :class="{ 'dp-wrapper--error': !!error, 'dp-wrapper--disabled mfs-disabled': disabled }">
    <label v-if="label" class="dp-label mfs-text mfs-text-sm mfs-font-semibold mfs-flex mfs-items-center mfs-gap-1">
      {{ label }}
      <span v-if="required" class="dp-required mfs-text-danger">*</span>
    </label>

    <div class="dp-container mfs-relative">
      <button
        ref="triggerRef"
        type="button"
        class="dp-trigger mfs-surface mfs-rounded mfs-shadow-inset mfs-w-full mfs-flex mfs-items-center mfs-gap-2-5 mfs-text-left mfs-cursor-pointer"
        :disabled="disabled"
        :aria-expanded="isOpen"
        :aria-invalid="!!error"
        @click="isOpen = !isOpen"
      >
        <svg v-if="timeOnly" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dp-icon mfs-text-muted mfs-shrink-0">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dp-icon mfs-text-muted mfs-shrink-0">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <span class="dp-value" :class="{ 'dp-value--placeholder mfs-text-muted': !formattedValue }">
          {{ formattedValue || resolvedPlaceholder }}
        </span>
      </button>

      <Teleport to="body">
        <Transition name="dp-pop">
          <div v-if="isOpen" ref="overlayRef" :style="overlayStyle" class="dp-popover mfs-surface mfs-overlay mfs-rounded mfs-blur mfs-shadow mfs-p-3 mfs-flex mfs-flex-col mfs-gap-2" role="dialog" :aria-label="timeOnly ? 'Time picker' : showTime ? 'Date and time picker' : 'Calendar'">
          <template v-if="!timeOnly">
            <div class="dp-header mfs-flex mfs-items-center mfs-justify-between">
              <button type="button" class="dp-nav mfs-surface-subtle mfs-rounded-md mfs-interactive mfs-inline-flex mfs-items-center mfs-justify-center mfs-border-none mfs-text" aria-label="Previous month" @click="shiftMonth(-1)">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span class="dp-month-year mfs-font-bold mfs-text">{{ monthLabel }} {{ viewYear }}</span>
              <button type="button" class="dp-nav mfs-surface-subtle mfs-rounded-md mfs-interactive mfs-inline-flex mfs-items-center mfs-justify-center mfs-border-none mfs-text" aria-label="Next month" @click="shiftMonth(1)">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>

            <div class="dp-weekdays">
              <span v-for="d in weekdays" :key="d" class="dp-weekday mfs-text-center mfs-text-xs mfs-font-semibold mfs-text-muted mfs-py-1">{{ d }}</span>
            </div>

            <Transition name="dp-fade" mode="out-in">
              <div :key="`${viewYear}-${viewMonth}`" class="dp-grid">
                <button
                  v-for="cell in calendarCells"
                  :key="cell.key"
                  type="button"
                  class="dp-day mfs-border-none mfs-bg-transparent mfs-text mfs-font-medium mfs-cursor-pointer"
                  :class="{
                    'dp-day--muted': !cell.inMonth,
                    'dp-day--selected': isDaySelected(cell.date),
                    'dp-day--in-range': isInRange(cell.date),
                    'dp-day--today': isSameDay(cell.date, today)
                  }"
                  :disabled="isDisabledDay(cell.date)"
                  @click="selectDate(cell.date)"
                >
                  {{ cell.date.getDate() }}
                </button>
              </div>
            </Transition>
          </template>

          <div v-if="showTime || timeOnly" class="dp-time mfs-flex mfs-flex-col mfs-gap-2" :class="{ 'mfs-border-t mfs-pt-2': !timeOnly }">
            <div class="dp-time-row mfs-flex mfs-items-center mfs-justify-center mfs-gap-2">
              <div class="dp-time-col mfs-flex mfs-flex-col mfs-items-center mfs-gap-1">
                <button type="button" class="dp-time-btn mfs-surface-subtle mfs-rounded-sm mfs-interactive mfs-inline-flex mfs-items-center mfs-justify-center mfs-border-none mfs-text mfs-cursor-pointer" aria-label="Increment hour" @click="shiftHour(1)">+</button>
                <span class="dp-time-val mfs-font-mono mfs-font-bold mfs-text" data-testid="dp-hour">{{ String(displayHour).padStart(2, '0') }}</span>
                <button type="button" class="dp-time-btn mfs-surface-subtle mfs-rounded-sm mfs-interactive mfs-inline-flex mfs-items-center mfs-justify-center mfs-border-none mfs-text mfs-cursor-pointer" aria-label="Decrement hour" @click="shiftHour(-1)">-</button>
              </div>

              <span class="dp-time-sep mfs-font-bold mfs-text-muted">:</span>

              <div class="dp-time-col mfs-flex mfs-flex-col mfs-items-center mfs-gap-1">
                <button type="button" class="dp-time-btn mfs-surface-subtle mfs-rounded-sm mfs-interactive mfs-inline-flex mfs-items-center mfs-justify-center mfs-border-none mfs-text mfs-cursor-pointer" aria-label="Increment minute" @click="shiftMinute(1)">+</button>
                <span class="dp-time-val mfs-font-mono mfs-font-bold mfs-text" data-testid="dp-minute">{{ String(minutes).padStart(2, '0') }}</span>
                <button type="button" class="dp-time-btn mfs-surface-subtle mfs-rounded-sm mfs-interactive mfs-inline-flex mfs-items-center mfs-justify-center mfs-border-none mfs-text mfs-cursor-pointer" aria-label="Decrement minute" @click="shiftMinute(-1)">-</button>
              </div>

              <template v-if="showSeconds">
                <span class="dp-time-sep mfs-font-bold mfs-text-muted">:</span>
                <div class="dp-time-col mfs-flex mfs-flex-col mfs-items-center mfs-gap-1">
                  <button type="button" class="dp-time-btn mfs-surface-subtle mfs-rounded-sm mfs-interactive mfs-inline-flex mfs-items-center mfs-justify-center mfs-border-none mfs-text mfs-cursor-pointer" aria-label="Increment second" @click="shiftSecond(1)">+</button>
                  <span class="dp-time-val mfs-font-mono mfs-font-bold mfs-text" data-testid="dp-second">{{ String(seconds).padStart(2, '0') }}</span>
                  <button type="button" class="dp-time-btn mfs-surface-subtle mfs-rounded-sm mfs-interactive mfs-inline-flex mfs-items-center mfs-justify-center mfs-border-none mfs-text mfs-cursor-pointer" aria-label="Decrement second" @click="shiftSecond(-1)">-</button>
                </div>
              </template>

              <div v-if="hourFormat === '12'" class="dp-period mfs-flex mfs-flex-col mfs-gap-1">
                <button
                  type="button"
                  class="dp-period-btn mfs-surface-subtle mfs-rounded-sm mfs-border-none mfs-text-xs mfs-font-semibold mfs-cursor-pointer"
                  :class="{ 'dp-period-btn--active': period === 'AM' }"
                  @click="setPeriod('AM')"
                >AM</button>
                <button
                  type="button"
                  class="dp-period-btn mfs-surface-subtle mfs-rounded-sm mfs-border-none mfs-text-xs mfs-font-semibold mfs-cursor-pointer"
                  :class="{ 'dp-period-btn--active': period === 'PM' }"
                  @click="setPeriod('PM')"
                >PM</button>
              </div>
            </div>

            <div class="dp-time-actions mfs-flex mfs-items-center mfs-justify-between mfs-gap-2 mfs-pt-1">
              <button type="button" class="dp-action-btn mfs-surface-subtle mfs-rounded-sm mfs-interactive mfs-border-none mfs-text-xs mfs-font-semibold mfs-px-2 mfs-py-1 mfs-cursor-pointer mfs-text" @click="selectNow">Now</button>
              <button type="button" class="dp-done-btn mfs-rounded-sm mfs-border-none mfs-text-xs mfs-font-semibold mfs-px-3 mfs-py-1 mfs-cursor-pointer" @click="closePopover">Done</button>
            </div>
          </div>
          </div>
        </Transition>
      </Teleport>
    </div>

    <p v-if="error" class="dp-msg dp-msg--error mfs-text-danger mfs-font-medium mfs-m-0">{{ error }}</p>
    <p v-else-if="hint" class="dp-msg mfs-caption mfs-m-0">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useFloatingOverlay } from '../composables/useFloatingOverlay'

type DateInput = Date | string

const props = withDefaults(
  defineProps<{
    modelValue?: DateInput | [DateInput, DateInput] | null
    range?: boolean
    min?: DateInput
    max?: DateInput
    label?: string
    placeholder?: string
    hint?: string
    error?: string
    required?: boolean
    disabled?: boolean
    showTime?: boolean
    timeOnly?: boolean
    hourFormat?: '24' | '12'
    showSeconds?: boolean
    minuteStep?: number
  }>(),
  {
    modelValue: null,
    range: false,
    required: false,
    disabled: false,
    showTime: false,
    timeOnly: false,
    hourFormat: '24',
    showSeconds: false,
    minuteStep: 1
  }
)

const resolvedPlaceholder = computed(
  () => props.placeholder ?? (props.timeOnly ? 'Select time' : props.showTime ? 'Select date & time' : 'Select date')
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: Date | [Date, Date] | null): void
  (e: 'change', value: Date | [Date, Date] | null): void
}>()

const triggerRef = ref<HTMLElement | null>(null)
const overlayRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const { overlayStyle, containsTarget } = useFloatingOverlay(triggerRef, overlayRef, isOpen, { offset: 8 })
const today = new Date()

const toDayOnly = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate())

const toDate = (v?: DateInput | null): Date | null => {
  if (!v) return null
  const d = v instanceof Date ? new Date(v.getTime()) : new Date(v)
  if (Number.isNaN(d.getTime())) return null
  return props.showTime || props.timeOnly ? d : toDayOnly(d)
}

const hours = ref(0)
const minutes = ref(0)
const seconds = ref(0)

const period = computed<'AM' | 'PM'>(() => (hours.value >= 12 ? 'PM' : 'AM'))
const displayHour = computed(() => (props.hourFormat === '12' ? hours.value % 12 || 12 : hours.value))

watch(
  () => props.modelValue,
  (val) => {
    const raw = Array.isArray(val) ? val[0] : val
    const parsed = raw ? (raw instanceof Date ? new Date(raw.getTime()) : new Date(raw)) : null
    if (parsed && !Number.isNaN(parsed.getTime())) {
      hours.value = parsed.getHours()
      minutes.value = parsed.getMinutes()
      seconds.value = parsed.getSeconds()
    }
  },
  { immediate: true }
)

const applyTime = (d: Date): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), hours.value, minutes.value, seconds.value, 0)

const initialRef = computed(() => {
  if (Array.isArray(props.modelValue)) return toDate(props.modelValue[0]) || today
  return toDate(props.modelValue) || today
})

const viewYear = ref(initialRef.value.getFullYear())
const viewMonth = ref(initialRef.value.getMonth())
const rangeStart = ref<Date | null>(null)

const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthLabel = computed(() => months[viewMonth.value])

const shiftMonth = (delta: number) => {
  const next = new Date(viewYear.value, viewMonth.value + delta, 1)
  viewYear.value = next.getFullYear()
  viewMonth.value = next.getMonth()
}

const calendarCells = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1)
  const startOffset = firstDay.getDay()
  const cells: { key: string; date: Date; inMonth: boolean }[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(viewYear.value, viewMonth.value, 1 - startOffset + i)
    cells.push({
      key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
      date: d,
      inMonth: d.getMonth() === viewMonth.value
    })
  }
  return cells
})

const isSameDay = (a: Date | null, b: Date | null) =>
  Boolean(a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate())

const minDate = computed(() => {
  const d = toDate(props.min)
  return d ? toDayOnly(d) : null
})
const maxDate = computed(() => {
  const d = toDate(props.max)
  return d ? toDayOnly(d) : null
})

const isDisabledDay = (d: Date) => {
  if (minDate.value && d < minDate.value) return true
  if (maxDate.value && d > maxDate.value) return true
  return false
}

const selectedSingle = computed(() => (!props.range && !Array.isArray(props.modelValue) ? toDate(props.modelValue) : null))
const selectedRange = computed<[Date | null, Date | null]>(() => {
  if (!props.range) return [null, null]
  if (rangeStart.value) return [rangeStart.value, null]
  if (Array.isArray(props.modelValue)) return [toDate(props.modelValue[0]), toDate(props.modelValue[1])]
  return [null, null]
})

const isDaySelected = (d: Date) => {
  if (!props.range) return isSameDay(d, selectedSingle.value)
  const [s, e] = selectedRange.value
  return isSameDay(d, s) || isSameDay(d, e)
}

const isInRange = (d: Date) => {
  if (!props.range) return false
  const [s, e] = selectedRange.value
  const sd = s ? toDayOnly(s) : null
  const ed = e ? toDayOnly(e) : null
  return Boolean(sd && ed && d > sd && d < ed)
}

const fmtDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const fmtTime = (d: Date) => {
  const hh = props.hourFormat === '12' ? String(d.getHours() % 12 || 12).padStart(2, '0') : String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const ss = props.showSeconds ? `:${String(d.getSeconds()).padStart(2, '0')}` : ''
  const suffix = props.hourFormat === '12' ? ` ${d.getHours() >= 12 ? 'PM' : 'AM'}` : ''
  return `${hh}:${mm}${ss}${suffix}`
}

const fmt = (d: Date | null) => {
  if (!d) return ''
  if (props.timeOnly) return fmtTime(d)
  if (props.showTime) return `${fmtDate(d)} ${fmtTime(d)}`
  return fmtDate(d)
}

const formattedValue = computed(() => {
  if (!props.range) return fmt(selectedSingle.value)
  if (Array.isArray(props.modelValue)) {
    const s = fmt(toDate(props.modelValue[0]))
    const e = fmt(toDate(props.modelValue[1]))
    return s && e ? `${s} – ${e}` : s
  }
  return ''
})

const emitTimeChange = () => {
  if (props.timeOnly) {
    const base = selectedSingle.value || toDayOnly(new Date())
    const next = applyTime(base)
    emit('update:modelValue', next)
    emit('change', next)
    return
  }
  if (!props.range) {
    if (selectedSingle.value) {
      const next = applyTime(selectedSingle.value)
      emit('update:modelValue', next)
      emit('change', next)
    }
    return
  }
  if (Array.isArray(props.modelValue) && !rangeStart.value) {
    const s = toDate(props.modelValue[0])
    const e = toDate(props.modelValue[1])
    if (s && e) {
      const pair: [Date, Date] = [applyTime(s), applyTime(e)]
      emit('update:modelValue', pair)
      emit('change', pair)
    }
  }
}

const shiftHour = (delta: number) => {
  hours.value = (hours.value + delta + 24) % 24
  emitTimeChange()
}

const shiftMinute = (delta: number) => {
  const step = Math.max(1, props.minuteStep || 1)
  minutes.value = (minutes.value + delta * step + 60) % 60
  emitTimeChange()
}

const shiftSecond = (delta: number) => {
  seconds.value = (seconds.value + delta + 60) % 60
  emitTimeChange()
}

const setPeriod = (p: 'AM' | 'PM') => {
  if (p === 'AM' && hours.value >= 12) {
    hours.value -= 12
    emitTimeChange()
  } else if (p === 'PM' && hours.value < 12) {
    hours.value += 12
    emitTimeChange()
  }
}

const selectNow = () => {
  const now = new Date()
  hours.value = now.getHours()
  minutes.value = now.getMinutes()
  seconds.value = props.showSeconds ? now.getSeconds() : 0
  viewYear.value = now.getFullYear()
  viewMonth.value = now.getMonth()
  if (!props.range) {
    const base = props.timeOnly ? selectedSingle.value || toDayOnly(now) : now
    const next = applyTime(base)
    emit('update:modelValue', next)
    emit('change', next)
    return
  }
  const next = applyTime(now)
  rangeStart.value = null
  emit('update:modelValue', [next, next])
  emit('change', [next, next])
}

const closePopover = () => {
  isOpen.value = false
}

const selectDate = (d: Date) => {
  if (isDisabledDay(d)) return
  if (!props.range) {
    const next = props.showTime ? applyTime(d) : d
    emit('update:modelValue', next)
    emit('change', next)
    if (!props.showTime && !props.timeOnly) isOpen.value = false
    return
  }
  if (!rangeStart.value) {
    rangeStart.value = d
  } else {
    const [s, e] = d < rangeStart.value ? [d, rangeStart.value] : [rangeStart.value, d]
    const pair: [Date, Date] = props.showTime ? [applyTime(s), applyTime(e)] : [s, e]
    rangeStart.value = null
    emit('update:modelValue', pair)
    emit('change', pair)
    if (!props.showTime && !props.timeOnly) isOpen.value = false
  }
}

const handleClickOutside = (e: MouseEvent) => {
  if (!containsTarget(e.target)) isOpen.value = false
}

const handleEscape = (e: KeyboardEvent) => {
  if (e.key === 'Escape') isOpen.value = false
}

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside)
  document.addEventListener('keydown', handleEscape)
})
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleClickOutside)
  document.removeEventListener('keydown', handleEscape)
})
</script>

<style scoped>
.dp-trigger {
  padding: 11px 14px;
  font-family: inherit;
  font-size: 0.95rem;
}

.dp-wrapper--error .dp-trigger {
  border-color: var(--danger);
}

.dp-value--placeholder {
  opacity: 0.75;
}

.dp-popover {
  z-index: 45;
  width: min(300px, 92vw);
  box-shadow: var(--clay-shadow-hover);
}

.dp-month-year {
  font-size: 0.95rem;
}

.dp-nav {
  width: 34px;
  height: 34px;
}

.dp-weekdays,
.dp-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

.dp-day {
  min-width: 36px;
  min-height: 36px;
  border-radius: var(--radius-sm, 10px);
  font-family: inherit;
  font-size: 0.85rem;
  transition: background-color 0.15s ease, transform 0.15s ease;
}

.dp-day:hover:not(:disabled) {
  background-color: var(--surface-subtle, color-mix(in srgb, var(--primary) 14%, transparent));
}

.dp-day--muted {
  color: var(--text-muted);
  opacity: 0.45;
}

.dp-day--today {
  border: 1px solid var(--primary);
}

.dp-day--in-range {
  background-color: color-mix(in srgb, var(--primary) 16%, transparent);
}

.dp-day--selected {
  background: var(--primary);
  color: var(--primary-text, #ffffff);
  font-weight: 700;
}

.dp-time-btn {
  width: 30px;
  height: 26px;
  font-size: 0.9rem;
  font-weight: 700;
}

.dp-time-val {
  min-width: 28px;
  text-align: center;
  font-size: 0.95rem;
}

.dp-period-btn {
  padding: 4px 8px;
  color: var(--text);
}

.dp-period-btn--active,
.dp-done-btn {
  background: var(--primary);
  color: var(--primary-text, #ffffff);
}

.dp-day:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.dp-msg {
  font-size: 0.8rem;
}

.dp-pop-enter-active,
.dp-pop-leave-active,
.dp-fade-enter-active,
.dp-fade-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.dp-pop-enter-from,
.dp-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.dp-fade-enter-from,
.dp-fade-leave-to {
  opacity: 0;
}

[data-theme="clay"] .dp-day--selected {
  box-shadow: 2px 4px 8px color-mix(in srgb, var(--primary) 35%, transparent);
}

[data-theme="glass"] .dp-trigger,
[data-theme="glass"] .dp-popover {
  border: 1px solid rgba(255, 255, 255, 0.25);
}

[data-theme="neo"] .dp-trigger {
  box-shadow: inset 3px 3px 6px rgba(163, 177, 198, 0.5), inset -3px -3px 6px rgba(255, 255, 255, 0.8);
}

@media (max-width: 360px) {
  .dp-day {
    min-width: 32px;
    min-height: 32px;
  }
}
</style>
