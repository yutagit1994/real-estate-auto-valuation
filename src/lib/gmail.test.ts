import { describe, it, expect } from 'vitest'
import { parseGmailMessage, htmlToPlainText } from './gmail'
import type { GmailRawMessage } from '@/src/types/gmail'

// Re-export for testing
export { htmlToPlainText }

describe('Gmail utilities', () => {
  describe('parseGmailMessage', () => {
    it('should parse basic text email correctly', () => {
      const rawMessage: GmailRawMessage = {
        id: 'msg-123',
        threadId: 'thread-456',
        labelIds: ['INBOX'],
        snippet: 'Test message',
        historyId: 'history-789',
        internalDate: '1689000000000',
        sizeEstimate: 1024,
        mimeType: 'text/plain',
        payload: {
          partId: '',
          mimeType: 'text/plain',
          headers: [
            { name: 'Subject', value: 'Test Subject' },
            { name: 'From', value: 'sender@example.com' },
            { name: 'To', value: 'recipient@example.com' },
          ],
          body: {
            size: 100,
            data: Buffer.from('This is a test message').toString('base64'),
          },
        },
      }

      const parsed = parseGmailMessage(rawMessage)

      expect(parsed.id).toBe('msg-123')
      expect(parsed.threadId).toBe('thread-456')
      expect(parsed.subject).toBe('Test Subject')
      expect(parsed.from).toBe('sender@example.com')
      expect(parsed.to).toBe('recipient@example.com')
      expect(parsed.body).toContain('This is a test message')
      expect(parsed.isHTML).toBe(false)
    })

    it('should extract name from email address', () => {
      const rawMessage: GmailRawMessage = {
        id: 'msg-123',
        threadId: 'thread-456',
        labelIds: [],
        snippet: 'Test',
        historyId: 'history-789',
        internalDate: '1689000000000',
        sizeEstimate: 1024,
        mimeType: 'text/plain',
        payload: {
          partId: '',
          mimeType: 'text/plain',
          headers: [
            { name: 'From', value: 'John Doe <john@example.com>' },
          ],
          body: { size: 10, data: 'dGVzdA==' },
        },
      }

      const parsed = parseGmailMessage(rawMessage)
      expect(parsed.fromName).toBe('John Doe')
    })

    it('should handle HTML emails with text extraction', () => {
      const htmlContent = '<html><body><h1>Hello</h1><p>This is HTML</p></body></html>'
      const rawMessage: GmailRawMessage = {
        id: 'msg-123',
        threadId: 'thread-456',
        labelIds: [],
        snippet: 'Test',
        historyId: 'history-789',
        internalDate: '1689000000000',
        sizeEstimate: 1024,
        mimeType: 'text/html',
        payload: {
          partId: '',
          mimeType: 'multipart/alternative',
          parts: [
            {
              partId: '0',
              mimeType: 'text/html',
              body: {
                size: htmlContent.length,
                data: Buffer.from(htmlContent).toString('base64'),
              },
            },
          ],
        },
      }

      const parsed = parseGmailMessage(rawMessage)
      expect(parsed.isHTML).toBe(true)
      expect(parsed.body).toContain('Hello')
      expect(parsed.body).toContain('This is HTML')
    })

    it('should handle multipart emails with both text and HTML', () => {
      const rawMessage: GmailRawMessage = {
        id: 'msg-123',
        threadId: 'thread-456',
        labelIds: [],
        snippet: 'Test',
        historyId: 'history-789',
        internalDate: '1689000000000',
        sizeEstimate: 1024,
        mimeType: 'multipart/alternative',
        payload: {
          partId: '',
          mimeType: 'multipart/alternative',
          parts: [
            {
              partId: '0',
              mimeType: 'text/plain',
              body: {
                size: 10,
                data: Buffer.from('Plain text').toString('base64'),
              },
            },
            {
              partId: '1',
              mimeType: 'text/html',
              body: {
                size: 20,
                data: Buffer.from('<p>HTML text</p>').toString('base64'),
              },
            },
          ],
        },
      }

      const parsed = parseGmailMessage(rawMessage)
      expect(parsed.isHTML).toBe(true)
      expect(parsed.htmlBody).toContain('HTML text')
    })

    it('should extract attachments', () => {
      const rawMessage: GmailRawMessage = {
        id: 'msg-123',
        threadId: 'thread-456',
        labelIds: [],
        snippet: 'Test',
        historyId: 'history-789',
        internalDate: '1689000000000',
        sizeEstimate: 1024,
        mimeType: 'multipart/mixed',
        payload: {
          partId: '',
          mimeType: 'multipart/mixed',
          parts: [
            {
              partId: '0',
              mimeType: 'text/plain',
              body: {
                size: 10,
                data: Buffer.from('Text').toString('base64'),
              },
            },
            {
              partId: '1',
              mimeType: 'application/pdf',
              filename: 'document.pdf',
              body: {
                size: 5000,
                attachmentId: 'attach-123',
              },
            },
          ],
        },
      }

      const parsed = parseGmailMessage(rawMessage)
      expect(parsed.attachments).toHaveLength(1)
      expect(parsed.attachments[0].filename).toBe('document.pdf')
      expect(parsed.attachments[0].mimeType).toBe('application/pdf')
      expect(parsed.attachments[0].attachmentId).toBe('attach-123')
    })

    it('should handle missing headers gracefully', () => {
      const rawMessage: GmailRawMessage = {
        id: 'msg-123',
        threadId: 'thread-456',
        labelIds: [],
        snippet: 'Test',
        historyId: 'history-789',
        internalDate: '1689000000000',
        sizeEstimate: 1024,
        mimeType: 'text/plain',
        payload: {
          partId: '',
          mimeType: 'text/plain',
          headers: [],
          body: {
            size: 10,
            data: Buffer.from('Text').toString('base64'),
          },
        },
      }

      const parsed = parseGmailMessage(rawMessage)
      expect(parsed.subject).toBe('(No Subject)')
      expect(parsed.from).toBe('')
    })
  })

  describe('htmlToPlainText', () => {
    it('should strip HTML tags', () => {
      const html = '<h1>Title</h1><p>Content</p>'
      const result = htmlToPlainText(html)
      expect(result).not.toContain('<')
      expect(result).not.toContain('>')
      expect(result).toContain('Title')
      expect(result).toContain('Content')
    })

    it('should remove script tags', () => {
      const html = '<p>Text</p><script>alert("xss")</script><p>More</p>'
      const result = htmlToPlainText(html)
      expect(result).not.toContain('alert')
      expect(result).not.toContain('script')
    })

    it('should remove style tags', () => {
      const html = '<p>Text</p><style>body { color: red; }</style><p>More</p>'
      const result = htmlToPlainText(html)
      expect(result).not.toContain('color')
      expect(result).not.toContain('style')
    })

    it('should decode HTML entities', () => {
      const html = '<p>&lt;tag&gt; &amp; &quot;quote&quot;</p>'
      const result = htmlToPlainText(html)
      expect(result).toContain('<tag>')
      expect(result).toContain('&')
      expect(result).toContain('"quote"')
    })

    it('should convert line breaks', () => {
      const html = '<p>Line 1</p><p>Line 2</p>'
      const result = htmlToPlainText(html)
      expect(result).toContain('\n')
    })

    it('should handle list items', () => {
      const html = '<ul><li>Item 1</li><li>Item 2</li></ul>'
      const result = htmlToPlainText(html)
      expect(result).toContain('• Item 1')
      expect(result).toContain('• Item 2')
    })
  })
})
