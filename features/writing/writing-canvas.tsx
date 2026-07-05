'use client'

import { useRef, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowCounterClockwise } from '@phosphor-icons/react'

interface WritingCanvasProps {
  disabled?: boolean
}

export function WritingCanvas({ disabled }: WritingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawing = useRef(false)
  const lastPoint = useRef<{ x: number; y: number } | null>(null)

  const getCtx = () => {
    const canvas = canvasRef.current
    return canvas ? canvas.getContext('2d') : null
  }

  const getPoint = (e: MouseEvent | Touch, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const startDraw = useCallback((x: number, y: number) => {
    if (disabled) return
    const ctx = getCtx()
    if (!ctx) return
    isDrawing.current = true
    lastPoint.current = { x, y }
    ctx.beginPath()
    ctx.arc(x, y, 1.5, 0, Math.PI * 2)
    ctx.fillStyle = 'currentColor'
    ctx.fill()
  }, [disabled])

  const draw = useCallback((x: number, y: number) => {
    if (!isDrawing.current || disabled) return
    const ctx = getCtx()
    if (!ctx || !lastPoint.current) return
    ctx.beginPath()
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y)
    ctx.lineTo(x, y)
    ctx.strokeStyle = '#1a1a1a'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke()
    lastPoint.current = { x, y }
  }, [disabled])

  const stopDraw = useCallback(() => {
    isDrawing.current = false
    lastPoint.current = null
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const onMouseDown = (e: MouseEvent) => { const p = getPoint(e, canvas); startDraw(p.x, p.y) }
    const onMouseMove = (e: MouseEvent) => { const p = getPoint(e, canvas); draw(p.x, p.y) }
    const onTouchStart = (e: TouchEvent) => { e.preventDefault(); const p = getPoint(e.touches[0], canvas); startDraw(p.x, p.y) }
    const onTouchMove = (e: TouchEvent) => { e.preventDefault(); const p = getPoint(e.touches[0], canvas); draw(p.x, p.y) }

    canvas.addEventListener('mousedown', onMouseDown)
    canvas.addEventListener('mousemove', onMouseMove)
    canvas.addEventListener('mouseup', stopDraw)
    canvas.addEventListener('mouseleave', stopDraw)
    canvas.addEventListener('touchstart', onTouchStart, { passive: false })
    canvas.addEventListener('touchmove', onTouchMove, { passive: false })
    canvas.addEventListener('touchend', stopDraw)

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown)
      canvas.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('mouseup', stopDraw)
      canvas.removeEventListener('mouseleave', stopDraw)
      canvas.removeEventListener('touchstart', onTouchStart)
      canvas.removeEventListener('touchmove', onTouchMove)
      canvas.removeEventListener('touchend', stopDraw)
    }
  }, [startDraw, draw, stopDraw])

  function clear() {
    const canvas = canvasRef.current
    const ctx = getCtx()
    if (!canvas || !ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    // Redraw grid
    drawGrid(ctx, canvas.width, canvas.height)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = getCtx()
    if (!canvas || !ctx) return
    drawGrid(ctx, canvas.width, canvas.height)
  }, [])

  return (
    <div className="space-y-2">
      <div className="relative rounded-xl border-2 border-dashed border-muted overflow-hidden bg-white dark:bg-zinc-950">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-full touch-none"
          style={{ aspectRatio: '1', cursor: disabled ? 'default' : 'crosshair' }}
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={clear}
        disabled={disabled}
        className="w-full text-muted-foreground"
      >
        <ArrowCounterClockwise size={14} className="mr-1.5" />
        Clear
      </Button>
    </div>
  )
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h)
  ctx.strokeStyle = '#e5e5e5'
  ctx.lineWidth = 0.5

  // Center cross
  ctx.beginPath()
  ctx.moveTo(w / 2, 0)
  ctx.lineTo(w / 2, h)
  ctx.moveTo(0, h / 2)
  ctx.lineTo(w, h / 2)
  ctx.stroke()

  // Diagonal guides
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(w, h)
  ctx.moveTo(w, 0)
  ctx.lineTo(0, h)
  ctx.stroke()
  ctx.setLineDash([])
}
