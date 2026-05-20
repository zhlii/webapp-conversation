import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { getErrorMessage, getErrorStatus, getInfo, setSession } from '@/app/api/utils/common'

export async function GET(request: NextRequest) {
  try {
    const { appConfig, client, sessionId, user } = await getInfo(request)
    const { data } = await client.getApplicationParameters(user)
    return NextResponse.json(data as object, {
      headers: setSession(sessionId, appConfig.info.disable_session_same_site),
    })
  }
  catch (error) {
    return NextResponse.json({ message: getErrorMessage(error) }, { status: getErrorStatus(error) })
  }
}
