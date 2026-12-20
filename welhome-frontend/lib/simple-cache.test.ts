import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { MAX_CACHE_ENTRIES, cacheClear, cacheGet, cacheHas, cacheSet, cacheSize } from "./simple-cache"

beforeEach(() => {
  vi.useFakeTimers()
  cacheClear()
})
afterEach(() => vi.useRealTimers())

describe("cache mémoire", () => {
  it("oublie une entrée à son expiration", () => {
    cacheSet("a", 1, 1_000)
    vi.advanceTimersByTime(999)
    expect(cacheGet("a")).toBe(1)
    vi.advanceTimersByTime(1)
    expect(cacheHas("a")).toBe(false)
    expect(cacheGet("a")).toBeNull()
  })

  it("n'enregistre rien si la durée est nulle ou invalide", () => {
    cacheSet("a", 1, 0)
    cacheSet("b", 1, Number.NaN)
    expect(cacheSize()).toBe(0)
  })

  it("reste borné et garde les entrées utilisées récemment", () => {
    cacheSet("utile", 1, 60_000)
    for (let i = 0; i < MAX_CACHE_ENTRIES * 3; i++) {
      cacheSet(`robot-${i}`, i, 60_000)
      cacheGet("utile")
    }
    expect(cacheSize()).toBe(MAX_CACHE_ENTRIES)
    expect(cacheGet("utile")).toBe(1)
    expect(cacheGet("robot-0")).toBeNull()
  })

  it("retire d'abord les entrées expirées", () => {
    cacheSet("durable", 1, 60_000)
    for (let i = 1; i < MAX_CACHE_ENTRIES; i++) cacheSet(`court-${i}`, i, 10)
    vi.advanceTimersByTime(20)
    cacheSet("nouveau", 2, 60_000)
    expect(cacheSize()).toBe(2)
    expect(cacheGet("durable")).toBe(1)
  })
})
