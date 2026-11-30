type JikanAnime = {
  mal_id?: number
  title?: string
  title_english?: string | null
  title_japanese?: string | null
  images?: {
    webp?: { large_image_url?: string | null }
    jpg?: { large_image_url?: string | null }
  }
  synopsis?: string | null
  year?: number | null
  aired?: { prop?: { from?: { year?: number | null } } }
  score?: number | null
}

function coverImage(value: unknown) {
  if (typeof value !== 'string' || value.length > 2048) return ''
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === 'cdn.myanimelist.net' ? url.href : ''
  } catch {
    return ''
  }
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q')?.trim().slice(0, 100) ?? ''
  if (query.length < 2) return Response.json({ error: 'Enter at least two characters.' }, { status: 400 })

  const url = new URL('https://api.tenrai.org/v1/anime')
  url.search = new URLSearchParams({ q: query, limit: '6', sfw: 'true' }).toString()

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return Response.json({ error: 'Anime index unavailable.' }, { status: 502 })

    const payload = (await response.json()) as { data?: JikanAnime[] }
    const items = (payload.data ?? []).slice(0, 6).flatMap((anime) => {
      const animeId = Number(anime.mal_id)
      const title = String(anime.title_english || anime.title || '').trim().slice(0, 200)
      if (!Number.isInteger(animeId) || animeId < 1 || !title) return []
      return [
        {
          animeId: String(animeId),
          title,
          japaneseTitle: String(anime.title_japanese || '').slice(0, 200),
          coverImage: coverImage(anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url),
          synopsis: String(anime.synopsis || '').slice(0, 3000),
          year: anime.year || anime.aired?.prop?.from?.year || null,
          score: Number(anime.score) || null,
        },
      ]
    })

    return Response.json(
      { items },
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } },
    )
  } catch {
    return Response.json({ error: 'Anime index temporarily unavailable.' }, { status: 503 })
  }
}
