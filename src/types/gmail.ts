export interface GmailAttachment {
  filename: string
  mimeType: string
  size: number
  attachmentId: string
}

export interface GmailMessagePart {
  partId: string
  mimeType: string
  filename?: string
  headers?: Array<{
    name: string
    value: string
  }>
  body?: {
    size: number
    data?: string
    attachmentId?: string
  }
  parts?: GmailMessagePart[]
}

export interface GmailRawMessage {
  id: string
  threadId: string
  labelIds: string[]
  snippet: string
  historyId: string
  internalDate: string
  payload: GmailMessagePart
  sizeEstimate: number
  mimeType: string
}

export interface ParsedGmailMessage {
  id: string
  threadId: string
  subject: string
  from: string
  fromName: string
  to: string
  cc?: string
  bcc?: string
  receivedAt: Date
  snippet: string
  body: string
  htmlBody?: string
  attachments: GmailAttachment[]
  isHTML: boolean
  labels: string[]
}

export interface GmailError {
  code: string
  message: string
  description?: string
}
