import { redirect } from 'next/navigation'
import { getDefaultAppCode } from '@/lib/app-config'

const AppPage = async () => {
  const appCode = await getDefaultAppCode()

  redirect(`/${appCode}`)
}

export default AppPage
