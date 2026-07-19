import { ObjectId } from 'mongodb'
import { connectToDatabase } from '@/src/lib/mongodb'
import { logErrorSecurely } from '@/src/lib/error-logger'
import type { IUser, GoogleUserInfo, UserError } from '@/src/types/user'

export async function getOrCreateUser(googleInfo: GoogleUserInfo): Promise<IUser | UserError> {
  try {
    const { db } = await connectToDatabase()

    let user = await db.collection('users').findOne({
      googleId: googleInfo.id,
    })

    if (user) {
      await db.collection('users').updateOne(
        { googleId: googleInfo.id },
        {
          $set: {
            email: googleInfo.email,
            name: googleInfo.name,
            picture: googleInfo.picture,
            updatedAt: new Date(),
          },
        }
      )

      user = await db.collection('users').findOne({
        googleId: googleInfo.id,
      })

      return user as IUser
    }

    const newUser: Omit<IUser, '_id'> = {
      googleId: googleInfo.id,
      email: googleInfo.email,
      name: googleInfo.name,
      picture: googleInfo.picture,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection('users').insertOne(newUser)

    return {
      ...newUser,
      _id: result.insertedId,
    }
  } catch (error) {
    logErrorSecurely('getOrCreateUser', error)
    return {
      code: 'USER_CREATE_ERROR',
      message: 'Failed to create or get user',
    }
  }
}

export async function getUserById(userId: string): Promise<IUser | null | UserError> {
  try {
    const { db } = await connectToDatabase()
    const user = await db.collection('users').findOne({
      _id: new ObjectId(userId),
    })

    return user as IUser | null
  } catch (error) {
    logErrorSecurely('getUserById', error)
    return {
      code: 'USER_FETCH_ERROR',
      message: 'Failed to fetch user',
    }
  }
}

export function isUserError(value: unknown): value is UserError {
  return typeof value === 'object' && value !== null && 'code' in value && 'message' in value
}
