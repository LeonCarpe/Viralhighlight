'use client'

import { useEffect, useState } from 'react'
import { setConsent, getConsent } from '@/lib/consent/consent-store'
import { X } from 'lucide-react'

export function CookieBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const consent = getConsent()
    setShow(consent === 'pending')
  }, [])

  if (!show) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-900 text-white p-4 md:p-6 border-t border-zinc-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <p className="text-sm md:text-base">
              Usamos cookies y tecnologías similares para analytics, publicidad dirigida y mejorar tu experiencia. 
              Algunos servicios usan cookies de terceros.
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={() => {
                setConsent('rejected')
                setShow(false)
              }}
              className="px-4 py-2 rounded border border-zinc-700 hover:bg-zinc-800 text-sm font-medium transition-colors"
            >
              Rechazar
            </button>
            <button
              onClick={() => {
                setConsent('accepted')
                setShow(false)
              }}
              className="px-4 py-2 rounded bg-zinc-100 text-zinc-900 hover:bg-white text-sm font-medium transition-colors"
            >
              Aceptar
            </button>
          </div>
        </div>
        <button
          onClick={() => {
            setConsent('rejected')
            setShow(false)
          }}
          className="absolute top-4 right-4 p-1 hover:bg-zinc-800 rounded transition-colors"
          aria-label="Cerrar"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  )
}
