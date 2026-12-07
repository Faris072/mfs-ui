<template>
  <span
    class="mfs-loader mfs-row mfs-items-center mfs-justify-center mfs-gap-2"
    :class="[`mfs-loader--${variant}`]"
    role="status"
    :aria-label="label || 'Loading'"
  >
    <span
      class="mfs-loader__shape"
      :class="`mfs-loader__shape--${type}`"
      :style="{ '--loader-size': resolvedSize }"
      aria-hidden="true"
    >
      <span
        v-for="i in partCount"
        :key="i"
        class="mfs-loader__part"
      />
    </span>
    <span v-if="label" class="mfs-loader__label mfs-caption mfs-text-muted">
      {{ label }}
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export type LoaderType =
  | 'dots'
  | 'bars'
  | 'pulse'
  | 'ring'
  | 'dual-ring'
  | 'bounce'
  | 'wave'
  | 'orbit'
  | 'grid'
  | 'ripple'
  | 'square-spin'
  | 'cube'
  | 'dots-circle'
  | 'newton'
  | 'dash'
  | 'diamond'
  | 'hourglass'

const props = withDefaults(
  defineProps<{
    type?: LoaderType
    size?: 'sm' | 'md' | 'lg' | number
    variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
    label?: string
  }>(),
  {
    type: 'dots',
    size: 'md',
    variant: 'primary',
    label: undefined
  }
)

const sizeMap: Record<'sm' | 'md' | 'lg', string> = {
  sm: '20px',
  md: '32px',
  lg: '48px'
}

const partCountMap: Record<LoaderType, number> = {
  dots: 3,
  bars: 4,
  pulse: 2,
  ring: 0,
  'dual-ring': 2,
  bounce: 3,
  wave: 5,
  orbit: 2,
  grid: 9,
  ripple: 3,
  'square-spin': 1,
  cube: 2,
  'dots-circle': 8,
  newton: 4,
  dash: 1,
  diamond: 4,
  hourglass: 1
}

const resolvedSize = computed(() =>
  typeof props.size === 'number' ? `${props.size}px` : sizeMap[props.size]
)

const partCount = computed(() => partCountMap[props.type])
</script>

<style scoped>
.mfs-loader {
  --loader-color: var(--primary);
  --loader-track: var(--surface-subtle, var(--border, rgba(148, 163, 184, 0.25)));
  display: inline-flex;
  flex-wrap: wrap;
}

.mfs-loader--primary { --loader-color: var(--primary); }
.mfs-loader--secondary { --loader-color: var(--secondary); }
.mfs-loader--success { --loader-color: var(--success); }
.mfs-loader--warning { --loader-color: var(--warning); }
.mfs-loader--danger { --loader-color: var(--danger); }

