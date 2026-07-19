export interface EmailMessage {
  id: string
  threadId: string
  sender: {
    name: string
    email: string
  }
  subject: string
  body: string
  receivedAt: Date
}

export interface DraftReply {
  to: string
  subject: string
  body: string
  threadId: string
}
