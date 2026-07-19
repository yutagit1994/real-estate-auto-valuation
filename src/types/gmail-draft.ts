export interface GmailDraftCreationInput {
  threadId: string
  originalMessageId: string
  recipientEmail: string | null
  subject: string
  body: string
  accessToken: string
}

export interface GmailDraftCreationResult {
  draftId: string
  threadId: string
  messageId: string
  status: 'draft'
}

export interface GmailDraftError {
  code: string
  message: string
  details?: string
}

export function isGmailDraftError(value: unknown): value is GmailDraftError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    'message' in value
  )
}
