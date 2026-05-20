declare module 'yaml' {
  export function parse<T = unknown>(source: string): T
}
