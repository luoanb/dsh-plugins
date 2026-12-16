/**
 * Rendered Mermaid diagram with the same interaction model as the image
 * lightbox: wheel or pinch zoom around the pointer, drag panning, double-click
 * zoom/fit, keyboard zoom and pan, and a bottom −/percent/+ control.
 */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type {
  CSSProperties, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent, ReactNode,
} from 'react'
import { renderMermaid } from './mermaid.ts'
import { getDiagramSettings, subscribeDiagramSettings } from './settings.ts'
import {
  clampView, fitZoom, maximumZoom, panBy, parseSvgSize, zoomAround,
  type ImageSize, type ImageView, type StagePoint,
} from './zoom.ts'
import css from './MermaidView.module.css'

/** Copy this view needs from the owning plugin's dictionary. */
export interface MermaidViewLabels {
  /** Shown while the library loads and parses. */
  readonly loading: string
  /** Prefix of a render failure line. */
  readonly failed: string
  /** Accessible label of the zoom-in control. */
  readonly zoomIn: string
  /** Accessible label of the zoom-out control. */
  readonly zoomOut: string
  /** Accessible label of the fit-to-window control. */
  readonly fit: string
  /** Accessible name of the diagram viewport. */
  readonly viewport: string
}

/** Multiplier of one toolbar or keyboard zoom step. */
const ZOOM_STEP = 1.4
/** Scale change per wheel pixel; trackpad pinch arrives as ctrl+wheel. */
const WHEEL_RATE = 0.002
/** Keyboard pan distance. */
const PAN_STEP = 48
/** Scale a double click reaches before it returns to fit. */
const DOUBLE_CLICK_ZOOM = 2

/** One render outcome for a source revision. */
interface Rendered {
  readonly svg?: string
  readonly error?: string
}

interface Sweep {
  readonly pointerId: number
  readonly from: StagePoint
  readonly view: ImageView
}

export type MermaidViewVariant = 'document' | 'inline'

/**
 * Render one Mermaid source into the surrounding document flow.
 * @param props - diagram source, localized status copy, and whether the view
 * fills a whole-file preview or sits inside Markdown.
 * @returns the diagram, or the source with its failure reason.
 */
