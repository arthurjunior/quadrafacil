import { useEffect, useState } from 'react'

/**
 * Observa uma media query. Útil para alternar entre navegação mobile e
 * desktop sem duplicar telas.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const handleChange = (event: MediaQueryListEvent) => setMatches(event.matches)

    setMatches(mediaQuery.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [query])

  return matches
}

/** Breakpoint de tablet/desktop (>= 1024px), alinhado ao Tailwind `lg`. */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 1024px)')
}
