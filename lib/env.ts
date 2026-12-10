export function getRequiredServerEnv(name: string): string {
  if (typeof window !== 'undefined') {
    throw new Error(`${name} is only available on the server.`)
  }

  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`${name} is not configured.`)
  }
  return value
}
