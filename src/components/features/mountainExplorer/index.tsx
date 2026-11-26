import { getAvailablePrefectures } from '@/utils/mountainFilter'
import { toLocalizedPath } from '@/utils/seoPaths'
import {
  useMountainFilter,
  type ElevationFilterType,
  type SortType,
} from '@/hooks/useMountainFilter'
import { useLocale, type SupportedLocale } from '@/i18n/index'
import { getLocalizedMountainName } from '@/i18n/mountains'
import FilterSelect from '@/components/molecules/filterSelect'
import MountainCardList from '@/components/molecules/mountainCardList'
import MountainListNav from '@/components/molecules/mountainListNav'
import MountainMap from '@/components/molecules/mountainMap'
import { Icon } from '@astryxdesign/core/Icon'
import { Link } from '@astryxdesign/core/Link'
import { TextInput } from '@astryxdesign/core/TextInput'
import { Theme } from '@astryxdesign/core/theme'
import { InternationalizationProvider } from '@astryxdesign/core/i18n'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import type { UnifiedMountainData } from '@/types/mountains'
import NextLink from 'next/link'
import { useMemo } from 'react'
import {
  EmptyText,
  FilterControls,
  ResultSummary,
  SearchGuide,
  SearchGuideText,
  SearchGuideTitle,
  StatsSummary,
} from './style'

type Props = {
  mountains: UnifiedMountainData[]
}

const formatElevation = (value: number, locale: SupportedLocale): string => {
  const formatter = new Intl.NumberFormat(locale === 'ja' ? 'ja-JP' : locale)

  return `${formatter.format(value)}m`
}

const MountainExplorer = ({ mountains }: Props) => {
  const { t, locale } = useLocale()
  const prefectures = useMemo(() => getAvailablePrefectures(mountains, locale), [mountains, locale])
  const { filteredMountains, filters, updateFilters, resultCount } = useMountainFilter(
    mountains,
    locale,
    prefectures,
  )
  const { searchQuery, sortType, prefectureFilter, elevationFilter } = filters

  const sortOptions: { value: SortType; label: string }[] = [
    { value: 'no', label: t.SORT_NO },
    { value: 'elevation-desc', label: t.SORT_ELEVATION_DESC },
    { value: 'elevation-asc', label: t.SORT_ELEVATION_ASC },
    { value: 'kana', label: t.SORT_KANA },
  ]

  const prefectureOptions = [
    { value: 'all', label: t.PREFECTURE_ALL },
    ...prefectures.map((value) => ({ value, label: value })),
  ]

  const elevationOptions: { value: ElevationFilterType; label: string }[] = [
    { value: 'all', label: t.ELEVATION_ALL },
    { value: 'gte3000', label: t.ELEVATION_GTE_3000 },
    { value: 'between2000_3000', label: t.ELEVATION_2000_3000 },
    { value: 'lt2000', label: t.ELEVATION_LT_2000 },
  ]
  const hasSearchQuery = searchQuery.trim().length > 0
  const hasActiveFilters =
    sortType !== 'no' || prefectureFilter !== 'all' || elevationFilter !== 'all'
  const shouldShowResult = hasSearchQuery || hasActiveFilters
  const resultText = t.SEARCH_RESULT_COUNT.replace('{count}', resultCount.toLocaleString(locale))

  const statistics = useMemo(() => {
    if (filteredMountains.length === 0) {
      return null
    }

    const highest = filteredMountains.reduce((current, mountain) =>
      mountain.elevation > current.elevation ? mountain : current,
    )
    const lowest = filteredMountains.reduce((current, mountain) =>
      mountain.elevation < current.elevation ? mountain : current,
    )
    const total = filteredMountains.reduce((sum, mountain) => sum + mountain.elevation, 0)
    const average = Math.round(total / filteredMountains.length)

    return {
      highest,
      lowest,
      average,
    }
  }, [filteredMountains])

  return (
    <>
      <SearchGuide aria-labelledby="mountain-search-guide-title">
        <SearchGuideTitle id="mountain-search-guide-title" tabIndex={-1}>
          {t.GUIDE_TITLE}
        </SearchGuideTitle>
        <SearchGuideText>{t.GUIDE_DESCRIPTION}</SearchGuideText>
        <MountainListNav />
        <Theme theme={neutralTheme} mode="light">
          <InternationalizationProvider
            locale={locale}
            overrides={{
              [locale]: {
                '@astryx.textInput.clearLabel': t.SEARCH_CLEAR_ARIA,
                '@astryx.inputClearButton.tooltip': t.SEARCH_CLEAR_ARIA,
              },
            }}
          >
            <FilterControls
              className="main__content-controls"
              role="search"
              aria-label={t.GUIDE_TITLE}
            >
              <TextInput
                label={t.SEARCH_PLACEHOLDER}
                type="search"
                enterKeyHint="search"
                startIcon={<Icon icon="search" />}
                value={searchQuery}
                onChange={(searchQuery) => updateFilters({ searchQuery })}
                hasClear
                controlClassName="mountain-search-input"
              />
              <FilterSelect
                value={prefectureFilter}
                label={t.PREFECTURE_LABEL}
                options={prefectureOptions}
                onChange={(prefectureFilter) => updateFilters({ prefectureFilter })}
              />
              <FilterSelect
                value={elevationFilter}
                label={t.ELEVATION_LABEL}
                options={elevationOptions}
                onChange={(value) =>
                  updateFilters({ elevationFilter: value as ElevationFilterType })
                }
              />
              <FilterSelect
                value={sortType}
                label={t.SORT_LABEL}
                options={sortOptions}
                onChange={(value) => updateFilters({ sortType: value as SortType })}
              />
            </FilterControls>
          </InternationalizationProvider>
        </Theme>
        {shouldShowResult ? <ResultSummary role="status">{resultText}</ResultSummary> : null}
        {statistics ? (
          <StatsSummary className="main__content-statistics">
            <div>
              <dt>{t.STATS_HIGHEST}</dt>
              <dd>
                {formatElevation(statistics.highest.elevation, locale)}
                <Link
                  as={NextLink}
                  hasUnderline
                  color="secondary"
                  type="inherit"
                  href={toLocalizedPath(`/mountains/${statistics.highest.slug}`, locale)}
                >
                  {getLocalizedMountainName(statistics.highest, locale)}
                </Link>
              </dd>
            </div>
            <div>
              <dt>{t.STATS_LOWEST}</dt>
              <dd>
                {formatElevation(statistics.lowest.elevation, locale)}
                <Link
                  as={NextLink}
                  hasUnderline
                  color="secondary"
                  type="inherit"
                  href={toLocalizedPath(`/mountains/${statistics.lowest.slug}`, locale)}
                >
                  {getLocalizedMountainName(statistics.lowest, locale)}
                </Link>
              </dd>
            </div>
            <div>
              <dt>{t.STATS_AVERAGE}</dt>
              <dd>{formatElevation(statistics.average, locale)}</dd>
            </div>
          </StatsSummary>
        ) : null}
      </SearchGuide>
      <MountainMap mountains={filteredMountains} />
      {filteredMountains.length > 0 ? (
        <MountainCardList mountains={filteredMountains} showListLabel={false} />
      ) : (
        <EmptyText>{t.NO_SEARCH_RESULTS}</EmptyText>
      )}
    </>
  )
}

export default MountainExplorer
