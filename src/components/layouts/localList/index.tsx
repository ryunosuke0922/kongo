import Seo from '@/components/molecules/seo'
import Footer from '@/components/features/footer/footer'
import Header from '@/components/features/header/header'
import { MainContent, Wrapper, WrapperContent } from '@/components/layouts/localList/style'
import { UI_COLORS } from '@/constants/ui'
import { ReactNode } from 'react'
import styled from 'styled-components'

const Local = styled.div`
  background: ${UI_COLORS.pageBackground};
  position: relative;
`
const LocalMain = styled.div`
  background: ${UI_COLORS.surfacePrimary};
  border-top: 1px solid ${UI_COLORS.borderSubtle};
  border-bottom: 1px solid ${UI_COLORS.borderSubtle};
  backface-visibility: hidden;
`

type Props = {
  children: ReactNode
  seo?: ReactNode
}

const LayoutLocalList = ({ children, seo }: Props) => {
  return (
    <Local>
      {seo ?? <Seo />}
      <Header />
      <main className="main container-local">
        <Wrapper>
          <LocalMain>
            <WrapperContent>
              <MainContent>{children}</MainContent>
              {/* <Sidebar></Sidebar> */}
            </WrapperContent>
          </LocalMain>
        </Wrapper>
      </main>

      <Footer />
    </Local>
  )
}

export default LayoutLocalList
