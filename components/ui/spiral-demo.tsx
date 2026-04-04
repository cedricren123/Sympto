'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SpiralAnimation } from '@/components/ui/spiral-animation'

const SpiralDemo = () => {
  const router = useRouter()
  const [startVisible, setStartVisible] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStartVisible(true)
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className="fixed inset-0 h-full w-full overflow-hidden bg-black">
      <div className="absolute inset-0">
        <SpiralAnimation />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,transparent_42%,rgba(0,0,0,0.32)_100%)]" />

      <div className="absolute left-6 top-6 z-10">
        <div className="rounded-full border border-white/15 bg-white/6 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-white/70 backdrop-blur-sm">
          Sympto
        </div>
      </div>

      <div
        className={`
          absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2
          transition-all duration-1500 ease-out
          ${startVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
        `}
      >
        <button
          onClick={() => router.push('/map')}
          className="
            animate-pulse text-2xl font-extralight uppercase tracking-[0.2em] text-white
            transition-all duration-700 hover:tracking-[0.3em]
          "
        >
          Enter
        </button>
      </div>
    </div>
  )
}

export { SpiralDemo }
