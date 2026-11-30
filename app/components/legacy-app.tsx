'use client'

import { useEffect } from 'react'

const scripts = [
  '/js/config.js',
  '/js/core.js',
  '/js/grammar.js',
  '/js/popup.js',
  '/js/watch.js',
  '/js/words.js',
  '/js/kanji.js',
  '/js/cards.js',
  '/js/speak.js',
  '/js/bank.js',
  '/js/library.js',
  '/js/align.js',
  '/js/terms.js',
  '/js/shell.js',
]

let loading: Promise<void> | null = null

function loadLegacyApp() {
  if (!loading) {
    loading = (async () => {
      for (const src of scripts) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script')
          script.src = src
          script.onload = () => resolve()
          script.onerror = () => reject(new Error(`Could not load ${src}`))
          document.body.appendChild(script)
        })
      }
      window.dispatchEvent(new Event('legacy-ready'))
    })()
  }
  return loading
}

export function LegacyApp() {
  useEffect(() => {
    void loadLegacyApp().catch(() => {
      const message = document.getElementById('legacy-error')
      if (message) message.hidden = false
    })
  }, [])

  return null
}
