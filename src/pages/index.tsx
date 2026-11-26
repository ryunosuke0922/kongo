import MountainExplorer from '@/components/features/mountainExplorer'
import Layout from '@/components/layouts/top'
import { getMountainsByList } from '@/constants/mountainLists'
import type { UnifiedMountainData } from '@/types/mountains'
import type { GetStaticProps, NextPage } from 'next'
import { useRouter } from 'next/router'

type Props = {
  mountains: UnifiedMountainData[]
}

const Home: NextPage<Props> = ({ mountains }) => {
  const router = useRouter()
  const filterKey = router.isReady ? `${router.locale}:${router.asPath}` : ''

  return (
    <Layout mountains={mountains}>
      <MountainExplorer key={filterKey} mountains={mountains} />
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const mountains = getMountainsByList('hyakumeizan')

  return {
    props: {
      mountains,
    },
  }
}

export default Home
