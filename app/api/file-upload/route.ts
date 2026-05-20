import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { getErrorMessage, getErrorStatus, getInfo } from '@/app/api/utils/common'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const { client, user } = await getInfo(request)
    formData.append('user', user)
    const res = await client.fileUpload(formData)
    return new Response(String(res.data.id))
  }
  catch (error) {
    return NextResponse.json({ message: getErrorMessage(error) }, { status: getErrorStatus(error) })
  }
}
