import type { MongoClient, Db } from 'mongodb'

let cachedClient: MongoClient | null = null
let cachedDb: Db | null = null

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb }
  }

  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error('MONGODB_URI is not defined')
  }

  try {
    const { MongoClient } = await import('mongodb')
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 2,
    })

    await client.connect()
    const db = client.db('real-estate-valuation')

    cachedClient = client
    cachedDb = db

    return { client, db }
  } catch (error) {
    throw new Error(`Failed to connect to MongoDB: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export async function disconnectFromDatabase(): Promise<void> {
  if (cachedClient) {
    await cachedClient.close()
    cachedClient = null
    cachedDb = null
  }
}

export function getDatabase(): Db {
  if (!cachedDb) {
    throw new Error('Database not connected. Call connectToDatabase first.')
  }
  return cachedDb
}