.mfs-loader__shape {
  width: var(--loader-size);
  height: var(--loader-size);
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.mfs-loader__label {
  font-weight: 600;
}

/* 1. Dots */
.mfs-loader__shape--dots {
  gap: calc(var(--loader-size) * 0.14);
}
.mfs-loader__shape--dots .mfs-loader__part {
  width: calc(var(--loader-size) * 0.24);
  height: calc(var(--loader-size) * 0.24);
  border-radius: 50%;
  background: var(--loader-color);
  animation: mfs-loader-dots 1.2s ease-in-out infinite;
}
.mfs-loader__shape--dots .mfs-loader__part:nth-child(1) { animation-delay: -0.32s; }
.mfs-loader__shape--dots .mfs-loader__part:nth-child(2) { animation-delay: -0.16s; }

/* 2. Bars */
.mfs-loader__shape--bars {
  gap: calc(var(--loader-size) * 0.1);
}
.mfs-loader__shape--bars .mfs-loader__part {
  width: calc(var(--loader-size) * 0.15);
  height: 80%;
  border-radius: 999px;
  background: var(--loader-color);
  animation: mfs-loader-bars 1s ease-in-out infinite;
}
.mfs-loader__shape--bars .mfs-loader__part:nth-child(1) { animation-delay: -0.36s; }
.mfs-loader__shape--bars .mfs-loader__part:nth-child(2) { animation-delay: -0.24s; }
.mfs-loader__shape--bars .mfs-loader__part:nth-child(3) { animation-delay: -0.12s; }

/* 3. Pulse */
.mfs-loader__shape--pulse .mfs-loader__part {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: max(2px, calc(var(--loader-size) * 0.08)) solid var(--loader-color);
  opacity: 0;
  animation: mfs-loader-pulse 1.5s cubic-bezier(0.2, 0.6, 0.3, 1) infinite;
}
.mfs-loader__shape--pulse .mfs-loader__part:nth-child(2) {
  animation-delay: -0.75s;
}

/* 4. Ring */
.mfs-loader__shape--ring {
  border-radius: 50%;
  border: max(2px, calc(var(--loader-size) * 0.12)) solid var(--loader-track);
  border-top-color: var(--loader-color);
  animation: mfs-loader-spin 0.85s linear infinite;
}

/* 5. Dual Ring */
.mfs-loader__shape--dual-ring .mfs-loader__part {
  position: absolute;
  border-radius: 50%;
  border: max(2px, calc(var(--loader-size) * 0.1)) solid transparent;
}
.mfs-loader__shape--dual-ring .mfs-loader__part:nth-child(1) {
  inset: 0;
  border-top-color: var(--loader-color);
  border-bottom-color: var(--loader-color);
  animation: mfs-loader-spin 1.1s linear infinite;
}
.mfs-loader__shape--dual-ring .mfs-loader__part:nth-child(2) {
  inset: calc(var(--loader-size) * 0.18);
  border-left-color: var(--loader-color);
  border-right-color: var(--loader-color);
  opacity: 0.75;
  animation: mfs-loader-spin 0.8s linear infinite reverse;
}

/* 6. Bounce */
.mfs-loader__shape--bounce {
  gap: calc(var(--loader-size) * 0.14);
}
.mfs-loader__shape--bounce .mfs-loader__part {
  width: calc(var(--loader-size) * 0.24);
  height: calc(var(--loader-size) * 0.24);
  border-radius: 50%;
  background: var(--loader-color);
  animation: mfs-loader-bounce 0.9s ease-in-out infinite;
}
.mfs-loader__shape--bounce .mfs-loader__part:nth-child(1) { animation-delay: -0.3s; }
.mfs-loader__shape--bounce .mfs-loader__part:nth-child(2) { animation-delay: -0.15s; }

/* 7. Wave */
.mfs-loader__shape--wave {
  gap: calc(var(--loader-size) * 0.08);
}
.mfs-loader__shape--wave .mfs-loader__part {
  width: calc(var(--loader-size) * 0.12);
  height: 85%;
  border-radius: 999px;
  background: var(--loader-color);
  animation: mfs-loader-wave 1.1s ease-in-out infinite;
}
.mfs-loader__shape--wave .mfs-loader__part:nth-child(1) { animation-delay: -0.48s; }
.mfs-loader__shape--wave .mfs-loader__part:nth-child(2) { animation-delay: -0.36s; }
.mfs-loader__shape--wave .mfs-loader__part:nth-child(3) { animation-delay: -0.24s; }
.mfs-loader__shape--wave .mfs-loader__part:nth-child(4) { animation-delay: -0.12s; }

/* 8. Orbit */
.mfs-loader__shape--orbit {
  border-radius: 50%;
  border: 1px dashed var(--loader-track);
}
.mfs-loader__shape--orbit .mfs-loader__part:nth-child(1) {
  width: calc(var(--loader-size) * 0.34);
  height: calc(var(--loader-size) * 0.34);
  border-radius: 50%;
  background: var(--loader-color);
  opacity: 0.85;
}
.mfs-loader__shape--orbit .mfs-loader__part:nth-child(2) {
  position: absolute;
  inset: 0;
  animation: mfs-loader-spin 1.2s linear infinite;
}
.mfs-loader__shape--orbit .mfs-loader__part:nth-child(2)::after {
  content: '';
  position: absolute;
  top: calc(var(--loader-size) * -0.08);
  left: 50%;
  transform: translateX(-50%);
  width: calc(var(--loader-size) * 0.22);
  height: calc(var(--loader-size) * 0.22);
  border-radius: 50%;
  background: var(--loader-color);
}

/* 9. Grid (3x3) */
.mfs-loader__shape--grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: calc(var(--loader-size) * 0.08);
}
.mfs-loader__shape--grid .mfs-loader__part {
  width: 100%;
  height: 100%;
  border-radius: 2px;
  background: var(--loader-color);
  animation: mfs-loader-grid 1.3s ease-in-out infinite;
}
.mfs-loader__shape--grid .mfs-loader__part:nth-child(1),
.mfs-loader__shape--grid .mfs-loader__part:nth-child(5),
.mfs-loader__shape--grid .mfs-loader__part:nth-child(9) { animation-delay: 0.2s; }
.mfs-loader__shape--grid .mfs-loader__part:nth-child(2),
.mfs-loader__shape--grid .mfs-loader__part:nth-child(6) { animation-delay: 0.3s; }
.mfs-loader__shape--grid .mfs-loader__part:nth-child(3) { animation-delay: 0.4s; }
.mfs-loader__shape--grid .mfs-loader__part:nth-child(4),
.mfs-loader__shape--grid .mfs-loader__part:nth-child(8) { animation-delay: 0.1s; }
.mfs-loader__shape--grid .mfs-loader__part:nth-child(7) { animation-delay: 0s; }

