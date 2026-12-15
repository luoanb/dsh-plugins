import { describe, expect, it } from 'vitest'
import {
  clampView, fitZoom, maximumZoom, panBy, parseSvgSize, zoomAround,
} from '../src/client/zoom.ts'

describe('svg viewport size', () => {
  it('reads a viewBox before the width attributes', () => {
    expect(parseSvgSize('<svg width="100%" viewBox="0 0 200 120" style="max-width:300px"></svg>'))
      .toEqual({ width: 200, height: 120 })
  })

  it('falls back to numeric width and height', () => {
    expect(parseSvgSize('<svg width="300px" height="150"></svg>')).toEqual({ width: 300, height: 150 })
  })

  it('yields nothing for percentage-only or missing SVGs', () => {
    expect(parseSvgSize('<svg width="100%" height="100%"></svg>')).toBeUndefined()
    expect(parseSvgSize('<div></div>')).toBeUndefined()
  })
})

describe('stage geometry', () => {
  const wide = { width: 1000, height: 500 }
  const stage = { width: 800, height: 600 }

  it('fits without upscaling and keeps the edge inset', () => {
    expect(fitZoom(stage, wide)).toBeCloseTo((800 - 64) / 1000, 6)
    expect(fitZoom({ width: 300, height: 300 }, { width: 400, height: 200 })).toBeCloseTo((300 - 64) / 400, 6)
    expect(fitZoom({ width: 2000, height: 2000 }, { width: 400, height: 200 })).toBe(1)
    expect(fitZoom({ width: 0, height: 0 }, wide)).toBe(1)
  })

  it('caps zoom at the maximum factor over actual size', () => {
    expect(maximumZoom(0.5)).toBe(4)
    const zoomed = zoomAround({ zoom: 1, x: 0, y: 0 }, 100, { x: 400, y: 300 }, 0.5, wide, stage)
    expect(zoomed.zoom).toBe(4)
  })

  it('anchors zoom around the pointer', () => {
    const next = zoomAround({ zoom: 1, x: 0, y: 0 }, 2, { x: 500, y: 400 }, 1, wide, stage)
    expect(next).toEqual({ zoom: 2, x: -100, y: -100 })
  })

  it('clamps panning to the content slack', () => {
    expect(panBy({ zoom: 1, x: 0, y: 0 }, { x: 500, y: 0 }, 1, wide, stage)).toEqual({ zoom: 1, x: 100, y: 0 })
    expect(clampView({ zoom: 0.2, x: 0, y: 0 }, 0.5, wide, stage).zoom).toBe(0.5)
  })
})
