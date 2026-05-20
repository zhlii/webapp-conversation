import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { getErrorMessage, getErrorStatus, getInfo, setSession } from '@/app/api/utils/common'

export async function GET(request: NextRequest) {
  try {
    const { appConfig, client, sessionId, user } = await getInfo(request)
    const { searchParams } = new URL(request.url)
    const conversationId = searchParams.get('conversation_id')
    const { data }: any = await client.getConversationMessages(user, conversationId as string)
    return NextResponse.json(data, {
      headers: setSession(sessionId, appConfig.info.disable_session_same_site),
    })
  }
  catch (error) {
    return NextResponse.json({ message: getErrorMessage(error) }, { status: getErrorStatus(error) })
  }
}
