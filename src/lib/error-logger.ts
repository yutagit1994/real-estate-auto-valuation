const SENSITIVE_PATTERNS = [
  /mongodb\+srv:\/\/[^\s]+/gi,
  /password["\s:=]+([^\s",}]+)/gi,
  /api[_-]?key["\s:=]+([^\s",}]+)/gi,
  /secret["\s:=]+([^\s",}]+)/gi,
  /token["\s:=]+([^\s",}]+)/gi,
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  /sk-[a-zA-Z0-9]{20,}/g,
]

function sanitizeString(str: string): string {
  if (typeof str !== 'string') return str
  let sanitized = str
  SENSITIVE_PATTERNS.forEach((pattern) => {
    sanitized = sanitized.replace(pattern, '[REDACTED]')
  })
  return sanitized
}

function sanitizeError(error: unknown): Record<string, any> {
  if (!(error instanceof Error)) {
    return { message: 'Unknown error type', type: typeof error }
  }

  return {
    name: error.name,
    message: sanitizeString(error.message),
    code: (error as any).code,
    statusCode: (error as any).statusCode,
    stack: sanitizeString(error.stack || ''),
  }
}

export function logErrorSecurely(context: string, error: unknown): void {
  const sanitized = sanitizeError(error)
  console.error(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'ERROR',
      context,
      error: sanitized,
    })
  )
}

export function logInfoSecurely(context: string, message: string, data?: Record<string, any>): void {
  const sanitizedData = data
    ? Object.fromEntries(
        Object.entries(data).map(([key, value]) => [key, sanitizeString(String(value))])
      )
    : undefined

  console.info(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'INFO',
      context,
      message,
      ...(sanitizedData && { data: sanitizedData }),
    })
  )
}

export const errorLogger = {
  error: logErrorSecurely,
  info: logInfoSecurely,
}
