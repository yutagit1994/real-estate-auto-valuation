import type {
  GmailDraftCreationInput,
  GmailDraftCreationResult,
  GmailDraftError,
} from '@/src/types/gmail-draft'

const GMAIL_API_ENDPOINT = 'https://www.googleapis.com/gmail/v1/users/me'

function buildRFC2822Email(
  from: string,
  to: string,
  subject: string,
  body: string,
  threadId: string,
  inReplyTo?: string
): string {
  // Escape headers for RFC 2822
  const escapeHeader = (header: string): string => {
    return header.replace(/\r/g, '').replace(/\n/g, ' ')
  }

  let email = `From: ${escapeHeader(from)}\r\n`
  email += `To: ${escapeHeader(to)}\r\n`
  email += `Subject: ${escapeHeader(subject)}\r\n`

  // Add threading headers
  email += `Thread-Index: 01\r\n`
  if (inReplyTo) {
    email += `In-Reply-To: <${inReplyTo}>\r\n`
    email += `References: <${inReplyTo}>\r\n`
  }

  email += `Content-Type: text/plain; charset=UTF-8\r\n`
  email += `MIME-Version: 1.0\r\n`
  email += `\r\n`
  email += body

  return email
}

function encodeBase64URL(str: string): string {
  return Buffer.from(str, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

export async function createGmailDraft(
  input: GmailDraftCreationInput
): Promise<GmailDraftCreationResult | GmailDraftError> {
  try {
    // Require recipient email
    if (!input.recipientEmail) {
      return {
        code: 'MISSING_RECIPIENT',
        message: 'Recipient email is required to create draft',
      }
    }

    // Get user info to determine sender email
    const userInfoResponse = await fetch(`${GMAIL_API_ENDPOINT}/profile`, {
      headers: {
        Authorization: `Bearer ${input.accessToken}`,
      },
    })

    if (!userInfoResponse.ok) {
      if (userInfoResponse.status === 401) {
        return {
          code: 'UNAUTHORIZED',
          message: 'Invalid or expired access token',
        }
      }
      return {
        code: 'GMAIL_API_ERROR',
        message: 'Failed to fetch user profile',
        details: `Status: ${userInfoResponse.status}`,
      }
    }

    const userInfo = (await userInfoResponse.json()) as { emailAddress?: string }
    const senderEmail = userInfo.emailAddress

    if (!senderEmail) {
      return {
        code: 'MISSING_SENDER',
        message: 'Could not determine sender email from Gmail profile',
      }
    }

    // Build email message
    const rfcEmail = buildRFC2822Email(
      senderEmail,
      input.recipientEmail,
      `Re: ${input.subject}`,
      input.body,
      input.threadId,
      input.originalMessageId
    )

    // Encode to base64url
    const encodedEmail = encodeBase64URL(rfcEmail)

    // Create draft
    const draftResponse = await fetch(
      `${GMAIL_API_ENDPOINT}/drafts`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${input.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: {
            raw: encodedEmail,
            threadId: input.threadId,
          },
        }),
      }
    )

    if (!draftResponse.ok) {
      if (draftResponse.status === 401) {
        return {
          code: 'UNAUTHORIZED',
          message: 'Invalid or expired access token',
        }
      }
      if (draftResponse.status === 404) {
        return {
          code: 'THREAD_NOT_FOUND',
          message: 'Original thread not found in Gmail',
        }
      }
      const errorBody = await draftResponse.text()
      return {
        code: 'GMAIL_API_ERROR',
        message: 'Failed to create Gmail draft',
        details: `Status: ${draftResponse.status}, Body: ${errorBody.substring(0, 200)}`,
      }
    }

    const draftData = (await draftResponse.json()) as {
      id?: string
      message?: { id?: string; threadId?: string }
    }

    const draftId = draftData.id
    const messageId = draftData.message?.id
    const returnThreadId = draftData.message?.threadId

    if (!draftId || !messageId) {
      return {
        code: 'INVALID_RESPONSE',
        message: 'Gmail API returned incomplete response',
      }
    }

    return {
      draftId,
      threadId: returnThreadId || input.threadId,
      messageId,
      status: 'draft',
    }
  } catch (error) {
    if (error instanceof Error) {
      return {
        code: 'CREATION_ERROR',
        message: 'Failed to create Gmail draft',
        details: error.message,
      }
    }
    return {
      code: 'UNKNOWN_ERROR',
      message: 'Unknown error creating Gmail draft',
    }
  }
}
