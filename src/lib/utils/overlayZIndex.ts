const BASE_Z_INDEX = 10000
const MAX_Z_INDEX = 10039

let activeCount = 0
let currentZIndex = BASE_Z_INDEX

/**
 * Allocates an incrementing z-index for a newly opened overlay (Drawer, Modal, Image),
 * capped below ConfirmDialog (10040) and Toast (10050), and resets when all close.
 */
export function acquireOverlayZIndex(): number {
  activeCount++
  currentZIndex = currentZIndex < MAX_Z_INDEX ? currentZIndex + 1 : MAX_Z_INDEX
  return currentZIndex
}

export function releaseOverlayZIndex(): void {
  activeCount = Math.max(0, activeCount - 1)
  if (activeCount === 0) {
    currentZIndex = BASE_Z_INDEX
  }
}
