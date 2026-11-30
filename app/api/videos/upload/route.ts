import { handleUpload } from '@vercel/blob/client'
import { auth } from '@/lib/auth'

export const runtime = 'nodejs'

const videoTypes = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska',
  'video/mkv',
  'video/avi',
  'application/octet-stream',
]
const videoExtensions = /\.(mkv|mp4|m4v|webm|mov|avi)$/i

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid upload request.' }, { status: 400 })
  }

  try {
    const response = await handleUpload({
      request,
      body: body as Parameters<typeof handleUpload>[0]['body'],
      onBeforeGenerateToken: async (pathname) => {
        const session = await auth.api.getSession({ headers: request.headers })
        if (!session?.user) throw new Error('Authentication required.')

        const prefix = `users/${encodeURIComponent(session.user.id)}/`
        if (!pathname.startsWith(prefix) || !videoExtensions.test(pathname)) {
          throw new Error('Invalid video upload path.')
        }

        return {
          allowedContentTypes: videoTypes,
          maximumSizeInBytes: 5 * 1024 * 1024 * 1024,
          addRandomSuffix: false,
          tokenPayload: session.user.id,
        }
      },
    })

    return Response.json(response)
  } catch {
    return Response.json({ error: 'Video upload could not be authorized.' }, { status: 401 })
  }
}
