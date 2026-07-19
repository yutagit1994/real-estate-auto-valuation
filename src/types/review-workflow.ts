export type ReviewStatus = 'pending_review' | 'needs_revision' | 'approved' | 'rejected' | 'sent'

export interface IPropertyReview {
  _id?: string
  propertyId: string
  userId: string
  messageId: string
  status: ReviewStatus
  extractedData: Record<string, any>
  valuationData: Record<string, any>
  draftData: {
    subject: string
    body: string
    draftId?: string
  }
  notes?: string
  approvedAt?: Date
  rejectedAt?: Date
  rejectionReason?: string
  createdAt: Date
  updatedAt: Date
}

export interface AuditLogEntry {
  _id?: string
  reviewId: string
  userId: string
  action: 'created' | 'updated' | 'approved' | 'rejected' | 'revised'
  changedFields: Record<string, { before: any; after: any }>
  reason?: string
  createdAt: Date
}