export function MermaidView({ source, labels, variant = 'inline' }: {
  readonly source: string
  readonly labels: MermaidViewLabels
  readonly variant?: MermaidViewVariant
}): ReactNode {
  const settings = useSyncExternalStore(subscribeDiagramSettings, getDiagramSettings)
  const [rendered, setRendered] = useState<Rendered>({})
  const stageRef = useRef<HTMLDivElement | null>(null)
  const touches = useRef(new Map<number, StagePoint>())
  const sweep = useRef<Sweep | null>(null)
  const pinch = useRef<{ distance: number; zoom: number } | null>(null)
  const fitRef = useRef(1)
  const intrinsicRef = useRef<ImageSize>({ width: 0, height: 0 })
  const [fit, setFit] = useState(1)
  const [view, setView] = useState<ImageView>({ zoom: 1, x: 0, y: 0 })

  useEffect(() => {
    let live = true
    setRendered({})
    renderMermaid(source, settings).then(
      (svg) => { if (live) setRendered({ svg }) },
      (error: unknown) => {
        if (live) setRendered({ error: error instanceof Error ? error.message : String(error) })
      },
    )
    return () => { live = false }
  }, [source, settings])

  const intrinsic = useMemo<ImageSize | undefined>(
    () => rendered.svg === undefined ? undefined : parseSvgSize(rendered.svg),
    [rendered.svg],
  )
  intrinsicRef.current = intrinsic ?? intrinsicRef.current

  const stageSize = useCallback((): ImageSize => {
    const node = stageRef.current
    return node === null ? { width: 0, height: 0 } : { width: node.clientWidth, height: node.clientHeight }
  }, [])
  const stagePoint = useCallback((clientX: number, clientY: number): StagePoint => {
    const node = stageRef.current
    if (node === null) return { x: 0, y: 0 }
    const bounds = node.getBoundingClientRect()
    return { x: clientX - bounds.left, y: clientY - bounds.top }
  }, [])

  // Fit the diagram once both its intrinsic size and the mounted stage are known.
  useEffect(() => {
    if (intrinsic === undefined) return
    const stage = stageSize()
    if (stage.width === 0 || stage.height === 0) return
    const nextFit = fitZoom(stage, intrinsic)
    fitRef.current = nextFit
    setFit(nextFit)
    setView({ zoom: nextFit, x: 0, y: 0 })
  }, [intrinsic, stageSize])

  // Keep a fitted view proportional when the preview panel resizes.
  useEffect(() => {
    const node = stageRef.current
    if (node === null || intrinsic === undefined || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      const stage = { width: node.clientWidth, height: node.clientHeight }
      const previousFit = fitRef.current
      const nextFit = fitZoom(stage, intrinsic)
      fitRef.current = nextFit
      setFit(nextFit)
      setView(current => current.zoom === previousFit
        ? { zoom: nextFit, x: 0, y: 0 }
        : clampView(current, nextFit, intrinsic, stage))
    })
    observer.observe(node)
    return () => { observer.disconnect() }
  }, [intrinsic])

  const zoomBy = useCallback((factor: number): void => {
    const stage = stageSize()
    const origin = { x: stage.width / 2, y: stage.height / 2 }
    setView(current => zoomAround(current, current.zoom * factor, origin, fit, intrinsicRef.current, stage))
  }, [fit, stageSize])
  const fitView = useCallback((): void => {
    setView(clampView({ zoom: fit, x: 0, y: 0 }, fit, intrinsicRef.current, stageSize()))
  }, [fit, stageSize])
  const panByStep = useCallback((delta: StagePoint): void => {
    setView(current => panBy(current, delta, fit, intrinsicRef.current, stageSize()))
  }, [fit, stageSize])

  useEffect(() => {
    const node = stageRef.current
    if (node === null || rendered.svg === undefined) return
    const onWheel = (event: WheelEvent): void => {
      if (event.deltaY === 0) return
      // Inside Markdown, an unmodified wheel scrolls the document; Ctrl/Meta or a
      // trackpad pinch (delivered as ctrl+wheel) zooms the diagram. A whole-file
      // preview owns the wheel directly.
      if (variant === 'inline' && !event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const origin = stagePoint(event.clientX, event.clientY)
      setView(current => zoomAround(
        current, current.zoom * Math.exp(-event.deltaY * WHEEL_RATE), origin,
        fitRef.current, intrinsicRef.current, stageSize(),
      ))
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => { node.removeEventListener('wheel', onWheel) }
  }, [rendered.svg, stagePoint, stageSize, variant])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = stagePoint(event.clientX, event.clientY)
    touches.current.set(event.pointerId, point)
    if (touches.current.size === 1) sweep.current = { pointerId: event.pointerId, from: point, view }
    if (touches.current.size >= 2) sweep.current = null
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (!touches.current.has(event.pointerId)) return
    const point = stagePoint(event.clientX, event.clientY)
    touches.current.set(event.pointerId, point)
    if (touches.current.size >= 2) {
      const [first, second] = Array.from(touches.current.values()) as [StagePoint, StagePoint]
      const distance = Math.hypot(first.x - second.x, first.y - second.y)
      const origin = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 }
      const started = pinch.current
      if (started === null) {
        // The first move of a two-finger gesture only records its baseline.
        pinch.current = { distance, zoom: view.zoom }
        return
      }
      setView(current => zoomAround(
        current, started.zoom * (distance / Math.max(1, started.distance)), origin,
        fit, intrinsicRef.current, stageSize(),
      ))
      return
    }
    const started = sweep.current
    if (started === null) return
    setView(panBy(
      started.view, { x: point.x - started.from.x, y: point.y - started.from.y },
      fit, intrinsicRef.current, stageSize(),
    ))
  }
  const releasePointer = (event: ReactPointerEvent<HTMLDivElement>): void => {
    touches.current.delete(event.pointerId)
    if (sweep.current?.pointerId === event.pointerId) sweep.current = null
    pinch.current = null
  }
  const onDoubleClick = (event: ReactMouseEvent<HTMLDivElement>): void => {
    // Two quick presses on a toolbar control, such as stepping − twice, also
    // dispatch a double click that bubbles here. Controls own those clicks;
    // only the diagram itself toggles between fit and 200%.
    if (event.target instanceof Element && event.target.closest('[role="toolbar"]') !== null) return
    event.preventDefault()
    const target = view.zoom >= DOUBLE_CLICK_ZOOM - 0.001 ? fit : Math.min(DOUBLE_CLICK_ZOOM, maximumZoom(fit))
    setView(zoomAround(view, target, stagePoint(event.clientX, event.clientY), fit, intrinsicRef.current, stageSize()))
  }
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (event.defaultPrevented) return
    if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomBy(ZOOM_STEP) }
    if (event.key === '-' || event.key === '_') { event.preventDefault(); zoomBy(1 / ZOOM_STEP) }
    if (event.key === '0') { event.preventDefault(); fitView() }
    if (event.key === 'ArrowLeft') { event.preventDefault(); panByStep({ x: PAN_STEP, y: 0 }) }
    if (event.key === 'ArrowRight') { event.preventDefault(); panByStep({ x: -PAN_STEP, y: 0 }) }
    if (event.key === 'ArrowUp') { event.preventDefault(); panByStep({ x: 0, y: PAN_STEP }) }
    if (event.key === 'ArrowDown') { event.preventDefault(); panByStep({ x: 0, y: -PAN_STEP }) }
  }

  if (rendered.error !== undefined) {
    return (
      <div className={css.failure} data-mermaid-failure="">
        <p className={css.failureLine}>{`${labels.failed}: ${rendered.error}`}</p>
        <pre className={css.source}>{source}</pre>
      </div>
    )
  }
  if (rendered.svg === undefined) {
    return <div className={css.loading} data-mermaid-loading="">{labels.loading}</div>
  }
  if (intrinsic === undefined) {
    // Without a declared viewport the diagram keeps its own sizing and loses only the zoom controls.
    return (
      <div
        className={css.diagram}
        data-mermaid-diagram=""
        // Mermaid under `securityLevel: 'strict'` sanitizes labels and emits no script.
        dangerouslySetInnerHTML={{ __html: rendered.svg }}
      />
    )
  }
  const canvasStyle = {
    '--mermaid-x': `${String(view.x)}px`,
    '--mermaid-y': `${String(view.y)}px`,
    // Lay the SVG out at the displayed size instead of CSS-scaling it: a scaled
    // composited layer is rasterized at its intrinsic pixels and turns blurry.
    '--mermaid-w': `${String(intrinsic.width * view.zoom)}px`,
    '--mermaid-h': `${String(intrinsic.height * view.zoom)}px`,
  } as CSSProperties
  return (
    <div
      ref={stageRef}
      className={`${css.viewport} ${variant === 'document' ? css.viewportDocument : css.viewportInline}`}
      role="group"
      aria-label={labels.viewport}
      tabIndex={0}
      data-mermaid-diagram=""
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={releasePointer}
      onPointerCancel={releasePointer}
      onDoubleClick={onDoubleClick}
      onKeyDown={onKeyDown}
    >
      <div
        className={css.canvas}
        style={canvasStyle}
        // Mermaid under `securityLevel: 'strict'` sanitizes labels and emits no script.
        dangerouslySetInnerHTML={{ __html: rendered.svg }}
      />
      <div className={css.toolbar} role="toolbar" aria-label={labels.viewport} onPointerDown={event => { event.stopPropagation() }}>
        <button type="button" className={css.tool} aria-label={labels.zoomOut} onClick={() => { zoomBy(1 / ZOOM_STEP) }}>−</button>
        <button type="button" className={`${css.tool} ${css.scale}`} aria-label={labels.fit} onClick={fitView}>
          {`${String(Math.round(view.zoom * 100))}%`}
        </button>
        <button type="button" className={css.tool} aria-label={labels.zoomIn} onClick={() => { zoomBy(ZOOM_STEP) }}>+</button>
      </div>
    </div>
  )
}
