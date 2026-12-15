import type { MouseEvent } from 'react'

/** A plain left click: not a new-tab / new-window / download click. */
export function isPlainClick(e: MouseEvent) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
}
