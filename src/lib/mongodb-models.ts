import { ObjectId } from 'mongodb'
import { connectToDatabase } from '@/src/lib/mongodb'
import type {
  IProperty,
  IValuation,
  IComparableProperty,
  IReplyDraft,
  IAuditLog,
  IProcessingRecord,
  IProcessingLimit,
  DatabaseError,
} from '@/src/types/mongodb-models'
import type { IPropertyReview } from '@/src/types/review-workflow'

export async function saveProperty(property: Omit<IProperty, '_id'>): Promise<IProperty | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const result = await db.collection('properties').insertOne(property)

    return {
      ...property,
      _id: result.insertedId,
    }
  } catch (error) {
    return {
      code: 'PROPERTY_SAVE_ERROR',
      message: 'Failed to save property',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getProperty(propertyId: string, userId: string): Promise<IProperty | null | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const property = await db.collection('properties').findOne({
      _id: new ObjectId(propertyId),
      userId,
    })

    return property as IProperty | null
  } catch (error) {
    return {
      code: 'PROPERTY_FETCH_ERROR',
      message: 'Failed to fetch property',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getUserProperties(userId: string, limit: number = 50): Promise<IProperty[] | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const properties = await db
      .collection('properties')
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray()

    return properties as IProperty[]
  } catch (error) {
    return {
      code: 'PROPERTIES_FETCH_ERROR',
      message: 'Failed to fetch user properties',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function saveValuation(valuation: Omit<IValuation, '_id'>): Promise<IValuation | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const result = await db.collection('valuations').insertOne(valuation)

    return {
      ...valuation,
      _id: result.insertedId,
    }
  } catch (error) {
    return {
      code: 'VALUATION_SAVE_ERROR',
      message: 'Failed to save valuation',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getValuation(valuationId: string, userId: string): Promise<IValuation | null | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const valuation = await db.collection('valuations').findOne({
      _id: new ObjectId(valuationId),
      userId,
    })

    return valuation as IValuation | null
  } catch (error) {
    return {
      code: 'VALUATION_FETCH_ERROR',
      message: 'Failed to fetch valuation',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getPropertyValuationHistory(propertyId: string, userId: string): Promise<IValuation[] | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const valuations = await db
      .collection('valuations')
      .find({ propertyId, userId })
      .sort({ createdAt: -1 })
      .toArray()

    return valuations as IValuation[]
  } catch (error) {
    return {
      code: 'VALUATION_HISTORY_ERROR',
      message: 'Failed to fetch valuation history',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function saveComparableProperty(
  comparable: Omit<IComparableProperty, '_id'>
): Promise<IComparableProperty | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const result = await db.collection('comparable_properties').insertOne(comparable)

    return {
      ...comparable,
      _id: result.insertedId,
    }
  } catch (error) {
    return {
      code: 'COMPARABLE_SAVE_ERROR',
      message: 'Failed to save comparable property',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function saveReplyDraft(draft: Omit<IReplyDraft, '_id'>): Promise<IReplyDraft | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const result = await db.collection('reply_drafts').insertOne(draft)

    return {
      ...draft,
      _id: result.insertedId,
    }
  } catch (error) {
    return {
      code: 'REPLY_DRAFT_SAVE_ERROR',
      message: 'Failed to save reply draft',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getReplyDraft(draftId: string, userId: string): Promise<IReplyDraft | null | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const draft = await db.collection('reply_drafts').findOne({
      _id: new ObjectId(draftId),
      userId,
    })

    return draft as IReplyDraft | null
  } catch (error) {
    return {
      code: 'REPLY_DRAFT_FETCH_ERROR',
      message: 'Failed to fetch reply draft',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function logAuditEvent(log: Omit<IAuditLog, '_id'>): Promise<IAuditLog | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const result = await db.collection('audit_logs').insertOne(log)

    return {
      ...log,
      _id: result.insertedId,
    }
  } catch (error) {
    return {
      code: 'AUDIT_LOG_ERROR',
      message: 'Failed to log audit event',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getPropertyReplyDrafts(propertyId: string, userId: string): Promise<IReplyDraft[] | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const drafts = await db
      .collection('reply_drafts')
      .find({ propertyId, userId })
      .sort({ createdAt: -1 })
      .toArray()

    return drafts as IReplyDraft[]
  } catch (error) {
    return {
      code: 'REPLY_DRAFTS_FETCH_ERROR',
      message: 'Failed to fetch reply drafts',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function saveProcessingRecord(
  record: Omit<IProcessingRecord, '_id'>
): Promise<IProcessingRecord | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const result = await db.collection('processing_records').insertOne(record)

    return {
      ...record,
      _id: result.insertedId,
    }
  } catch (error) {
    return {
      code: 'PROCESSING_RECORD_SAVE_ERROR',
      message: 'Failed to save processing record',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getProcessingRecord(
  messageId: string,
  userId: string
): Promise<IProcessingRecord | null | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const record = await db.collection('processing_records').findOne({
      messageId,
      userId,
    })

    return record as IProcessingRecord | null
  } catch (error) {
    return {
      code: 'PROCESSING_RECORD_FETCH_ERROR',
      message: 'Failed to fetch processing record',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getProcessingLimitForDate(
  userId: string,
  date: string
): Promise<IProcessingLimit | null | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const limit = await db.collection('processing_limits').findOne({
      userId,
      date,
    })

    return limit as IProcessingLimit | null
  } catch (error) {
    return {
      code: 'PROCESSING_LIMIT_FETCH_ERROR',
      message: 'Failed to fetch processing limit',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function updateProcessingLimit(
  userId: string,
  date: string,
  incrementCount: number,
  tokensUsed: number
): Promise<IProcessingLimit | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const result = await db.collection('processing_limits').findOneAndUpdate(
      { userId, date },
      {
        $inc: {
          processedCount: incrementCount,
          openaiTotalTokens: tokensUsed,
        },
        $set: {
          updatedAt: new Date(),
        },
      },
      { upsert: true, returnDocument: 'after' }
    )

    if (!result || result.value === null) {
      throw new Error('Failed to update processing limit')
    }

    return result.value
  } catch (error) {
    return {
      code: 'PROCESSING_LIMIT_UPDATE_ERROR',
      message: 'Failed to update processing limit',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getUserPropertiesForBatch(
  userId: string,
  limit: number = 5
): Promise<IProperty[] | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const properties = await db
      .collection('properties')
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray()

    return properties as IProperty[]
  } catch (error) {
    return {
      code: 'BATCH_PROPERTIES_FETCH_ERROR',
      message: 'Failed to fetch properties for batch',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function savePropertyReview(
  review: Omit<IPropertyReview, '_id'>
): Promise<IPropertyReview | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const result = await db.collection('property_reviews').insertOne(review)

    return {
      ...review,
      _id: result.insertedId.toString(),
    }
  } catch (error) {
    return {
      code: 'REVIEW_SAVE_ERROR',
      message: 'Failed to save review',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getPropertyReview(
  reviewId: string,
  userId: string
): Promise<IPropertyReview | null | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const review = await db.collection('property_reviews').findOne({
      _id: new ObjectId(reviewId),
      userId,
    })

    if (!review) return null

    return {
      ...review,
      _id: review._id.toString(),
    } as IPropertyReview
  } catch (error) {
    return {
      code: 'REVIEW_FETCH_ERROR',
      message: 'Failed to fetch review',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getUserReviewsByStatus(
  userId: string,
  status?: string,
  limit: number = 20
): Promise<IPropertyReview[] | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const query = { userId, ...(status && { status }) }
    const reviews = await db
      .collection('property_reviews')
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray()

    return reviews.map((review) => ({
      ...review,
      _id: review._id.toString(),
    })) as IPropertyReview[]
  } catch (error) {
    return {
      code: 'REVIEWS_FETCH_ERROR',
      message: 'Failed to fetch reviews',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function updatePropertyReviewStatus(
  reviewId: string,
  userId: string,
  status: string,
  reason?: string
): Promise<IPropertyReview | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const updateData: Record<string, any> = {
      status,
      updatedAt: new Date(),
    }

    if (status === 'approved') {
      updateData.approvedAt = new Date()
    } else if (status === 'rejected') {
      updateData.rejectedAt = new Date()
      if (reason) {
        updateData.rejectionReason = reason
      }
    }

    const result = await db.collection('property_reviews').findOneAndUpdate(
      {
        _id: new ObjectId(reviewId),
        userId,
      },
      {
        $set: updateData,
      },
      { returnDocument: 'after' }
    )

    if (!result || result.value === null) {
      return {
        code: 'REVIEW_NOT_FOUND',
        message: 'Review not found',
        details: 'The review you are trying to update does not exist',
      }
    }

    return {
      ...result.value,
      _id: result.value._id.toString(),
    } as IPropertyReview
  } catch (error) {
    return {
      code: 'REVIEW_UPDATE_ERROR',
      message: 'Failed to update review',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function getReviewCountsByStatus(userId: string): Promise<Record<string, number> | DatabaseError> {
  try {
    const { db } = await connectToDatabase()
    const result = await db
      .collection('property_reviews')
      .aggregate([
        { $match: { userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ])
      .toArray()

    const counts: Record<string, number> = {
      pending_review: 0,
      needs_revision: 0,
      approved: 0,
      rejected: 0,
      sent: 0,
    }

    result.forEach((doc) => {
      counts[doc._id] = doc.count
    })

    return counts
  } catch (error) {
    return {
      code: 'REVIEW_COUNT_ERROR',
      message: 'Failed to fetch review counts',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export function isDatabaseError(value: unknown): value is DatabaseError {
  return typeof value === 'object' && value !== null && 'code' in value && 'message' in value
}
