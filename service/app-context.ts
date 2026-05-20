let currentAppCode = ''

export const setCurrentAppCode = (appCode: string) => {
  currentAppCode = appCode
}

export const getCurrentAppCode = () => {
  return currentAppCode
}
