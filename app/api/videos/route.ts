import { del, list } from '@vercel/blob'
import { auth } from '@/lib/auth'

export const runtime = 'nodejs'

async function getUser(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  return session?.user ?? null
}

function isOwnedPath(pathname: string, userId: string) {
  return pathname.startsWith(`users/${encodeURIComponent(userId)}/`) && !pathname.split('/').includes('..')
}

export async function GET(request: Request) {
  const user = await getUser(request)
  if (!user) return Response.json({ error: 'Sign in to access your cloud videos.' }, { status: 401 })

  try {
    const { blobs } = await list({
      prefix: `users/${encodeURIComponent(user.id)}/`,
    })

    return Response.json({
      items: blobs.map(({ pathname, size, uploadedAt }) => ({
        pathname,
        name: decodeURIComponent(pathname.split('/').pop() || 'video'),
        size,
        uploadedAt,
      })),
    }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return Response.json({ error: 'Could not load your cloud videos.' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const user = await getUser(request)
  if (!user) return Response.json({ error: 'Sign in to manage your cloud videos.' }, { status: 401 })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const pathname = body && typeof body === 'object' ? (body as Record<string, unknown>).pathname : null
  if (typeof pathname !== 'string' || !isOwnedPath(pathname, user.id)) {
    return Response.json({ error: 'Invalid video.' }, { status: 400 })
  }

  try {
    await del(pathname)
    return Response.json({ removed: true })
  } catch {
    return Response.json({ error: 'Could not remove this cloud video.' }, { status: 500 })
  }
}
