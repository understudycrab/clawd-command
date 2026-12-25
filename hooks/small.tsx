import type { ClientSurface } from 'claude-code'

import type { SmallMove } from '../types'

// The app counts in character cells. One cell's pixels on the desktop, measured from a screenshot.
const CELL_W = 7
const CELL_H = 16
// Clawd is 12 by 8 squares, about 32 by 26 pixels: the size on the new-session screen.
const W = 2.7 / CELL_W
const H = 3.25 / CELL_H
const ORANGE = '#D97757'
const EYE = '#2A1C18'
const TICK = 70
const WIDE = 12 * W

type Act = 'walk' | 'look' | 'hop' | 'wave' | 'dance' | 'nap'
type State = { x: number; to: number; act: Act; at: number; tick: number; seed: number; isHappy: boolean }
type Spot = [x: number, y: number, w: number, h: number]

const LONG: Record<Act, number> = { walk: 9999, look: 26, hop: 24, wave: 30, dance: 72, nap: 110 }
const ONLY: Partial<Record<SmallMove, Act>> = { dance: 'dance', nap: 'nap', wave: 'wave', hop: 'hop' }

const roll = (seed: number): number => (seed * 1103515245 + 12345) % 2147483648

/** One tick later. Clawd picks what to do next by itself, unless told one thing to do. */
export const next = (s: State, move: SmallMove, columns: number): State => {
  const far = Math.max(0, columns - WIDE)
  const now = { ...s, tick: s.tick + 1, x: Math.min(far, s.x) }

  if (now.act === 'walk') {
    const gap = Math.min(far, now.to) - now.x
    const step = 0.17
    if (Math.abs(gap) > step) return { ...now, x: now.x + Math.sign(gap) * step }
  } else if (now.tick - now.at < LONG[now.act]) {
    return now
  }

  const only = ONLY[move]
  const seed = roll(now.seed)
  const chance = seed / 2147483648
  const fresh = { ...now, seed, at: now.tick, isHappy: false }

  if (only) return { ...fresh, act: only }
  if (now.act !== 'walk') return { ...fresh, act: 'walk', to: (roll(seed) / 2147483648) * far }
  const act: Act = chance < 0.4 ? 'look' : chance < 0.62 ? 'hop' : chance < 0.8 ? 'wave' : chance < 0.95 ? 'dance' : 'nap'

  return { ...fresh, act }
}

/** Where every square goes this tick: [color, spot], in squares, from Clawd's top left. */
export const squares = (s: State): { up: number; side: number; parts: [string, Spot][] } => {
  const age = s.tick - s.at
  const beat = Math.floor(s.tick / 4) % 2
  const hop = s.act === 'hop' || s.isHappy ? Math.abs(Math.sin((age * Math.PI) / 12)) * 5 : 0
  const isDancing = s.act === 'dance'
  const up = hop + (isDancing && beat ? 1.2 : 0)
  const side = isDancing ? (Math.floor(age / 8) % 2 ? 1.2 : -1.2) : 0
  const isStepping = s.act === 'walk'
  // Clawd sinks a little to nap; the feet stay on the box.
  const low = s.act === 'nap' ? 1 : 0
  const leg = (x: number, isLifted: boolean): [string, Spot] => [ORANGE, [x, 5, 1, isLifted ? 2 : 3]]
  const parts: [string, Spot][] = [
    leg(2, isStepping && beat === 0), leg(4, isStepping && beat === 1),
    leg(7, isStepping && beat === 0), leg(9, isStepping && beat === 1),
    [ORANGE, [2, low, 8, 6]],
  ]
  const isUp = hop > 0 || isDancing
  const isLeftUp = isUp && (!isDancing || beat === 0)
  const isRightUp = s.act === 'wave' ? Math.floor(age / 4) % 2 === 0 : isUp && (!isDancing || beat === 1)
  parts.push([ORANGE, isLeftUp ? [0, -1, 2.2, 4] : [0, 2 + low, 2.2, 2]])
  parts.push([ORANGE, isRightUp ? [9.8, -1, 2.2, 4] : [9.8, 2 + low, 2.2, 2]])

  const isShut = s.act === 'nap' || s.isHappy || s.tick % 55 < 3
  const glance = s.act === 'walk' ? (s.to > s.x ? 0.5 : -0.5) : s.act === 'look' ? (age % 26 < 13 ? -0.6 : 0.6) : 0
  for (const x of [4, 7]) parts.push([EYE, isShut ? [x - 0.4, 2.2 + low, 1.8, 0.6] : [x + glance, 1 + low, 1, 2]])

  return { up, side, parts }
}

export default function Small(props: { move: SmallMove; columns: number; rows: number }, surface: ClientSurface<State>) {
  const { Box, Text } = surface.elements
  const columns = surface.columns || props.columns
  const rows = surface.rows || props.rows
  const state = surface.state ?? { x: Math.max(0, columns - WIDE - 2), to: columns * 0.4, act: 'walk' as Act, at: 0, tick: 0, seed: 7, isHappy: false }

  if (surface.state === undefined) {
    surface.setState(state)
    surface.every(TICK, () => {
      if (surface.isMotionReduced || !surface.isWindowFocused || !surface.state) return
      surface.setState(next(surface.state, live.move, surface.columns || live.columns))
    })
    // A click on Clawd gets a happy hop.
    surface.onPointer(e => {
      const s = surface.state
      if (e.type !== 'down' || !s) return
      const x = e.fine?.x ?? e.x + 0.5
      if (x >= s.x - 0.5 && x <= s.x + WIDE + 0.5) surface.setState({ ...s, act: 'hop', at: s.tick, isHappy: true })
    })
  }
  live = { move: props.move, columns }

  const { up, side, parts } = squares(surface.isMotionReduced ? { ...state, act: 'look', tick: 10, at: 10 } : state)
  const ground = rows - 8 * H
  // Whole pixels, so the squares keep their shape on the move.
  const at = Math.round((state.x + side * W) * CELL_W) / CELL_W
  const lift = Math.round(up * H * CELL_H) / CELL_H
  const z = state.act === 'nap' ? 'z'.repeat(1 + (Math.floor(state.tick / 12) % 3)) : ''

  return (
    <Box width={columns} height={rows}>
      {parts.map(([color, [x, y, wide, tall]], i) => {
        const left = at + x * W
        const top = ground + y * H - lift
        return (
          <Box key={`p${i}`} position="absolute" left={left} right={columns - left - wide * W} top={top} bottom={rows - top - tall * H} backgroundColor={color} />
        )
      })}
      {z === '' ? null : (
        <Box position="absolute" left={state.x + WIDE} top={ground - 0.9}>
          <Text dimColor>{z}</Text>
        </Box>
      )}
    </Box>
  )
}

// What the timer reads: the newest props, not the ones it was started with.
let live: { move: SmallMove; columns: number } = { move: 'any', columns: 0 }
