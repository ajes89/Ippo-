import { randomUUID } from 'node:crypto'
import { and, desc, eq, sql } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { animeWordProgress, userAnime } from '@/lib/db/schema'

export const runtime = 'nodejs'

async function getUserId(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  return session?.user.id ?? null
}

function json(data: unknown, status = 200) {
  return Response.json(data, { status })
}

function validAnimeId(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9]\d{0,8}$/.test(value)
}

function safeCoverImage(value: unknown) {
  if (typeof value !== 'string' || value.length > 2048) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === 'cdn.myanimelist.net' ? url.href : null
  } catch {
    return null
  }
}

export async function GET(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return json({ error: 'Authentication required.' }, 401)

  const animeId = new URL(request.url).searchParams.get('animeId')
  if (animeId) {
    if (!validAnimeId(animeId)) return json({ error: 'Invalid anime.' }, 400)
    const [anime] = await db
      .select({ animeId: userAnime.animeId })
      .from(userAnime)
      .where(and(eq(userAnime.userId, userId), eq(userAnime.animeId, animeId)))
      .limit(1)
    if (!anime) return json({ error: 'Anime not found.' }, 404)

    const progress = await db
      .select({ word: animeWordProgress.word, level: animeWordProgress.level, occurrences: animeWordProgress.occurrences })
      .from(animeWordProgress)
      .where(and(eq(animeWordProgress.userId, userId), eq(animeWordProgress.animeId, animeId)))
    return json({ progress })
  }

  const items = await db
    .select({
      animeId: userAnime.animeId,
      title: userAnime.title,
      coverImage: userAnime.coverImage,
      synopsis: userAnime.synopsis,
      addedAt: userAnime.addedAt,
      totalWords: sql<number>`count(${animeWordProgress.word})::int`,
      knownWords: sql<number>`count(${animeWordProgress.word}) filter (where ${animeWordProgress.level} >= 3)::int`,
    })
    .from(userAnime)
    .leftJoin(
      animeWordProgress,
      and(
        eq(animeWordProgress.userId, userId),
        eq(animeWordProgress.animeId, userAnime.animeId),
      ),
    )
    .where(eq(userAnime.userId, userId))
    .groupBy(userAnime.id)
    .orderBy(desc(userAnime.addedAt))

  return json({ items })
}

export async function POST(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return json({ error: 'Authentication required.' }, 401)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }

  if (!body || typeof body !== 'object') return json({ error: 'Invalid request.' }, 400)
  const data = body as Record<string, unknown>
  if (!validAnimeId(data.animeId) || typeof data.title !== 'string' || !data.title.trim()) {
    return json({ error: 'Anime details are incomplete.' }, 400)
  }

  const title = data.title.trim().slice(0, 200)
  const synopsis = typeof data.synopsis === 'string' ? data.synopsis.trim().slice(0, 3000) : null
  const coverImage = safeCoverImage(data.coverImage)

  try {
    await db
      .insert(userAnime)
      .values({ id: randomUUID(), userId, animeId: data.animeId, title, coverImage, synopsis })
      .onConflictDoUpdate({
        target: [userAnime.userId, userAnime.animeId],
        set: { title, coverImage, synopsis },
      })
    return json({ saved: true }, 201)
  } catch {
    return json({ error: 'Could not save this anime.' }, 500)
  }
}

export async function PUT(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return json({ error: 'Authentication required.' }, 401)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }

  if (!body || typeof body !== 'object') return json({ error: 'Invalid request.' }, 400)
  const data = body as Record<string, unknown>
  if (!validAnimeId(data.animeId) || !Array.isArray(data.progress) || data.progress.length > 5000) {
    return json({ error: 'Invalid progress update.' }, 400)
  }

  const [anime] = await db
    .select({ animeId: userAnime.animeId })
    .from(userAnime)
    .where(and(eq(userAnime.userId, userId), eq(userAnime.animeId, data.animeId)))
    .limit(1)
  if (!anime) return json({ error: 'Anime not found in this account.' }, 404)

  const updates = new Map<string, { word: string; level: number; occurrences: number }>()
  for (const item of data.progress) {
    if (!item || typeof item !== 'object') return json({ error: 'Invalid progress update.' }, 400)
    const entry = item as Record<string, unknown>
    if (
      typeof entry.word !== 'string' ||
      entry.word.length > 48 ||
      !/[\u3040-\u30ff\u3400-\u9fff々]/u.test(entry.word) ||
      !Number.isInteger(entry.level) ||
      Number(entry.level) < 0 ||
      Number(entry.level) > 4
    ) {
      return json({ error: 'Invalid progress entry.' }, 400)
    }
    const occurrences = Number.isInteger(entry.occurrences) ? Number(entry.occurrences) : 1
    if (occurrences < 1 || occurrences > 100000) return json({ error: 'Invalid occurrence count.' }, 400)
    updates.set(entry.word, { word: entry.word, level: Number(entry.level), occurrences })
  }

  const rows = [...updates.values()].map((entry) => ({
    userId,
    animeId: data.animeId as string,
    ...entry,
    updatedAt: new Date(),
  }))

  try {
    if (rows.length) {
      await db
        .insert(animeWordProgress)
        .values(rows)
        .onConflictDoUpdate({
          target: [animeWordProgress.userId, animeWordProgress.animeId, animeWordProgress.word],
          set: {
            level: sql`excluded.level`,
            occurrences: sql`excluded.occurrences`,
            updatedAt: new Date(),
          },
        })
    }
    return json({ saved: rows.length })
  } catch {
    return json({ error: 'Could not save learning progress.' }, 500)
  }
}

export async function DELETE(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return json({ error: 'Authentication required.' }, 401)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }
  if (!body || typeof body !== 'object' || !validAnimeId((body as Record<string, unknown>).animeId)) {
    return json({ error: 'Invalid anime.' }, 400)
  }
  const animeId = (body as Record<string, string>).animeId

  await db.transaction(async (transaction) => {
    await transaction
      .delete(animeWordProgress)
      .where(and(eq(animeWordProgress.userId, userId), eq(animeWordProgress.animeId, animeId)))
    await transaction
      .delete(userAnime)
      .where(and(eq(userAnime.userId, userId), eq(userAnime.animeId, animeId)))
  })

  return json({ removed: true })
}
