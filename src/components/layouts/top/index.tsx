import {
  Heading3,
  HorizonDescription,
  HorizonTitle,
  VerticalDescription,
  VerticalTitle,
} from '@/components/atoms/text/style'
import Seo from '@/components/molecules/seo'
import type { UnifiedMountainData } from '@/types/mountains'
import Slideshow from '@/components/molecules/slideshow'
import Footer from '@/components/features/footer/footer'
import Header from '@/components/features/header/header'
import Sidebar from '@/components/features/sidebar'
import { MainContent, Wrapper, WrapperContent } from '@/components/layouts/top/style'
import Link from 'next/link'
import { type ReactNode, useEffect, useState } from 'react'
import styled from 'styled-components'
import { useLocale, type SupportedLocale } from '@/i18n/index'
import { UI_COLORS } from '@/constants/ui'
import { BREAKPOINTS } from '@/constants/breakpoints'

const Top = styled.div`
  background: ${UI_COLORS.pageBackground};
  position: relative;
`

const WrapperMain = styled.div`
  background: ${UI_COLORS.surfacePrimary};
  border-top: 1px solid ${UI_COLORS.borderSubtle};
  border-bottom: 1px solid ${UI_COLORS.borderSubtle};
  backface-visibility: hidden;
`

type Props = {
  children: ReactNode
  mountains: UnifiedMountainData[]
}

type DescriptionProps = {
  locale: SupportedLocale
  descriptions: string[]
}

const DescriptionText = ({ locale, descriptions }: DescriptionProps) => {
  const Description = locale === 'ja' ? VerticalDescription : HorizonDescription

  return (
    <Description>
      {descriptions.map((description, index) => (
        <span key={`${description}-${index}`}>
          {description}
          {locale === 'ja' || index === descriptions.length - 1 ? null : ' '}
        </span>
      ))}
    </Description>
  )
}

const SearchShortcut = styled(Link)`
  display: block;
  width: fit-content;
  margin: 0.5em 0 0 auto;
  padding: 0.4em 0;
  font-size: medium;
  text-decoration: underline;
  text-underline-offset: 0.2em;
`

const LayoutTop = ({ children, mountains }: Props) => {
  const { t, locale } = useLocale()
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const viewport = window.matchMedia(`(max-width: ${BREAKPOINTS.mobile}px)`)
    const updateViewport = () => setIsMobile(viewport.matches)
    updateViewport()
    viewport.addEventListener('change', updateViewport)

    return () => viewport.removeEventListener('change', updateViewport)
  }, [])

  const pond = { src: '/images/mountain-pond.webp', alt: t.HERO_POND_ALT }
  const ridge = { src: '/images/ridge-panorama.webp', alt: t.HERO_RIDGE_ALT }
  const clouds = { src: '/images/hikers-above-clouds.webp', alt: t.HERO_CLOUDS_ALT }
  const stream = { src: '/images/misty-stream.webp', alt: t.HERO_STREAM_ALT }

  const backColumnImages = isMobile
    ? [pond, ridge]
    : [
        pond,
        {
          src: '/images/img02.webp',
          alt: 'Landscape of a famous Japanese mountain 02',
        },
        {
          src: '/images/img03.webp',
          alt: 'Landscape of a famous Japanese mountain 03',
        },
        {
          src: '/images/img04.webp',
          alt: 'Landscape of a famous Japanese mountain 04',
        },
        {
          src: '/images/img05.webp',
          alt: 'Landscape of a famous Japanese mountain 05',
        },
      ]

  const frontColumnImages = isMobile
    ? [clouds, stream]
    : [
        clouds,
        stream,
        {
          src: '/images/img08.webp',
          alt: 'Landscape of a famous Japanese mountain 08',
        },
        ridge,
        {
          src: '/images/img10.webp',
          alt: 'Landscape of a famous Japanese mountain 10',
        },
      ]

  const descriptions = [
    t.DESCRIPTION_1,
    t.DESCRIPTION_2,
    t.DESCRIPTION_3,
    t.DESCRIPTION_4,
    t.DESCRIPTION_5,
    t.DESCRIPTION_6,
  ]

  return (
    <Top>
      <Seo mountains={mountains} />
      <Header />
      <main className="main container">
        <Wrapper>
          <div className="main__mv">
            <div className="main__head">
              {locale === 'ja' ? (
                <div className="main__head-title is-jp">
                  <VerticalTitle>{t.TITLE}</VerticalTitle>
                </div>
              ) : (
                <div className="main__head-title is-en">
                  <HorizonTitle>{t.TITLE}</HorizonTitle>
                </div>
              )}

              <div className="main__head-description">
                <DescriptionText locale={locale} descriptions={descriptions} />
                <SearchShortcut
                  href="#mountain-search"
                  onNavigate={(event) => {
                    event.preventDefault()
                    const heading = document.getElementById('mountain-search-guide-title')
                    heading?.focus({ preventScroll: true })
                    document.getElementById('mountain-search')?.scrollIntoView({ block: 'start' })
                  }}
                >
                  {t.SEARCH_SHORTCUT} <span aria-hidden="true">↓</span>
                </SearchShortcut>
              </div>
            </div>

            <Slideshow
              key={isMobile ? 'mobile' : 'desktop'}
              backImages={backColumnImages}
              frontImages={frontColumnImages}
              isMobile={isMobile}
            />
          </div>
        </Wrapper>

        <WrapperMain>
          <WrapperContent>
            <MainContent>
              <div className="main__content-title" id="mountain-search">
                <Heading3>
                  {t.INFO}
                  <span>{t.INFO_NAME}</span>
                </Heading3>
              </div>
              {children}
            </MainContent>
            <Sidebar></Sidebar>
          </WrapperContent>
        </WrapperMain>
      </main>
      <Footer />
    </Top>
  )
}

export default LayoutTop
