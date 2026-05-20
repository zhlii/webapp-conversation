import type { NextRequest } from 'next/server'
import { ChatClient } from 'dify-client'
import { v4 } from 'uuid'
import { AppConfigError, getAppConfigByCode, getAppRegistryMode, getDefaultAppConfig } from '@/lib/app-config'

export const getInfo = async (request: NextRequest) => {
  const { searchParams } = new URL(request.url)
  const requestedAppCode = searchParams.get('appCode')
  const { isMultiApp } = await getAppRegistryMode()

  if (!requestedAppCode && isMultiApp) {
    throw new AppConfigError('Missing appCode query parameter', 400)
  }

  const appConfig = requestedAppCode
    ? await getAppConfigByCode(requestedAppCode)
    : await getDefaultAppConfig()

  if (!appConfig) {
    throw new AppConfigError(`Unknown appCode \"${requestedAppCode}\"`, 404)
  }

  const sessionId = request.cookies.get('session_id')?.value || v4()
  const user = `user_${appConfig.appId}:${sessionId}`

  return {
    appCode: appConfig.code,
    appConfig,
    client: new ChatClient(appConfig.apiKey, appConfig.apiBaseUrl || undefined),
    sessionId,
    user,
  }
}

export const setSession = (sessionId: string, disableSessionSameSite = false) => {
  if (disableSessionSameSite) {
    return { 'Set-Cookie': `session_id=${sessionId}; Path=/; HttpOnly; SameSite=None; Secure` }
  }

  return { 'Set-Cookie': `session_id=${sessionId}; Path=/; HttpOnly; SameSite=Lax` }
}

export const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message
  }

  return 'Unknown server error'
}

export const getErrorStatus = (error: unknown) => {
  if (error instanceof AppConfigError) {
    return error.status
  }

  return 500
}
