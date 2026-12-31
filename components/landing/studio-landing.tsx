"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import Link from "next/link"
import { FlowArrowIcon, GearSixIcon, ImagesIcon } from "@phosphor-icons/react"
import styles from "./studio-landing.module.css"

type TileId =
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "card1"
  | "card2"
  | "card3"
  | "wave"
  | "portrait"

type Frac = [number, number, number, number]

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

interface Measure {
  offsetX: number
  offsetY: number
  gridW: number
  gridH: number
  clipW: number
  clipH: number
  phone: boolean
}

const ALL_TILES: TileId[] = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "card1",
  "card2",
  "card3",
  "wave",
  "portrait",
]

const GRID = { x: 60, y: 192, w: 1320, h: 595 }

/** Convert a 1440×900 grid pixel rect into grid fractions. */
function f(x: number, y: number, w: number, h: number): Frac {
  return [(x - GRID.x) / GRID.w, (y - GRID.y) / GRID.h, w / GRID.w, h / GRID.h]
}

/**
 * Ten bento layouts, adapted from the MotionSites free prompt
 * “Sonu Studio — Morphing Bento Hero” (see docs/MotionSites_Prompt_Adaptation.md).
 */
const STATE_FRACS: Record<number, Partial<Record<TileId, Frac>>> = {
  0: {},
  1: {
    A: f(60, 192, 386, 595),
    B: f(467, 192, 477, 595),
    C: f(966, 192, 414, 595),
  },
  2: {
    A: f(60, 192, 386, 343),
    card1: f(60, 558, 386, 229),
    B: f(467, 192, 477, 595),
    D: f(966, 192, 414, 277),
    C: f(966, 488, 414, 299),
  },
  3: {
    D: f(60, 192, 1320, 277),
    C: f(60, 488, 1320, 299),
  },
  4: {
    C: f(60, 192, 1320, 595),
  },
  5: {
    E: f(60, 192, 1320, 595),
  },
  6: {
    card2: f(60, 192, 722, 205),
    E: f(60, 418, 722, 369),
    F: f(803, 192, 577, 595),
  },
  7: {
    F: f(60, 192, 392, 595),
    card3: f(473, 192, 494, 595),
    G: f(988, 192, 392, 595),
  },
  8: {
    wave: f(60, 192, 1320, 235),
    F: f(60, 448, 392, 339),
    card3: f(473, 448, 494, 339),
    G: f(988, 448, 392, 339),
  },
  9: {
    wave: f(60, 552, 1320, 235),
    portrait: f(1046, 192, 334, 331),
  },
  10: {
    wave: f(60, 800, 1320, 0),
    portrait: f(984, 559, 396, 228),
  },
}

function rectForTile(tile: TileId, state: number, m: Measure): Rect | null {
  const frac = STATE_FRACS[state]?.[tile]
  if (!frac) return null
  let [fx, fy, fw, fh] = frac
  if (m.phone) {
    ;[fx, fy, fw, fh] = [fy, fx, fh, fw]
  }
  return {
    x: m.offsetX + fx * m.gridW,
    y: m.offsetY + fy * m.gridH,
    w: fw * m.gridW,
    h: fh * m.gridH,
  }
}

function Typed({
  text,
  className,
  speed = 20,
}: {
  text: string
  className?: string
  speed?: number
}) {
  const [count, setCount] = useState(() => {
    if (typeof window === "undefined") return 0
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? text.length : 0
  })

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setCount(i)
      if (i >= text.length) window.clearInterval(id)
    }, speed)
    return () => window.clearInterval(id)
  }, [text, speed])

  const shown = text.slice(0, count)
  const typing = count < text.length

  return (
    <span className={className}>
      {shown}
      {typing && <span className={styles.caret} aria-hidden />}
    </span>
  )
}

