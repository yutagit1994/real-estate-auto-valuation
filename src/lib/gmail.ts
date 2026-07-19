import type { EmailMessage, DraftReply } from '@/src/types/email'

export async function getPropertyEmails(_accessToken: string): Promise<EmailMessage[]> {
  // TODO: Implement Gmail API integration to fetch property inquiry emails
  throw new Error('Not implemented')
}

export async function extractPropertyInfo(_emailBody: string): Promise<Record<string, unknown>> {
  // TODO: Implement OpenAI API integration to extract property information from email
  throw new Error('Not implemented')
}

export async function saveDraftReply(
  _accessToken: string,
  _reply: DraftReply
): Promise<string> {
  // TODO: Implement Gmail API integration to save reply as draft
  throw new Error('Not implemented')
}
