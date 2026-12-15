/**
 * View geometry for the diagram stage, lifted from
 * `@luoanb/dsh-client-ui-image-zoom`'s lightbox so both viewers share one
 * interaction model: fit-to-stage, cursor-anchored zoom, clamped panning.
 */

/** A size in CSS pixels. */
export interface ImageSize {
  readonly width: number
  readonly height: number
}

/** Scale and center-relative offset of a stage content. */
export interface ImageView {
  /** Visual scale relative to the diagram's intrinsic size. */
  readonly zoom: number
  /** Horizontal offset of the content center from the stage center. */
  readonly x: number
  /** Vertical offset of the content center from the stage center. */
  readonly y: number
}

/** A stage-relative pointer position. */
export interface StagePoint {
  readonly x: number
  readonly y: number
}

/** Absolute zoom floor, the multiplier over actual size the stage allows, and its edge inset. */
export const IMAGE_ZOOM = { minimum: 0.01, maximumFactor: 4, inset: 32 } as const

function clamp(value: number, lower: number, upper: number): number {
  return Math.min(upper, Math.max(lower, value))
}

function limitOffset(offset: number, content: number, viewport: number): number {
  const slack = Math.max(0, content - viewport) / 2
  if (slack === 0) return 0
  return clamp(offset, -slack, slack)
}

/**
 * Compute the scale that fits content inside the stage without upscaling it.
 * @param stage - viewport size available to the preview.
 * @param intrinsic - content size in intrinsic pixels.
 * @returns the fitting scale, never above 1 and never below the absolute floor.
 */
export function fitZoom(stage: ImageSize, intrinsic: ImageSize): number {
  if (stage.width <= 0 || stage.height <= 0 || intrinsic.width <= 0 || intrinsic.height <= 0) return 1
  const width = Math.max(1, stage.width - IMAGE_ZOOM.inset * 2) / intrinsic.width
  const height = Math.max(1, stage.height - IMAGE_ZOOM.inset * 2) / intrinsic.height
  return Math.max(IMAGE_ZOOM.minimum, Math.min(1, width, height))
}

/**
 * Compute the largest scale the stage allows for one fitted content.
 * @param fit - scale that fits the content to the stage.
 * @returns the largest allowed scale.
 */
export function maximumZoom(fit: number): number {
  return Math.max(fit, 1) * IMAGE_ZOOM.maximumFactor
}

/**
 * Clamp a view to the stage's zoom and pan limits.
 * @param view - requested view.
 * @param fit - scale that fits the content to the stage.
 * @param intrinsic - content size in intrinsic pixels.
 * @param stage - viewport size.
 * @returns the view with its scale and offsets inside the limits.
 */
export function clampView(view: ImageView, fit: number, intrinsic: ImageSize, stage: ImageSize): ImageView {
  const zoom = clamp(view.zoom, fit, maximumZoom(fit))
  return {
    zoom,
    x: limitOffset(view.x, intrinsic.width * zoom, stage.width),
    y: limitOffset(view.y, intrinsic.height * zoom, stage.height),
  }
}

/**
 * Scale around a stage point so the content under it stays put.
 * @param view - current view.
 * @param zoom - requested scale.
 * @param origin - stage-relative anchor.
 * @param fit - scale that fits the content to the stage.
 * @param intrinsic - content size in intrinsic pixels.
 * @param stage - viewport size.
 * @returns the anchored view, clamped to the limits.
 */
export function zoomAround(
  view: ImageView,
  zoom: number,
  origin: StagePoint,
  fit: number,
  intrinsic: ImageSize,
  stage: ImageSize,
): ImageView {
  const target = clamp(zoom, fit, maximumZoom(fit))
  if (target === view.zoom) return clampView(view, fit, intrinsic, stage)
  const ratio = target / view.zoom
  const offsetX = origin.x - stage.width / 2
  const offsetY = origin.y - stage.height / 2
  return clampView({
    zoom: target,
    x: offsetX - (offsetX - view.x) * ratio,
    y: offsetY - (offsetY - view.y) * ratio,
  }, fit, intrinsic, stage)
}

/**
 * Move the content by a stage-relative delta.
 * @param view - current view.
 * @param delta - stage-relative movement.
 * @param fit - scale that fits the content to the stage.
 * @param intrinsic - content size in intrinsic pixels.
 * @param stage - viewport size.
 * @returns the moved view, clamped to the limits.
 */
export function panBy(
  view: ImageView,
  delta: StagePoint,
  fit: number,
  intrinsic: ImageSize,
  stage: ImageSize,
): ImageView {
  return clampView({ zoom: view.zoom, x: view.x + delta.x, y: view.y + delta.y }, fit, intrinsic, stage)
}

/**
 * Read the intrinsic size of a rendered SVG document from its viewBox, or its
 * numeric width/height attributes.
 * @param svg - self-contained SVG document text.
 * @returns the document size, or undefined when it declares no positive size.
 */
export function parseSvgSize(svg: string): ImageSize | undefined {
  const open = /<svg\b[^>]*>/iu.exec(svg)?.[0]
  if (open === undefined) return undefined
  const viewBox = /\bviewBox\s*=\s*["']([^"']+)["']/iu.exec(open)?.[1]
  if (viewBox !== undefined) {
    const parts = viewBox.trim().split(/[\s,]+/u).map(Number)
    const width = parts[2]
    const height = parts[3]
    if (parts.length === 4 && width !== undefined && height !== undefined && width > 0 && height > 0) {
      return { width, height }
    }
  }
  const width = Number(/\bwidth\s*=\s*["']([\d.]+)(?:px)?["']/iu.exec(open)?.[1])
  const height = Number(/\bheight\s*=\s*["']([\d.]+)(?:px)?["']/iu.exec(open)?.[1])
  if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) return { width, height }
  return undefined
}