/** Apricot particle ribbon rendered on canvas; runs only while the wave layout is active. */
function WaveCanvas({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let raf = 0
    let w = 1
    let h = 1
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const vertical = h > w * 1.3
      const length = vertical ? h : w
      const span = vertical ? w : h
      const ribbons = [
        { color: "244, 212, 180", alpha: 0.9, amp: 0.16, freq: 1.05, phase: 0.2, base: 0.5 },
        { color: "217, 138, 82", alpha: 0.72, amp: 0.22, freq: 0.78, phase: 1.7, base: 0.52 },
        { color: "246, 241, 236", alpha: 0.42, amp: 0.1, freq: 1.45, phase: 0.8, base: 0.49 },
      ]
      const steps = 190

      for (const ribbon of ribbons) {
        for (let s = 0; s <= steps; s++) {
          const u = s / steps
          const envelope = Math.pow(Math.sin(Math.PI * u), 0.7)
          const tSec = t * 0.001
          const primary =
            Math.sin(u * ribbon.freq * Math.PI * 2 + tSec * 0.8 + ribbon.phase) *
            ribbon.amp *
            span
          const secondary =
            Math.sin(u * ribbon.freq * 2.4 * Math.PI * 2 - tSec * 1.15 + ribbon.phase * 1.7) *
            ribbon.amp *
            0.28 *
            span
          const centre = ribbon.base * span + (primary + secondary) * envelope

          for (let k = 0; k < 3; k++) {
            const noise = Math.sin(s * 12.9898 + k * 78.233 + ribbon.phase * 3.1)
            const scatter = noise * span * 0.035 * (1 + 0.5 * Math.sin(tSec * 0.6 + s * 0.2))
            const pos = centre + scatter
            const along = u * length
            const x = vertical ? pos : along
            const y = vertical ? along : pos
            const size = (0.8 + Math.abs(noise) * 1.5) * Math.max(0.8, Math.min(1.6, span / 180))
            ctx.globalAlpha = ribbon.alpha * (0.35 + 0.65 * Math.abs(noise)) * (0.35 + 0.65 * envelope)
            ctx.fillStyle = `rgb(${ribbon.color})`
            ctx.beginPath()
            ctx.arc(x, y, size, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
      ctx.globalAlpha = 1
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(0)
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const loop = (now: number) => {
      draw(now)
      raf = window.requestAnimationFrame(loop)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    if (active && !reduce) raf = window.requestAnimationFrame(loop)

    return () => {
      window.cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [active])

  return <canvas ref={ref} className={styles.waveCanvas} aria-hidden />
}

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const MENU_LINKS = [
  { href: "/agents/storyboard-generator", label: "Start a storyboard", meta: "Agent 01" },
  { href: "/pipeline", label: "Production pipeline", meta: "Run" },
  { href: "/gallery", label: "Scene gallery", meta: "Library" },
  { href: "/settings", label: "Settings & providers", meta: "BYOK" },
]

const STATEMENT = "Every frame\nstarts with\none line"
const CARD1_TEXT = "One logline,\nfour outputs."
const CARD2_TITLE = "Five agents,\none brief."
const CARD2_BODY = "Storyboard → scene prompts → 9:16 frames → video prompts → metadata."
const CARD3_NUMBER = "6–8"
const CARD3_BODY = "scenes written per storyboard, continuity-locked from the first reference image."
const PARAGRAPH =
  "At our studio, one logline becomes a complete storyboard, scene-by-scene frames, video prompts, and upload metadata. Every frame starts with the same brief."

export function StudioLanding() {
  const gridRef = useRef<HTMLDivElement>(null)
  const clipRef = useRef<HTMLDivElement>(null)
  const initialisedRef = useRef(false)
  const startedRef = useRef(false)
  const stateRef = useRef(0)
  const lastStepRef = useRef(0)
  const menuOpenRef = useRef(false)
  const touchStartYRef = useRef<number | null>(null)

  const [measure, setMeasure] = useState<Measure | null>(null)
  const [layout, setLayout] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [lastRects, setLastRects] = useState<Partial<Record<TileId, Rect>>>({})

  useEffect(() => {
    menuOpenRef.current = menuOpen
  }, [menuOpen])

  useEffect(() => {
    stateRef.current = layout
  }, [layout])

  // Measure the grid relative to the clip window. All tile geometry derives from this.
  useEffect(() => {
    const grid = gridRef.current
    const clip = clipRef.current
    if (!grid || !clip) return

    const measureNow = () => {
      const g = grid.getBoundingClientRect()
      const c = clip.getBoundingClientRect()
      const phone = window.matchMedia("(max-width: 700px) and (orientation: portrait)").matches
      const next: Measure = {
        offsetX: g.left - c.left,
        offsetY: g.top - c.top,
        gridW: g.width,
        gridH: g.height,
        clipW: c.width,
        clipH: c.height,
        phone,
      }

      if (!initialisedRef.current) {
        initialisedRef.current = true
        const seeded: Partial<Record<TileId, Rect>> = {}
        for (const tile of ALL_TILES) {
          for (let s = 1; s <= 10; s++) {
            const r = rectForTile(tile, s, next)
            if (r && r.w > 0.5 && r.h > 0.5) {
              seeded[tile] = { ...r, y: r.y - r.h - 90 }
              break
            }
          }
        }
        setLastRects(seeded)
      }

      setMeasure((prev) => {
        if (!prev) return next
        const same =
          Math.abs(prev.offsetX - next.offsetX) < 0.5 &&
          Math.abs(prev.offsetY - next.offsetY) < 0.5 &&
          Math.abs(prev.gridW - next.gridW) < 0.5 &&
          Math.abs(prev.gridH - next.gridH) < 0.5 &&
          Math.abs(prev.clipW - next.clipW) < 0.5 &&
          Math.abs(prev.clipH - next.clipH) < 0.5 &&
          prev.phone === next.phone
        return same ? prev : next
      })
    }

    measureNow()
    const ro = new ResizeObserver(measureNow)
    ro.observe(grid)
    ro.observe(clip)
    window.addEventListener("resize", measureNow)
    window.addEventListener("orientationchange", measureNow)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measureNow)
      window.removeEventListener("orientationchange", measureNow)
    }
  }, [])

  // Remember each tile's latest real rect so exiting tiles can fade in place.
  useEffect(() => {
    if (!measure) return
    const sync = () => {
      setLastRects((prev) => {
        let changed = false
        const next = { ...prev }
        for (const tile of ALL_TILES) {
          const target = rectForTile(tile, layout, measure)
          if (!target) continue
          const old = prev[tile]
          if (
            !old ||
            old.x !== target.x ||
            old.y !== target.y ||
            old.w !== target.w ||
            old.h !== target.h
          ) {
            next[tile] = target
            changed = true
          }
        }
        return changed ? next : prev
      })
    }
    sync()
  }, [layout, measure])

  // Opening beat: empty stage, then tiles drop in once fonts/assets are ready.
  useEffect(() => {
    if (!measure || startedRef.current) return
    startedRef.current = true
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timer = window.setTimeout(
      () => {
        stateRef.current = 1
        setLayout(1)
        lastStepRef.current = performance.now()
      },
      reduce ? 0 : 650,
    )
    return () => window.clearTimeout(timer)
  }, [measure])

  const goTo = useCallback((target: number) => {
    const next = Math.min(10, Math.max(1, target))
    stateRef.current = next
    lastStepRef.current = performance.now()
    setLayout(next)
  }, [])

  const step = useCallback((direction: 1 | -1) => {
    if (menuOpenRef.current) return
    const current = stateRef.current
    if (current < 1) return
    const now = performance.now()
    if (now - lastStepRef.current < 1100) return
    const next = Math.min(10, Math.max(1, current + direction))
    if (next === current) return
    lastStepRef.current = now
    stateRef.current = next
    setLayout(next)
  }, [])

  // Wheel, keyboard and touch stepping across the ten layouts.
  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      if (menuOpenRef.current) return
      if (Math.abs(event.deltaY) < 6) return
      step(event.deltaY > 0 ? 1 : -1)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false)
        return
      }
      if (menuOpenRef.current) return
      if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault()
        step(1)
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault()
        step(-1)
      }
    }

    const onTouchStart = (event: TouchEvent) => {
      touchStartYRef.current = event.touches[0]?.clientY ?? null
    }

    const onTouchMove = (event: TouchEvent) => {
      if (menuOpenRef.current) return
      event.preventDefault()
      const y = event.touches[0]?.clientY
      if (y == null || touchStartYRef.current == null) return
      const dy = y - touchStartYRef.current
      if (Math.abs(dy) > 40) {
        step(dy < 0 ? 1 : -1)
        touchStartYRef.current = y
      }
    }

    const onTouchEnd = () => {
      touchStartYRef.current = null
    }

    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchmove", onTouchMove, { passive: false })
    window.addEventListener("touchend", onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchmove", onTouchMove)
      window.removeEventListener("touchend", onTouchEnd)
    }
  }, [step])

  const paragraphStyle = useMemo<CSSProperties | undefined>(() => {
    if (!measure) return undefined
    if (measure.phone) {
      return {
        left: measure.offsetX + measure.gridW * 0.02,
        top: measure.offsetY + measure.gridH * 0.02,
        width: measure.gridW * 0.56,
      }
    }
    return {
      left: measure.offsetX,
      top: measure.offsetY + measure.gridH * 0.068,
      width: measure.gridW * 0.6,
    }
  }, [measure])

  const tileContent: Record<TileId, ReactNode> = {
    A: (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/scenes/studio-set.webp"
          alt="Behind-the-scenes cinema soundstage at night with a cinematographer on a crane dolly and warm tungsten beams slicing through mist"
          className={styles.coverImg}
          draggable={false}
        />
        <span className={styles.photoLabel}>Studio 03 / On set</span>
      </>
    ),
    B: (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/scenes/night-courier.webp"
          alt="Neo-noir movie still of a lone courier walking down a rain-slicked cobblestone street past warm amber shopfront windows and a classic dark coupe"
          className={styles.coverImg}
          draggable={false}
        />
        <span className={styles.photoLabel}>Night Courier / Pipeline</span>
      </>
    ),
    C: (
      <>
        <span className={styles.statementTag}>Shot 03 / On set</span>
        {layout === 4 && (
          <Typed text={STATEMENT} speed={34} className={styles.statementText} />
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/flying/film-camera.webp"
          alt=""
          aria-hidden
          draggable={false}
          className={styles.statementCutout}
        />
      </>
    ),
    D: (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/flying/film-reel.webp"
          alt="Vintage 35mm film reel with an unspooling film tail"
          draggable={false}
        />
        <span className={styles.tileTag}>S.03 / 9:16</span>
      </>
    ),
    E: (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/flying/film-strip.webp"
          alt="Curved strip of blank 35mm film catching warm light"
          draggable={false}
        />
        <span className={styles.tileTag}>05 agents / 01 brief</span>
      </>
    ),
    F: (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/flying/clapperboard.webp"
          alt="Vintage film clapperboard with amber-striped hinged arm"
          draggable={false}
        />
        <span className={styles.tileTag}>Take 04 / Confirm</span>
      </>
    ),
    G: (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/flying/spotlight.webp"
          alt="Vintage tungsten Fresnel cinema spotlight with open barn doors and a warm glowing amber lens"
          draggable={false}
        />
        <span className={styles.tileTag}>9:16 / Scene locked</span>
      </>
    ),
    card1: (
      <>
        {layout === 2 && (
          <Typed text={CARD1_TEXT} speed={24} className={styles.card1Text} />
        )}
        <Link
          href="/pipeline"
          className={styles.card1Arrow}
          aria-label="Open the production pipeline"
          tabIndex={layout === 2 ? 0 : -1}
        >
          <ArrowUpRight />
        </Link>
      </>
    ),
    card2: (
      <>
        {layout === 6 && (
          <>
            <Typed text={CARD2_TITLE} speed={26} className={styles.card2Title} />
            <Typed text={CARD2_BODY} speed={12} className={styles.card2Body} />
          </>
        )}
      </>
    ),
    card3: (
      <>
        {(layout === 7 || layout === 8) && (
          <>
            <Typed text={CARD3_NUMBER} speed={60} className={styles.card3Number} />
            <Typed text={CARD3_BODY} speed={11} className={styles.card3Body} />
          </>
        )}
      </>
    ),
    wave: <WaveCanvas active={layout >= 8} />,
    portrait: (
      <div className={styles.typographicTile}>
        <strong>
          LOCAL-FIRST
          <br />
          BYOK
        </strong>
        <span>No account / keys stay in your browser</span>
      </div>
    ),
  }

  const tileClass: Record<TileId, string> = {
    A: "",
    B: "",
    C: styles.statementTile,
    D: `${styles.reelTile} ${styles.containTile}`,
    E: `${styles.stripTile} ${styles.containTile}`,
    F: `${styles.cutoutTile} ${styles.containTile}`,
    G: `${styles.spotlightTile} ${styles.containTile}`,
    card1: styles.accentCard,
    card2: styles.accentCard,
    card3: styles.accentCard,
    wave: styles.waveTile,
    portrait: "",
  }

  return (
    <section
      className={styles.page}
      aria-label="MoneyPrinter Studio — interactive production studio showcase"
      aria-roledescription="carousel"
    >
      <div className={styles.card}>
        {/* Nav */}
        <nav className={styles.nav} aria-label="Primary">
          <Link href="/" className={styles.brand} aria-label="MoneyPrinter Studio home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/mark.png"
              alt=""
              aria-hidden
              draggable={false}
              className={styles.brandMark}
            />
            <span>MONEYPRINTER.</span>
          </Link>
          <div className={styles.rightCluster}>
            <div className={styles.socials}>
              <Link href="/pipeline" className={styles.social} aria-label="Open pipeline">
                <FlowArrowIcon weight="regular" aria-hidden />
              </Link>
              <Link href="/gallery" className={styles.social} aria-label="Open gallery">
                <ImagesIcon weight="regular" aria-hidden />
              </Link>
              <Link href="/settings" className={styles.social} aria-label="Open settings">
                <GearSixIcon weight="regular" aria-hidden />
              </Link>
            </div>
            <span className={styles.meta}>local-first · bring your own keys</span>
            <button
              type="button"
              className={styles.menuBtn}
              aria-expanded={menuOpen}
              aria-controls="studio-menu"
              onClick={() => setMenuOpen((value) => !value)}
            >
              <span className={styles.menuIcon} aria-hidden>
                <span />
                <span />
                <span />
                <span />
              </span>
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </nav>

        <h1 className={styles.title}>
          <span className={styles.srOnly}>MoneyPrinter </span>Studio
        </h1>

        <div ref={gridRef} className={styles.gridMeasure} aria-hidden />
        <div ref={clipRef} className={styles.clip}>
          {ALL_TILES.map((tile) => {
            const target = measure ? rectForTile(tile, layout, measure) : null
            const visible = !!target && target.w > 0.5 && target.h > 0.5
            const display = target ?? lastRects[tile] ?? null
            if (!display) return null
            const style: CSSProperties = {
              transform: `translate3d(${display.x}px, ${display.y}px, 0)`,
              width: display.w,
              height: display.h,
              opacity: visible ? 1 : 0,
            }
            return (
              <div
                key={tile}
                className={`${styles.tile} ${tileClass[tile]} ${visible ? styles.tileVisible : ""}`}
                style={style}
                aria-hidden={!visible}
              >
                {tileContent[tile]}
              </div>
            )
          })}

          {layout >= 9 && measure && paragraphStyle && (
            <p className={styles.paragraph} style={paragraphStyle}>
              <Typed text={PARAGRAPH} speed={12} />
            </p>
          )}
        </div>

        {/* Progress dots */}
        <div className={styles.dots} role="group" aria-label="Showcase layouts">
          {Array.from({ length: 10 }, (_, index) => {
            const target = index + 1
            return (
              <button
                key={target}
                type="button"
                className={`${styles.dot} ${layout === target ? styles.dotActive : ""}`}
                aria-label={`Show layout ${target} of 10`}
                aria-current={layout === target ? "true" : undefined}
                onClick={() => goTo(target)}
              >
                <span />
              </button>
            )
          })}
        </div>

        {/* Footer */}
        <p className={styles.hint} aria-hidden>
          Scroll · Swipe · Arrows
        </p>
        <p className={styles.footerCopy}>
          <span>One logline in. Every scene, shot, and prompt out.</span>
          <span className={styles.footerSub}>A local-first production line for solo filmmakers.</span>
        </p>
        <Link href="/agents/storyboard-generator" className={styles.cta}>
          Open studio
          <span className={styles.ctaCircle}>
            <ArrowRight />
          </span>
        </Link>

        {/* Menu overlay */}
        {menuOpen && (
          <div
            id="studio-menu"
            className={styles.overlay}
            role="dialog"
            aria-modal="true"
            aria-label="Studio menu"
          >
            <button
              type="button"
              className={`${styles.menuBtn} ${styles.overlayClose}`}
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <span className={styles.menuIcon} aria-hidden>
                <span />
                <span />
                <span />
                <span />
              </span>
              Close
            </button>
            <p className={styles.overlayLabel}>MoneyPrinter Studio / Menu</p>
            <div className={styles.overlayLinks}>
              {MENU_LINKS.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={styles.overlayLink}
                  style={{ animationDelay: `${120 + index * 55}ms` }}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                  <small>{link.meta}</small>
                </Link>
              ))}
            </div>
            <div className={styles.overlayFoot}>
              <span>Local-first · Bring your own keys</span>
              <span>Scroll, swipe or use arrow keys</span>
            </div>
          </div>
        )}
      </div>

      <p className={styles.srOnly} role="status" aria-live="polite">
        Layout {layout} of 10
      </p>
    </section>
  )
}
