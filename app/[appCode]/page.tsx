import Main from '@/app/components'
import { AppConfigError, getAppConfigByCode, getPublicAppConfig } from '@/lib/app-config'
import { notFound } from 'next/navigation'

interface AppPageProps {
  params: Promise<{
    appCode: string
  }>
}

const AppPage = async ({ params }: AppPageProps) => {
  const { appCode } = await params

  try {
    const appConfig = await getAppConfigByCode(appCode)
    return <Main key={appConfig.code} appConfig={getPublicAppConfig(appConfig)} />
  }
  catch (error) {
    if (error instanceof AppConfigError && error.status === 404) {
      notFound()
    }

    throw error
  }
}

export default AppPage
