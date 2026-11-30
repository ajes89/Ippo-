import { get } from '@vercel/blob'
import { auth } from '@/lib/auth'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return Response.json({ error: 'Sign in to play your cloud videos.' }, { status: 401 })

  const pathname = new URL(request.url).searchParams.get('pathname')
  const prefix = `users/${encodeURIComponent(session.user.id)}/`
  if (!pathname || !pathname.startsWith(prefix) || pathname.split('/').includes('..')) {
    return Response.json({ error: 'Video not found.' }, { status: 404 })
  }

  try {
    const result = await get(pathname, { access: 'private' })
    if (!result || result.statusCode !== 200) return new Response('Video not found.', { status: 404 })

    return new Response(result.stream, {
      headers: {
        'Content-Type': result.blob.contentType || 'application/octet-stream',
        'Content-Length': String(result.blob.size),
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'attachment',
      },
    })
  } catch {
    return Response.json({ error: 'Could not download this video.' }, { status: 500 })
  }
}
