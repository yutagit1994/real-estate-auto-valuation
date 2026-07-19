import { logErrorSecurely } from '@/src/lib/error-logger'
import type { GoogleUserInfo } from '@/src/types/user'

const GOOGLE_USERINFO_ENDPOINT = 'https://www.googleapis.com/oauth2/v2/userinfo'

export async function getGoogleUserInfo(accessToken: string): Promise<GoogleUserInfo | null> {
  try {
    const response = await fetch(GOOGLE_USERINFO_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      logErrorSecurely('getGoogleUserInfo', `HTTP ${response.status}: ${response.statusText}`)
      return null
    }

    const data = await response.json()

    return {
      id: data.id,
      email: data.email,
      name: data.name,
      picture: data.picture,
    }
  } catch (error) {
    logErrorSecurely('getGoogleUserInfo', error)
    return null
  }
}
