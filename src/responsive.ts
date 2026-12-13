export const stacked = '(max-aspect-ratio: 10/11) and (orientation: portrait)'
export const mobile = '(max-width: 600px), (pointer:coarse) and (max-height: 600px)'
import { useSyncExternalStore } from 'react'
const narrow = window.matchMedia(stacked + ', (max-width:760px)')
function subscribe(cb: () => void) {
  narrow.addEventListener('change', cb)
  return () => narrow.removeEventListener('change', cb)
}
export const useNarrow = () => useSyncExternalStore(subscribe, () => narrow.matches)
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
function subscribeMotion(cb: () => void) {
  motionPreference.addEventListener('change', cb)
  return () => motionPreference.removeEventListener('change', cb)
}
export const useReducedMotion = () => useSyncExternalStore(subscribeMotion, () => motionPreference.matches)
