import { cn } from "@/lib/utils"
import { useNavigate } from "react-router"
import { useRef, useCallback } from "react"

interface LogoProps {
  className?: string
  size?: number
  enableAdminAccess?: boolean
}

export function Logo({ className, size = 120, enableAdminAccess = false }: LogoProps) {
  const navigate = useNavigate()
  const tapCountRef = useRef(0)
  const tapTimerRef = useRef<NodeJS.Timeout | null>(null)
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null)

  const handleTap = useCallback(() => {
    if (!enableAdminAccess) return

    tapCountRef.current += 1

    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current)
    }

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0
      navigate("/admin")
      return
    }

    tapTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0
    }, 2000)
  }, [enableAdminAccess, navigate])

  const handlePressStart = useCallback(() => {
    if (!enableAdminAccess) return

    longPressTimerRef.current = setTimeout(() => {
      navigate("/admin")
    }, 3000)
  }, [enableAdminAccess, navigate])

  const handlePressEnd = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }, [])

  return (
    <div
      className={cn("relative flex items-center justify-center select-none", className)}
      style={{ width: size, height: size }}
      onClick={handleTap}
      onMouseDown={handlePressStart}
      onMouseUp={handlePressEnd}
      onMouseLeave={handlePressEnd}
      onTouchStart={handlePressStart}
      onTouchEnd={handlePressEnd}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full drop-shadow-md"
      >
        {/* Pink Circle Background */}
        <circle cx="50" cy="50" r="45" fill="var(--primary)" />

        {/* Central B */}
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-white text-6xl font-bold"
          style={{ fontFamily: "'Pacifico', cursive" }}
        >
          B
        </text>
      </svg>
    </div>
  )
}
