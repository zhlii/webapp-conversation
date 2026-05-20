import 'server-only'

import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { parse } from 'yaml'
import { i18n } from '@/i18n'
import type { AppInfo, AppRuntimeConfig, AppRuntimePublicConfig } from '@/types/app'

const APPS_CONFIG_PATH = path.join(process.cwd(), 'config', 'apps.yaml')
const APPS_EXAMPLE_CONFIG_PATH = path.join(process.cwd(), 'config', 'apps.example.yaml')
const APP_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/
const RESERVED_APP_CODES = new Set(['api', '_next', 'static', 'favicon.ico'])

interface AppRegistryFile {
  defaultApp?: string
  apps?: AppRuntimeConfig[]
}

export class AppConfigError extends Error {
  status: number

  constructor(message: string, status = 500) {
    super(message)
    this.name = 'AppConfigError'
    this.status = status
  }
}

const ensureString = (value: unknown, fieldName: string) => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppConfigError(`Invalid app config field: ${fieldName}`)
  }

  return value.trim()
}

const ensureOptionalString = (value: unknown) => {
  return typeof value === 'string' ? value : ''
}

const ensureSafeAppCode = (value: unknown, fieldName: string) => {
  const appCode = ensureString(value, fieldName)

  if (!APP_CODE_PATTERN.test(appCode)) {
    throw new AppConfigError(`Invalid app code: ${appCode}`)
  }

  if (RESERVED_APP_CODES.has(appCode)) {
    throw new AppConfigError(`Reserved app code is not allowed: ${appCode}`)
  }

  return appCode
}

const normalizeAppInfo = (value: unknown, code: string): AppInfo => {
  if (!value || typeof value !== 'object') {
    throw new AppConfigError(`Invalid app info config for app: ${code}`)
  }

  const info = value as Record<string, unknown>
  const defaultLanguage = ensureString(info.default_language, `apps[${code}].info.default_language`)

  if (!i18n.locales.includes(defaultLanguage as (typeof i18n.locales)[number])) {
    throw new AppConfigError(`Unsupported locale for app ${code}: ${defaultLanguage}`)
  }

  return {
    title: ensureString(info.title, `apps[${code}].info.title`),
    description: ensureOptionalString(info.description),
    copyright: ensureOptionalString(info.copyright),
    privacy_policy: ensureOptionalString(info.privacy_policy),
    default_language: defaultLanguage as AppInfo['default_language'],
    disable_session_same_site: typeof info.disable_session_same_site === 'boolean' ? info.disable_session_same_site : false,
    icon: typeof info.icon === 'string' ? info.icon : undefined,
    icon_background: typeof info.icon_background === 'string' ? info.icon_background : undefined,
    icon_type: info.icon_type === 'emoji' || info.icon_type === 'image' ? info.icon_type : undefined,
    icon_url: typeof info.icon_url === 'string' ? info.icon_url : undefined,
  }
}

const normalizeAppConfig = (value: unknown): AppRuntimeConfig => {
  if (!value || typeof value !== 'object') {
    throw new AppConfigError('Invalid app config entry')
  }

  const app = value as Record<string, unknown>
  const code = ensureSafeAppCode(app.code, 'apps[].code')

  return {
    code,
    appId: ensureString(app.appId, `apps[${code}].appId`),
    apiKey: ensureString(app.apiKey, `apps[${code}].apiKey`),
    apiBaseUrl: ensureString(app.apiBaseUrl, `apps[${code}].apiBaseUrl`),
    info: normalizeAppInfo(app.info, code),
  }
}

const readRegistryFile = async (): Promise<AppRegistryFile> => {
  try {
    let fileContent = ''

    try {
      fileContent = await readFile(APPS_CONFIG_PATH, 'utf-8')
    }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error
      }

      fileContent = await readFile(APPS_EXAMPLE_CONFIG_PATH, 'utf-8')
    }

    const parsed = parse(fileContent) as AppRegistryFile | null

    if (!parsed || typeof parsed !== 'object') {
      throw new AppConfigError('apps.yaml is empty or invalid')
    }

    return parsed
  }
  catch (error) {
    if (error instanceof AppConfigError) {
      throw error
    }

    if (error instanceof Error) {
      throw new AppConfigError(`Failed to read apps.yaml: ${error.message}`)
    }

    throw new AppConfigError('Failed to read apps.yaml')
  }
}

export const getAppRegistry = async () => {
  const registry = await readRegistryFile()
  const apps = Array.isArray(registry.apps) ? registry.apps.map(normalizeAppConfig) : []

  if (!apps.length) {
    throw new AppConfigError('No apps defined in config/apps.yaml')
  }

  const appsByCode = new Map<string, AppRuntimeConfig>()
  for (const app of apps) {
    if (appsByCode.has(app.code)) {
      throw new AppConfigError(`Duplicate app code found in apps.yaml: ${app.code}`)
    }

    appsByCode.set(app.code, app)
  }

  const defaultApp = ensureSafeAppCode(registry.defaultApp, 'defaultApp')
  if (!appsByCode.has(defaultApp)) {
    throw new AppConfigError(`Default app does not exist in apps.yaml: ${defaultApp}`)
  }

  return {
    defaultApp,
    apps,
    appsByCode,
  }
}

export const getAppRegistryMode = async () => {
  const registry = await getAppRegistry()

  return {
    defaultApp: registry.defaultApp,
    isMultiApp: registry.apps.length > 1,
  }
}

export const getDefaultAppCode = async () => {
  const registry = await getAppRegistry()
  return registry.defaultApp
}

export const getAppConfigByCode = async (appCode: string) => {
  const registry = await getAppRegistry()
  const config = registry.appsByCode.get(appCode)

  if (!config) {
    throw new AppConfigError(`App not found: ${appCode}`, 404)
  }

  return config
}

export const getDefaultAppConfig = async () => {
  const registry = await getAppRegistry()
  const config = registry.appsByCode.get(registry.defaultApp)

  if (!config) {
    throw new AppConfigError(`App not found: ${registry.defaultApp}`, 404)
  }

  return config
}

export const getPublicAppConfig = (config: AppRuntimeConfig): AppRuntimePublicConfig => {
  return {
    code: config.code,
    appId: config.appId,
    info: config.info,
  }
}