/* 10. Ripple */
.mfs-loader__shape--ripple .mfs-loader__part {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--loader-color);
  opacity: 0;
  animation: mfs-loader-ripple 1.8s cubic-bezier(0, 0.2, 0.8, 1) infinite;
}
.mfs-loader__shape--ripple .mfs-loader__part:nth-child(2) { animation-delay: -0.6s; }
.mfs-loader__shape--ripple .mfs-loader__part:nth-child(3) { animation-delay: -1.2s; }

/* 11. Square Spin */
.mfs-loader__shape--square-spin {
  perspective: calc(var(--loader-size) * 3);
}
.mfs-loader__shape--square-spin .mfs-loader__part {
  width: 78%;
  height: 78%;
  border-radius: calc(var(--loader-size) * 0.12);
  background: var(--loader-color);
  animation: mfs-loader-square-spin 1.4s ease-in-out infinite;
}

/* 12. Cube */
.mfs-loader__shape--cube .mfs-loader__part {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(var(--loader-size) * 0.36);
  height: calc(var(--loader-size) * 0.36);
  border-radius: calc(var(--loader-size) * 0.08);
  background: var(--loader-color);
  animation: mfs-loader-cube 1.8s ease-in-out infinite;
}
.mfs-loader__shape--cube .mfs-loader__part:nth-child(2) {
  animation-delay: -0.9s;
  opacity: 0.75;
}

/* 13. Dots Circle */
.mfs-loader__shape--dots-circle .mfs-loader__part {
  position: absolute;
  inset: 0;
}
.mfs-loader__shape--dots-circle .mfs-loader__part::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: calc(var(--loader-size) * 0.2);
  height: calc(var(--loader-size) * 0.2);
  border-radius: 50%;
  background: var(--loader-color);
  animation: mfs-loader-fade 1s linear infinite;
}
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(1) { transform: rotate(0deg); }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(2) { transform: rotate(45deg); }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(3) { transform: rotate(90deg); }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(4) { transform: rotate(135deg); }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(5) { transform: rotate(180deg); }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(6) { transform: rotate(225deg); }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(7) { transform: rotate(270deg); }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(8) { transform: rotate(315deg); }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(1)::before { animation-delay: -0.875s; }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(2)::before { animation-delay: -0.75s; }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(3)::before { animation-delay: -0.625s; }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(4)::before { animation-delay: -0.5s; }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(5)::before { animation-delay: -0.375s; }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(6)::before { animation-delay: -0.25s; }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(7)::before { animation-delay: -0.125s; }
.mfs-loader__shape--dots-circle .mfs-loader__part:nth-child(8)::before { animation-delay: 0s; }

