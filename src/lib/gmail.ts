import type { EmailMessage, DraftReply } from '@/src/types/email'
import type {
  GmailRawMessage,
  ParsedGmailMessage,
  GmailMessagePart,
  GmailAttachment,
  GmailError,
} from '@/src/types/gmail'

const GMAIL_API_BASE = 'https://www.googleapis.com/gmail/v1/users/me'

export async function fetchGmailMessages(
  accessToken: string,
  maxResults: number = 10
): Promise<ParsedGmailMessage[] | GmailError> {
  try {
    const listResponse = await fetch(`${GMAIL_API_BASE}/messages?maxResults=${maxResults}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!listResponse.ok) {
      return {
        code: 'GMAIL_LIST_ERROR',
        message: 'Failed to fetch messages from Gmail',
        description: `HTTP ${listResponse.status}`,
      }
    }

    const listData = await listResponse.json()
    const messageIds = listData.messages?.map((m: { id: string }) => m.id) || []

    if (messageIds.length === 0) {
      return []
    }

    const messages: ParsedGmailMessage[] = []

    for (const messageId of messageIds) {
      const message = await fetchAndParseGmailMessage(accessToken, messageId)
      if (!('code' in message)) {
        messages.push(message)
      }
    }

    return messages
  } catch (error) {
    return {
      code: 'GMAIL_FETCH_ERROR',
      message: 'An error occurred while fetching Gmail messages',
      description: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

async function fetchAndParseGmailMessage(
  accessToken: string,
  messageId: string
): Promise<ParsedGmailMessage | GmailError> {
  try {
    const response = await fetch(`${GMAIL_API_BASE}/messages/${messageId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      return {
        code: 'GMAIL_MESSAGE_ERROR',
        message: `Failed to fetch message ${messageId}`,
        description: `HTTP ${response.status}`,
      }
    }

    const rawMessage: GmailRawMessage = await response.json()
    return parseGmailMessage(rawMessage)
  } catch (error) {
    return {
      code: 'MESSAGE_PARSE_ERROR',
      message: 'An error occurred while parsing the message',
      description: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export function parseGmailMessage(rawMessage: GmailRawMessage): ParsedGmailMessage {
  const headers = extractHeaders(rawMessage.payload)

  const body = extractMessageBody(rawMessage.payload)
  const attachments = extractAttachments(rawMessage.payload)

  return {
    id: rawMessage.id,
    threadId: rawMessage.threadId,
    subject: headers.subject || '(No Subject)',
    from: headers.from || '',
    fromName: extractNameFromEmail(headers.from || ''),
    to: headers.to || '',
    cc: headers.cc,
    bcc: headers.bcc,
    receivedAt: new Date(parseInt(rawMessage.internalDate)),
    snippet: rawMessage.snippet,
    body: body.text,
    htmlBody: body.html,
    attachments,
    isHTML: body.isHTML,
    labels: rawMessage.labelIds || [],
  }
}

interface ExtractedHeaders {
  subject?: string
  from?: string
  to?: string
  cc?: string
  bcc?: string
  date?: string
}

function extractHeaders(part: GmailMessagePart): ExtractedHeaders {
  const headers: ExtractedHeaders = {}

  if (part.headers) {
    for (const header of part.headers) {
      const name = header.name.toLowerCase()
      if (name === 'subject') headers.subject = header.value
      if (name === 'from') headers.from = header.value
      if (name === 'to') headers.to = header.value
      if (name === 'cc') headers.cc = header.value
      if (name === 'bcc') headers.bcc = header.value
      if (name === 'date') headers.date = header.value
    }
  }

  if (part.parts) {
    for (const subpart of part.parts) {
      const subHeaders = extractHeaders(subpart)
      Object.assign(headers, subHeaders)
    }
  }

  return headers
}

interface MessageBody {
  text: string
  html?: string
  isHTML: boolean
}

function extractMessageBody(part: GmailMessagePart): MessageBody {
  const result: MessageBody = {
    text: '',
    isHTML: false,
  }

  if (!part.parts) {
    if (part.mimeType === 'text/plain' && part.body?.data) {
      result.text = decodeBase64(part.body.data)
      result.isHTML = false
    } else if (part.mimeType === 'text/html' && part.body?.data) {
      const html = decodeBase64(part.body.data)
      result.html = html
      result.text = htmlToPlainText(html)
      result.isHTML = true
    }
    return result
  }

  let htmlPart: GmailMessagePart | undefined
  let textPart: GmailMessagePart | undefined

  for (const subpart of part.parts) {
    if (subpart.mimeType === 'text/plain' && !textPart) {
      textPart = subpart
    } else if (subpart.mimeType === 'text/html' && !htmlPart) {
      htmlPart = subpart
    }
  }

  if (htmlPart) {
    const html = htmlPart.body?.data ? decodeBase64(htmlPart.body.data) : ''
    result.html = html
    result.text = htmlToPlainText(html)
    result.isHTML = true
  } else if (textPart) {
    result.text = textPart.body?.data ? decodeBase64(textPart.body.data) : ''
    result.isHTML = false
  }

  return result
}

function extractAttachments(part: GmailMessagePart): GmailAttachment[] {
  const attachments: GmailAttachment[] = []

  function traverse(p: GmailMessagePart) {
    if (p.filename) {
      attachments.push({
        filename: p.filename,
        mimeType: p.mimeType,
        size: p.body?.size || 0,
        attachmentId: p.body?.attachmentId || '',
      })
    }

    if (p.parts) {
      for (const subpart of p.parts) {
        traverse(subpart)
      }
    }
  }

  traverse(part)
  return attachments
}

function decodeBase64(data: string): string {
  try {
    const buffer = Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64')
    return buffer.toString('utf-8')
  } catch {
    return ''
  }
}

export function htmlToPlainText(html: string): string {
  let text = html

  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  text = text.replace(/<br\s*\/?>/gi, '\n')
  text = text.replace(/<\/p>/gi, '\n')
  text = text.replace(/<\/div>/gi, '\n')
  text = text.replace(/<\/li>/gi, '\n')
  text = text.replace(/<li[^>]*>/gi, '• ')
  text = text.replace(/<[^>]+>/g, '')
  text = text.replace(/&nbsp;/g, ' ')
  text = text.replace(/&lt;/g, '<')
  text = text.replace(/&gt;/g, '>')
  text = text.replace(/&quot;/g, '"')
  text = text.replace(/&amp;/g, '&')
  text = text.replace(/\n\s*\n/g, '\n')
  text = text.trim()

  return text
}

function extractNameFromEmail(email: string): string {
  if (!email) return ''

  const match = email.match(/^([^<]*)<[^>]+>$/)
  if (match) {
    return match[1].trim().replace(/^"|"$/g, '')
  }

  return email
}

export async function getPropertyEmails(accessToken: string): Promise<EmailMessage[]> {
  const messages = await fetchGmailMessages(accessToken)

  if ('code' in messages) {
    return []
  }

  return messages.map((msg) => ({
    id: msg.id,
    threadId: msg.threadId,
    sender: {
      name: msg.fromName,
      email: msg.from,
    },
    subject: msg.subject,
    body: msg.body,
    receivedAt: msg.receivedAt,
  }))
}

export async function saveDraftReply(
  _accessToken: string,
  _reply: DraftReply
): Promise<string> {
  throw new Error('Not implemented')
}

const LABEL_NAMES: { [key: string]: string } = {
  '査定候補': 'Label_1',
  '査定済み': 'Label_2',
  '査定要確認': 'Label_3',
  '査定エラー': 'Label_4',
}

export async function fetchGmailMessagesByLabel(
  accessToken: string,
  labels: string[],
  maxResults: number = 5
): Promise<ParsedGmailMessage[] | GmailError> {
  try {
    const labelQuery = labels
      .map((label) => {
        const hasNegation = label.startsWith('-')
        const cleanLabel = label.replace('-', '')
        const operator = hasNegation ? '-label:' : 'label:'
        return `${operator}${cleanLabel}`
      })
      .join(' ')

    const query = `${labelQuery} has:attachment is:unread`

    const listResponse = await fetch(
      `${GMAIL_API_BASE}/messages?q=${encodeURIComponent(query)}&maxResults=${maxResults}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    )

    if (!listResponse.ok) {
      return {
        code: 'GMAIL_LABEL_FILTER_ERROR',
        message: 'Failed to fetch messages by label',
        description: `HTTP ${listResponse.status}`,
      }
    }

    const listData = await listResponse.json()
    const messageIds = listData.messages?.map((m: { id: string }) => m.id) || []

    if (messageIds.length === 0) {
      return []
    }

    const messages: ParsedGmailMessage[] = []

    for (const messageId of messageIds) {
      const message = await fetchAndParseGmailMessage(accessToken, messageId)
      if (!('code' in message)) {
        messages.push(message)
      }
    }

    return messages
  } catch (error) {
    return {
      code: 'GMAIL_FETCH_BY_LABEL_ERROR',
      message: 'An error occurred while fetching messages by label',
      description: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function modifyGmailMessageLabel(
  accessToken: string,
  messageId: string,
  labelName: string,
  action: 'add' | 'remove'
): Promise<boolean | GmailError> {
  try {
    const labelId = LABEL_NAMES[labelName]
    if (!labelId) {
      return {
        code: 'INVALID_LABEL',
        message: `Label not found: ${labelName}`,
      }
    }

    const body = action === 'add'
      ? { addLabelIds: [labelId] }
      : { removeLabelIds: [labelId] }

    const response = await fetch(`${GMAIL_API_BASE}/messages/${messageId}/modify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      return {
        code: 'GMAIL_LABEL_MODIFY_ERROR',
        message: `Failed to ${action} label`,
        description: `HTTP ${response.status}`,
      }
    }

    return true
  } catch (error) {
    return {
      code: 'GMAIL_LABEL_MODIFY_ERROR',
      message: 'An error occurred while modifying labels',
      description: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
