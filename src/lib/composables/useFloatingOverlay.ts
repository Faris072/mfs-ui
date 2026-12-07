import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type CSSProperties,
  type MaybeRefOrGetter,
  type Ref
} from 'vue'

export type FloatingPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface UseFloatingOverlayOptions {
  offset?: number
  matchWidth?: boolean
  align?: 'left' | 'right' | 'center'
  placement?: MaybeRefOrGetter<FloatingPlacement>
}

export function useFloatingOverlay(
  triggerRef: Ref<HTMLElement | null>,
  overlayRef: Ref<HTMLElement | null>,
  isOpen: Ref<boolean>,
  options?: UseFloatingOverlayOptions
): {
  overlayStyle: ComputedRef<CSSProperties>
  updatePosition: () => void
  containsTarget: (target: EventTarget | null) => boolean
} {
  const offset = options?.offset ?? 6
  const matchWidth = options?.matchWidth ?? false
  const align = options?.align ?? 'left'

  const top = ref(0)
  const left = ref(0)
  const minWidth = ref<number | undefined>(undefined)

  const updatePosition = () => {
    if (typeof window === 'undefined' || !triggerRef.value) return

    const triggerRect = triggerRef.value.getBoundingClientRect()
    const overlayRect = overlayRef.value?.getBoundingClientRect()
    const overlayWidth = Math.max(
      overlayRect?.width ?? 0,
      matchWidth ? triggerRect.width : 0
    ) || triggerRect.width
    const overlayHeight = overlayRect?.height ?? 0

    const viewportPadding = 8
    const placement = toValue(options?.placement) ?? 'bottom'

    const spaceBelow = window.innerHeight - triggerRect.bottom
    const spaceAbove = triggerRect.top
    const spaceRight = window.innerWidth - triggerRect.right
    const spaceLeft = triggerRect.left

    const horizontalAlignedLeft = (): number => {
      if (align === 'right') return triggerRect.right - overlayWidth
      if (align === 'center') return triggerRect.left + (triggerRect.width - overlayWidth) / 2
      return triggerRect.left
    }

    const verticalCenteredTop = (): number =>
      triggerRect.top + (triggerRect.height - overlayHeight) / 2

    let nextLeft: number
    let nextTop: number

    if (placement === 'top') {
      nextLeft = horizontalAlignedLeft()
      nextTop = triggerRect.top - overlayHeight - offset
      if (
        overlayHeight > 0 &&
        nextTop < viewportPadding &&
        spaceBelow > spaceAbove
      ) {
        nextTop = triggerRect.bottom + offset
      }
    } else if (placement === 'left') {
      nextLeft = triggerRect.left - overlayWidth - offset
      nextTop = verticalCenteredTop()
      if (
        overlayWidth > 0 &&
        nextLeft < viewportPadding &&
        spaceRight > spaceLeft
      ) {
        nextLeft = triggerRect.right + offset
      }
    } else if (placement === 'right') {
      nextLeft = triggerRect.right + offset
      nextTop = verticalCenteredTop()
      if (
        overlayWidth > 0 &&
        nextLeft + overlayWidth > window.innerWidth - viewportPadding &&
        spaceLeft > spaceRight
      ) {
        nextLeft = triggerRect.left - overlayWidth - offset
      }
    } else {
      nextLeft = horizontalAlignedLeft()
      nextTop = triggerRect.bottom + offset
      if (
        overlayHeight > 0 &&
        nextTop + overlayHeight > window.innerHeight - viewportPadding &&
        spaceAbove > spaceBelow
      ) {
        nextTop = triggerRect.top - overlayHeight - offset
      }
    }

    const maxLeft = Math.max(viewportPadding, window.innerWidth - overlayWidth - viewportPadding)
    nextLeft = Math.min(Math.max(viewportPadding, nextLeft), maxLeft)

    const maxTop = Math.max(viewportPadding, window.innerHeight - overlayHeight - viewportPadding)
    nextTop = Math.min(Math.max(viewportPadding, nextTop), maxTop)

    top.value = nextTop
    left.value = nextLeft
    minWidth.value = matchWidth ? triggerRect.width : undefined
  }

  const overlayStyle = computed<CSSProperties>(() => {
    const style: CSSProperties = {
      position: 'fixed',
      top: `${top.value}px`,
      left: `${left.value}px`,
      zIndex: 10100
    }
    if (matchWidth && minWidth.value !== undefined) {
      style.minWidth = `${minWidth.value}px`
    }
    return style
  })

  const containsTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof Node)) return false
    return Boolean(triggerRef.value?.contains(target) || overlayRef.value?.contains(target))
  }

  const handleViewportChange = () => {
    if (isOpen.value) {
      updatePosition()
    }
  }

  watch(isOpen, (open) => {
    if (open) {
      updatePosition()
      nextTick(updatePosition)
    }
  })

  watch(overlayRef, (el) => {
    if (el && isOpen.value) {
      updatePosition()
    }
  })

  watch(
    () => toValue(options?.placement),
    () => {
      if (isOpen.value) {
        updatePosition()
      }
    }
  )

  onMounted(() => {
    if (typeof window === 'undefined') return
    window.addEventListener('scroll', handleViewportChange, true)
    window.addEventListener('resize', handleViewportChange)
    if (isOpen.value) {
      updatePosition()
    }
  })

  onBeforeUnmount(() => {
    if (typeof window === 'undefined') return
    window.removeEventListener('scroll', handleViewportChange, true)
    window.removeEventListener('resize', handleViewportChange)
  })

  return {
    overlayStyle,
    updatePosition,
    containsTarget
  }
}