/* 14. Newton */
.mfs-loader__shape--newton {
  gap: calc(var(--loader-size) * 0.04);
  align-items: flex-end;
  padding-bottom: calc(var(--loader-size) * 0.14);
}
.mfs-loader__shape--newton .mfs-loader__part {
  width: calc(var(--loader-size) * 0.2);
  height: calc(var(--loader-size) * 0.2);
  border-radius: 50%;
  background: var(--loader-color);
  transform-origin: center calc(var(--loader-size) * -0.45);
}
.mfs-loader__shape--newton .mfs-loader__part:nth-child(1) {
  animation: mfs-loader-newton-left 1.2s ease-in-out infinite;
}
.mfs-loader__shape--newton .mfs-loader__part:nth-child(4) {
  animation: mfs-loader-newton-right 1.2s ease-in-out infinite;
}

/* 15. Dash */
.mfs-loader__shape--dash {
  height: max(4px, calc(var(--loader-size) * 0.16));
  border-radius: 999px;
  background: var(--loader-track);
  overflow: hidden;
}
.mfs-loader__shape--dash .mfs-loader__part {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 45%;
  border-radius: 999px;
  background: var(--loader-color);
  animation: mfs-loader-dash 1.2s ease-in-out infinite;
}

/* 16. Diamond */
.mfs-loader__shape--diamond {
  animation: mfs-loader-spin 2.2s linear infinite;
}
.mfs-loader__shape--diamond .mfs-loader__part {
  position: absolute;
  width: calc(var(--loader-size) * 0.28);
  height: calc(var(--loader-size) * 0.28);
  border-radius: 2px;
  background: var(--loader-color);
  transform: rotate(45deg);
  animation: mfs-loader-diamond-pulse 1.2s ease-in-out infinite;
}
.mfs-loader__shape--diamond .mfs-loader__part:nth-child(1) { top: calc(var(--loader-size) * 0.08); left: 50%; margin-left: calc(var(--loader-size) * -0.14); }
.mfs-loader__shape--diamond .mfs-loader__part:nth-child(2) { right: calc(var(--loader-size) * 0.08); top: 50%; margin-top: calc(var(--loader-size) * -0.14); animation-delay: -0.3s; }
.mfs-loader__shape--diamond .mfs-loader__part:nth-child(3) { bottom: calc(var(--loader-size) * 0.08); left: 50%; margin-left: calc(var(--loader-size) * -0.14); animation-delay: -0.6s; }
.mfs-loader__shape--diamond .mfs-loader__part:nth-child(4) { left: calc(var(--loader-size) * 0.08); top: 50%; margin-top: calc(var(--loader-size) * -0.14); animation-delay: -0.9s; }

/* 17. Hourglass */
.mfs-loader__shape--hourglass .mfs-loader__part {
  width: 0;
  height: 0;
  border-radius: 50%;
  border: calc(var(--loader-size) * 0.42) solid var(--loader-color);
  border-color: var(--loader-color) transparent var(--loader-color) transparent;
  animation: mfs-loader-hourglass 1.4s infinite;
}

