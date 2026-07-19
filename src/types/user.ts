import type { ObjectId } from 'mongodb'

export interface GoogleUserInfo {
  id: string
  email: string
  name: string
  picture?: string
}

export interface IUser {
  _id?: ObjectId
  googleId: string
  email: string
  name: string
  picture?: string
  createdAt: Date
  updatedAt: Date
}

export interface UserError {
  code: string
  message: string
}
