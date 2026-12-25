export type Pose = {
  x: number
  y: number
  turn: number
  squash: number
  arms: 'down' | 'up' | 'wave' | 'out'
  eyes: 'open' | 'closed' | 'happy' | 'wide'
}
export type PropFrame = { x: number; y: number; turn: number; size: number; opacity: number }
export type Prop = { emoji: string; isInFront: boolean; frames: PropFrame[] }
export type Routine = {
  caption: string
  seconds: number
  poses: Pose[]
  props: Prop[]
  hasConfetti: boolean
  hasFlowers: boolean
}
/** What small Clawd was asked to do; `any` lets Clawd choose. */
export type SmallMove = 'any' | 'dance' | 'nap' | 'wave' | 'hop'
export type Show = { id: number; routine: Routine } | null

declare module 'claude-code' {
  interface PluginState {
    clawd: { show: Shaped<Show>; isInPane: Shaped<boolean>; isRoaming: Shaped<boolean>; small: Shaped<SmallMove | null> }
  }
}
