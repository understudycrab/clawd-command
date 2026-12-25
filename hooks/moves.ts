import type { Pose, Prop, Routine } from '../types'

const pose = (x: number, y = 0, more: Partial<Pose> = {}): Pose => ({ x, y, turn: 0, squash: 1, arms: 'down', eyes: 'open', ...more })
const prop = (emoji: string, frames: [number, number, number?, number?, number?][], isInFront = false): Prop => ({
  emoji,
  isInFront,
  frames: frames.map(([x, y, turn = 0, size = 24, opacity = 1]) => ({ x, y, turn, size, opacity })),
})
const routine = (caption: string, seconds: number, poses: Pose[], more: Partial<Routine> = {}): Routine => ({
  caption, seconds, poses, props: [], hasConfetti: false, hasFlowers: false, ...more,
})
const up = { arms: 'up', eyes: 'happy' } as const
const out = { arms: 'out', eyes: 'happy' } as const

export const THINKING = routine('Clawd is thinking up a routine…', 3, [
  pose(50, 0, { turn: -4 }), pose(50, 0, { eyes: 'closed' }), pose(50, 0, { turn: 4 }), pose(50),
], { props: [prop('💭', [[60, 70, 0, 26], [60, 78, 0, 30], [60, 70, 0, 26]])] })

export const MOVES: Record<string, Routine> = {
  dance: routine('Claws up!', 6, [
    pose(20, 0, up), pose(30, 25, { ...out, turn: 12 }), pose(40, 0, { ...up, squash: 0.85 }), pose(50, 25, { ...out, turn: -12 }),
    pose(60, 0, { ...up, squash: 0.85 }), pose(70, 40, up), pose(80, 0, { ...out, squash: 0.8 }), pose(80, 0, { ...up, turn: 12 }),
    pose(80, 0, { ...up, turn: -12 }), pose(65, 25, out), pose(50, 0, { ...up, squash: 0.85 }), pose(35, 25, out),
  ], { props: [prop('🎵', [[12, 50, -10], [15, 85, 10], [12, 50, -10]]), prop('🎶', [[92, 80, 10], [90, 45, -10], [92, 80, 10]])] }),
  celebrate: routine('WE DID IT!', 4, [
    pose(50, 0, { ...up, squash: 0.75 }), pose(50, 70, up), pose(50, 0, { ...up, squash: 0.75 }), pose(50, 55, { ...up, turn: 8 }),
    pose(50, 0, { ...up, squash: 0.8 }), pose(42, 15, { ...out, turn: -10 }), pose(50, 0, up), pose(58, 15, { ...out, turn: 10 }),
  ], { hasConfetti: true, props: [prop('🎉', [[15, 5, -10, 34], [15, 15, 10, 38], [15, 5, -10, 34]]), prop('🎉', [[85, 15, 10, 38], [85, 5, -10, 34], [85, 15, 10, 38]])] }),
  nap: routine('Shh. Clawd is napping.', 5, [
    pose(50, 0, { squash: 0.72, eyes: 'closed' }), pose(50, 0, { squash: 0.8, eyes: 'closed' }),
  ], { props: [prop('💤', [[58, 45, 0, 14, 0], [62, 70, 0, 22, 1], [66, 100, 0, 30, 0]])] }),
  wave: routine('Hi, friend!', 3, Array.from({ length: 8 }, () => pose(50, 0, { arms: 'wave', eyes: 'happy' }))),
  oops: routine('Oops. Nobody saw that.', 7, [
    pose(50, 0, { eyes: 'wide' }), pose(50, 12, { eyes: 'wide', arms: 'up' }), pose(50, 0, { eyes: 'wide', squash: 0.8 }), pose(50, 0, { eyes: 'closed' }),
    pose(65, 0, { eyes: 'closed' }), pose(80, 0, { eyes: 'closed' }), pose(94, 0, { eyes: 'closed' }), pose(94, 0, { squash: 0.7, eyes: 'closed' }),
    pose(94, 0, { squash: 0.7, eyes: 'open' }), pose(94, 0, { eyes: 'open' }), pose(80), pose(65),
  ], { props: [prop('💦', [[57, 40, 0, 18, 0], [58, 60, 0, 22, 1], [60, 55, 0, 20, 0], [60, 55, 0, 20, 0], [60, 55, 0, 20, 0]])] }),
  compact: routine('It all fits. Probably.', 7, [
    pose(25, 0, { arms: 'out' }), pose(30, 0, { arms: 'up' }), pose(35, 0, { arms: 'out' }), pose(42, 60, { arms: 'up', eyes: 'wide' }),
    pose(50, 42, { squash: 0.75, eyes: 'closed' }), pose(50, 60, { arms: 'up' }), pose(50, 40, { squash: 0.7, eyes: 'closed' }), pose(50, 42, { eyes: 'happy', arms: 'up' }),
    pose(50, 42, { eyes: 'happy', arms: 'out' }), pose(38, 20),
  ], { props: [
    prop('🧳', [[50, 0, 0, 44], [50, 0, 4, 44], [50, 0, -4, 44], [50, 0, 0, 44], [50, 0, 0, 40], [50, 0, 0, 44]]),
    prop('📄', [[10, 10, 0], [30, 80, 180], [50, 20, 360, 12, 0], [50, 20, 360, 12, 0], [50, 20, 360, 12, 0], [50, 20, 360, 12, 0]], true),
    prop('📄', [[90, 10, 0], [70, 90, -180], [50, 20, -360, 12, 0], [50, 20, -360, 12, 0], [50, 20, -360, 12, 0], [50, 20, -360, 12, 0]], true),
  ] }),
  flowers: routine('One special orange one.', 8, [
    pose(15, 0, { arms: 'out' }), pose(35, 0, { arms: 'out' }), pose(55, 0, { arms: 'out' }), pose(58, 0, { arms: 'up', eyes: 'happy' }),
    pose(58, 0, { arms: 'up', eyes: 'happy', turn: 6 }), pose(58, 0, { arms: 'up', eyes: 'happy' }), pose(58, 10, up), pose(40),
  ], { hasFlowers: true, props: [
    prop('💧', [[66, 60, 0, 12, 0], [68, 60, 0, 12, 0], [68, 70, 0, 14, 0], [72, 80, 0, 16, 1], [78, 50, 0, 16, 1], [82, 45, 0, 14, 0], [82, 45, 0, 14, 0], [68, 60, 0, 12, 0]], true),
    prop('💧', [[66, 60, 0, 12, 0], [68, 60, 0, 12, 0], [68, 70, 0, 14, 0], [68, 75, 0, 16, 1], [73, 45, 0, 16, 1], [73, 40, 0, 14, 0], [82, 45, 0, 14, 0], [68, 60, 0, 12, 0]], true),
  ] }),
}
