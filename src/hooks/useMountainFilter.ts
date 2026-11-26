import type { SupportedLocale } from '@/i18n/index'
import type { UnifiedMountainData } from '@/types/mountains'
import { filterMountains, parseMountainFilters, type MountainFilters } from '@/utils/mountainFilter'
import { useRouter } from 'next/router'
import { useEffect, useMemo, useState } from 'react'

export type { ElevationFilterType, SortType } from '@/utils/mountainFilter'

// Scope each snapshot to the same Pages Router history entry as its saved scroll position.
const historyFilterKey = () => {
  if (typeof window === 'undefined') return null
  const key = window.history.state?.key

  return typeof key === 'string'
    ? `mountain-filters:${key}:${window.location.pathname}${window.location.search}`
    : null
}

const readSnapshot = (): URLSearchParams | null => {
  const key = historyFilterKey()
  if (!key) return null
  try {
    const saved = window.sessionStorage.getItem(key)

    return saved === null ? null : new URLSearchParams(saved)
  } catch {
    return null
  }
}

export const useMountainFilter = (
  mountains: UnifiedMountainData[],
  locale: SupportedLocale,
  prefectures: string[],
) => {
  const router = useRouter()
  const [snapshot] = useState(readSnapshot)
  const [filters, setFilters] = useState(() =>
    parseMountainFilters(router.isReady ? router.asPath : '/', prefectures, snapshot),
  )
  const { searchQuery, prefectureFilter, elevationFilter, sortType } = filters
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery)

  useEffect(() => {
    const savedY = snapshot?.get('scrollY')
    if (!savedY) return
    const y = Number(savedY)
    if (!Number.isFinite(y) || y < 0) return

    // The Pages Router scrolls to the fragment after restoring the history position.
    const timer = window.setTimeout(() => window.scrollTo(0, y), 0)

    return () => window.clearTimeout(timer)
  }, [snapshot])

  useEffect(() => {
    const key = historyFilterKey()
    if (!key) return

    const saveFilters = (savePosition: boolean) => {
      const params = new URLSearchParams({
        q: searchQuery,
        pref: prefectureFilter,
        elev: elevationFilter,
        sort: sortType,
      })
      if (savePosition) params.set('scrollY', String(window.scrollY))
      try {
        window.sessionStorage.setItem(key, params.toString())
      } catch {
        // Navigation can continue without a snapshot.
      }
    }
    const saveBeforeRouteChange = () => saveFilters(router.asPath.includes('#'))
    const saveBeforeHashChange = () => saveFilters(true)
    router.events.on('routeChangeStart', saveBeforeRouteChange)
    router.events.on('hashChangeStart', saveBeforeHashChange)

    return () => {
      router.events.off('routeChangeStart', saveBeforeRouteChange)
      router.events.off('hashChangeStart', saveBeforeHashChange)
    }
  }, [router.events, router.asPath, searchQuery, prefectureFilter, elevationFilter, sortType])

  useEffect(() => {
    const timerId = window.setTimeout(() => setDebouncedSearchQuery(searchQuery), 300)

    return () => window.clearTimeout(timerId)
  }, [searchQuery])

  const filteredMountains = useMemo(
    () =>
      filterMountains(mountains, locale, {
        searchQuery: debouncedSearchQuery,
        sortType,
        prefectureFilter,
        elevationFilter,
      }),
    [debouncedSearchQuery, locale, mountains, sortType, prefectureFilter, elevationFilter],
  )

  const updateFilters = (changes: Partial<MountainFilters>) =>
    setFilters((current) => ({ ...current, ...changes }))

  return { filteredMountains, filters, updateFilters, resultCount: filteredMountains.length }
}
