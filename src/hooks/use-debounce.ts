import { useCallback, useEffect, useRef } from 'react'

export function useDebounce() {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const callbackRef = useRef<(() => void) | null>(null)

  const cancel = useCallback(() => {
    if (timeoutRef.current !== null) clearTimeout(timeoutRef.current)
    timeoutRef.current = null
    callbackRef.current = null
  }, [])

  const flush = useCallback(() => {
    const callback = callbackRef.current
    cancel()
    callback?.()
  }, [cancel])

  const debounce = useCallback(
    (callback: () => void, delay = 250) => {
      cancel()
      callbackRef.current = callback
      timeoutRef.current = setTimeout(flush, delay)
    },
    [cancel, flush],
  )

  useEffect(() => cancel, [cancel])

  return { debounce, cancel, flush }
}
