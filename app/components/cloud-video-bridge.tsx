'use client'

import { useEffect } from 'react'
import { upload } from '@vercel/blob/client'

type CloudVideo = { pathname: string; name: string; size: number; uploadedAt: string }

declare global {
  interface Window {
    __ippoCloud?: {
      upload: (file: File, userId: string) => Promise<string>
      list: () => Promise<CloudVideo[]>
      download: (pathname: string) => Promise<File>
      remove: (pathname: string) => Promise<void>
    }
  }
}

async function checkedJson(response: Response) {
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.error || 'Cloud video request failed.')
  return payload
}

export function CloudVideoBridge() {
  useEffect(() => {
    window.__ippoCloud = {
      async upload(file, userId) {
        const filename = file.name.normalize('NFKC').replace(/[^\p{L}\p{N}._()-]/gu, '_').slice(-180) || 'video.mp4'
        const pathname = `users/${encodeURIComponent(userId)}/${crypto.randomUUID()}-${filename}`
        const result = await upload(pathname, file, {
          access: 'private',
          handleUploadUrl: '/api/videos/upload',
          multipart: true,
          contentType: file.type || 'application/octet-stream',
          onUploadProgress: ({ percentage }) => {
            window.dispatchEvent(new CustomEvent('ippo-cloud-progress', { detail: { name: file.name, percentage } }))
          },
        })
        return result.pathname
      },
      async list() {
        const payload = await checkedJson(await fetch('/api/videos', { cache: 'no-store' }))
        return payload.items as CloudVideo[]
      },
      async download(pathname) {
        const response = await fetch(`/api/videos/file?pathname=${encodeURIComponent(pathname)}`)
        if (!response.ok) {
          const payload = await response.json().catch(() => ({}))
          throw new Error(payload.error || 'Could not download this video.')
        }
        const blob = await response.blob()
        const name = decodeURIComponent(pathname.split('/').pop() || 'video').replace(/^[0-9a-f-]{36}-/i, '')
        return new File([blob], name, { type: blob.type || 'application/octet-stream' })
      },
      async remove(pathname) {
        await checkedJson(await fetch('/api/videos', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pathname }),
        }))
      },
    }

    return () => {
      delete window.__ippoCloud
    }
  }, [])

  return null
}