/* Keyframes */
@keyframes mfs-loader-dots {
  0%, 80%, 100% {
    transform: scale(0.45);
    opacity: 0.35;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes mfs-loader-bars {
  0%, 100% {
    transform: scaleY(0.4);
    opacity: 0.45;
  }
  50% {
    transform: scaleY(1);
    opacity: 1;
  }
}

@keyframes mfs-loader-pulse {
  0% {
    transform: scale(0.2);
    opacity: 0.9;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

@keyframes mfs-loader-spin {
  100% {
    transform: rotate(360deg);
  }
}

@keyframes mfs-loader-bounce {
  0%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(calc(var(--loader-size) * -0.26));
  }
}

@keyframes mfs-loader-wave {
  0%, 40%, 100% {
    transform: scaleY(0.35);
    opacity: 0.5;
  }
  20% {
    transform: scaleY(1);
    opacity: 1;
  }
}

@keyframes mfs-loader-grid {
  0%, 70%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  35% {
    transform: scale(0.35);
    opacity: 0.35;
  }
}

@keyframes mfs-loader-ripple {
  0% {
    transform: scale(0.15);
    opacity: 0.75;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

@keyframes mfs-loader-square-spin {
  0% {
    transform: rotateX(0deg) rotateY(0deg);
  }
  50% {
    transform: rotateX(180deg) rotateY(0deg);
  }
  100% {
    transform: rotateX(180deg) rotateY(180deg);
  }
}

@keyframes mfs-loader-cube {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    transform: translate(calc(var(--loader-size) * 0.64), 0) rotate(-90deg) scale(0.75);
  }
  50% {
    transform: translate(calc(var(--loader-size) * 0.64), calc(var(--loader-size) * 0.64)) rotate(-180deg);
  }
  75% {
    transform: translate(0, calc(var(--loader-size) * 0.64)) rotate(-270deg) scale(0.75);
  }
}

@keyframes mfs-loader-fade {
  0%, 100% {
    opacity: 1;
    transform: translateX(-50%) scale(1);
  }
  80% {
    opacity: 0.2;
    transform: translateX(-50%) scale(0.65);
  }
}

@keyframes mfs-loader-newton-left {
  0%, 50%, 100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(32deg);
  }
}

@keyframes mfs-loader-newton-right {
  0%, 50%, 100% {
    transform: rotate(0deg);
  }
  75% {
    transform: rotate(-32deg);
  }
}

@keyframes mfs-loader-dash {
  0% {
    left: -45%;
  }
  50% {
    left: 28%;
  }
  100% {
    left: 100%;
  }
}

@keyframes mfs-loader-diamond-pulse {
  0%, 100% {
    transform: rotate(45deg) scale(0.75);
    opacity: 0.55;
  }
  50% {
    transform: rotate(45deg) scale(1);
    opacity: 1;
  }
}

@keyframes mfs-loader-hourglass {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0.55, 0.055, 0.675, 0.19);
  }
  50% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Theme Overrides */
[data-theme="glass"] .mfs-loader,
[data-theme="3d-glassmorphism"] .mfs-loader {
  --loader-track: rgba(255, 255, 255, 0.18);
}

[data-theme="neo"] .mfs-loader {
  --loader-track: #cbd5e1;
}

[data-theme="brutalism"] .mfs-loader__shape--dots .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--bars .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--bounce .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--wave .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--orbit .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--orbit .mfs-loader__part:nth-child(2)::after,
[data-theme="brutalism"] .mfs-loader__shape--grid .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--square-spin .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--cube .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--dots-circle .mfs-loader__part::before,
[data-theme="brutalism"] .mfs-loader__shape--newton .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--dash,
[data-theme="brutalism"] .mfs-loader__shape--dash .mfs-loader__part,
[data-theme="brutalism"] .mfs-loader__shape--diamond .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--dots .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--bars .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--bounce .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--wave .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--orbit .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--orbit .mfs-loader__part:nth-child(2)::after,
[data-theme="pixel-art"] .mfs-loader__shape--grid .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--square-spin .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--cube .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--dots-circle .mfs-loader__part::before,
[data-theme="pixel-art"] .mfs-loader__shape--newton .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--dash,
[data-theme="pixel-art"] .mfs-loader__shape--dash .mfs-loader__part,
[data-theme="pixel-art"] .mfs-loader__shape--diamond .mfs-loader__part {
  border-radius: 0;
}

/* Reduced Motion */
@media (prefers-reduced-motion: reduce) {
  .mfs-loader__shape--ring,
  .mfs-loader__shape--diamond,
  .mfs-loader__part,
  .mfs-loader__shape--dots-circle .mfs-loader__part::before {
    animation: none !important;
  }
  .mfs-loader__shape--pulse .mfs-loader__part:nth-child(1),
  .mfs-loader__shape--ripple .mfs-loader__part:nth-child(1) {
    opacity: 0.75;
    transform: scale(0.75);
  }
  .mfs-loader__shape--dash .mfs-loader__part {
    left: 28%;
  }
}
</style>
