import type { Pose, Prop, Routine } from '../types'

const STRIP = 640
const PANEL = 320
// The width being drawn. A drawing is made in one go, so nothing else sees it change.
let width = STRIP
const HEIGHT = 120
const GROUND = 104
const CELL = 6
const ORANGE = '#D97757'
const EYE = '#2A1C18'
const PARTY = ['#8E62CC', '#C3ADF2', '#A9489F', '#D58FD6', '#EBB9E6', '#F2913D']

const clamp = (n: unknown, low: number, high: number, other: number): number =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : other
const round = (n: number): number => Math.round(n * 100) / 100
const oneOf = <T extends string>(value: unknown, list: readonly T[], other: T): T =>
  list.find(one => one === value) ?? other
const list = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter(one => typeof one === 'object' && one !== null) : []
const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Whatever a model wrote, held to what the stage can draw. */
export const tidy = (raw: unknown): Routine | null => {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  const poses = list(r.poses).slice(0, 24).map((p): Pose => ({
    x: clamp(p.x, 0, 100, 50),
    y: clamp(p.y, 0, 100, 0),
    turn: clamp(p.turn, -720, 720, 0),
    squash: clamp(p.squash, 0.5, 1.4, 1),
    arms: oneOf(p.arms, ['down', 'up', 'wave', 'out'], 'down'),
    eyes: oneOf(p.eyes, ['open', 'closed', 'happy', 'wide'], 'open'),
  }))
  if (poses.length === 0) return null
  const props = list(r.props).slice(0, 8).map((p): Prop => ({
    emoji: Array.from(typeof p.emoji === 'string' ? p.emoji : '').slice(0, 8).join(''),
    isInFront: p.isInFront === true,
    frames: list(p.frames).slice(0, 24).map(f => ({
      x: clamp(f.x, -10, 110, 50),
      y: clamp(f.y, -10, 110, 0),
      turn: clamp(f.turn, -1080, 1080, 0),
      size: clamp(f.size, 8, 48, 24),
      opacity: clamp(f.opacity, 0, 1, 1),
    })),
  }))
  return {
    caption: (typeof r.caption === 'string' ? r.caption : '').replace(/\s+/g, ' ').trim().slice(0, 90),
    // No pose may pass faster than about a quarter of a second: nothing flashes.
    seconds: Math.max(clamp(r.seconds, 2, 16, 5), poses.length * 0.25),
    poses,
    props: props.filter(p => p.emoji !== '' && p.frames.length > 0),
    hasConfetti: r.hasConfetti === true,
    hasFlowers: r.hasFlowers === true,
  }
}

const px = (x: number): number => round(40 + (x * (width - 80)) / 100)
const py = (y: number): number => round(GROUND - y * 0.55)
const looped = <T>(items: readonly T[]): T[] => [...items, items[0] as T]

const moves = (kind: string, values: string[], seconds: number, add = false): string =>
  `<animateTransform attributeName="transform" type="${kind}" values="${values.join(';')}" dur="${seconds}s" repeatCount="indefinite"${add ? ' additive="sum"' : ''}/>`
const shows = (flags: boolean[], seconds: number): string =>
  `<animate attributeName="opacity" calcMode="discrete" values="${flags.map(f => (f ? 1 : 0)).join(';')}" dur="${seconds}s" repeatCount="indefinite"/>`
const cells = (color: string, ...boxes: [number, number, number, number][]): string =>
  boxes
    .map(([x, y, w, h]) => `<rect x="${(x - 6) * CELL}" y="${(y - 8) * CELL}" width="${w * CELL}" height="${h * CELL}" fill="${color}"/>`)
    .join('')

const clawd = ({ poses, seconds }: Routine, isRoaming = false): string => {
  const all = looped(poses)
  // Each arm is drawn once for each way it is held; the left one mirrors the right.
  const held: Record<Pose['arms'], [number, number, number, number]> = {
    down: [10, 2, 2, 2], out: [10, 1, 3, 2], up: [10, -2, 2, 5], wave: [10, -2, 2, 5],
  }
  const arm = (side: 1 | -1): string =>
    (Object.keys(held) as Pose['arms'][])
      .map(kind => {
        const [x, y, w, h] = held[kind === 'wave' && side === -1 ? 'down' : kind]
        const box = cells(ORANGE, side === 1 ? [x, y, w, h] : [12 - x - w, y, w, h])
        const sway =
          kind === 'wave' && side === 1
            ? `<g><animateTransform attributeName="transform" type="rotate" values="-12 24 -30;28 24 -30;-12 24 -30" dur="0.6s" repeatCount="indefinite"/>${box}</g>`
            : box
        return `<g opacity="${poses[0]?.arms === kind ? 1 : 0}">${shows(poses.map(p => p.arms === kind), seconds)}${sway}</g>`
      })
      .join('')
  const eyes = {
    open: cells(EYE, [4, 1, 1, 2], [7, 1, 1, 2]),
    closed: cells(EYE, [3.5, 2.2, 2, 0.5], [6.5, 2.2, 2, 0.5]),
    happy: `<path d="M${-2.6 * CELL} ${-5.4 * CELL}l5 -5l5 5M${0.6 * CELL} ${-5.4 * CELL}l5 -5l5 5" fill="none" stroke="${EYE}" stroke-width="3"/>`,
    wide: cells(EYE, [3.7, 0.6, 1.6, 3], [6.7, 0.6, 1.6, 3]),
  }
  const walks = poses.map((p, i) => isRoaming ? p.y < 5 : Math.abs(p.x - (all[i + 1] as Pose).x) > 1 && p.y < 5)
  const step = (up: number, down: number): string =>
    `<g><animateTransform attributeName="transform" type="translate" calcMode="discrete" values="0 ${up};0 ${down}" dur="0.32s" repeatCount="indefinite"/>`
  const isAt = all.map(p => `${px(p.x)} ${py(p.y)}`)
  return (
    `<g transform="translate(${isAt[0]})">${moves('translate', isAt, seconds)}` +
    `<g>${moves('rotate', all.map(p => `${p.turn} 0 -20`), seconds)}` +
    `<g>${moves('scale', all.map(p => `${round(2 - p.squash)} ${p.squash}`), seconds)}` +
    `<g opacity="${walks[0] ? 1 : 0}">${shows(walks, seconds)}${step(-4, 0)}${cells(ORANGE, [2, 6, 1, 2], [7, 6, 1, 2])}</g>${step(0, -4)}${cells(ORANGE, [4, 6, 1, 2], [9, 6, 1, 2])}</g></g>` +
    `<g opacity="${walks[0] ? 0 : 1}">${shows(walks.map(w => !w), seconds)}${cells(ORANGE, [2, 6, 1, 2], [4, 6, 1, 2], [7, 6, 1, 2], [9, 6, 1, 2])}</g>` +
    arm(-1) +
    arm(1) +
    cells(ORANGE, [2, 0, 8, 6]) +
    (Object.keys(eyes) as Pose['eyes'][])
      .map(kind => `<g opacity="${poses[0]?.eyes === kind ? 1 : 0}">${shows(poses.map(p => p.eyes === kind), seconds)}${eyes[kind]}</g>`)
      .join('') +
    `</g></g></g>`
  )
}

const prop = (p: Prop, seconds: number): string => {
  const all = looped(p.frames)
  const first = all[0] as Prop['frames'][number]
  const at = all.map(f => `${px(f.x)} ${py(f.y)}`)
  return (
    `<g transform="translate(${at[0]})">${moves('translate', at, seconds)}<g>${moves('rotate', all.map(f => String(f.turn)), seconds)}` +
    `<g transform="scale(${round(first.size / 24)})">${moves('scale', all.map(f => String(round(f.size / 24))), seconds)}` +
    `<text font-size="24" text-anchor="middle" y="-2" opacity="${first.opacity}"><animate attributeName="opacity" values="${all.map(f => f.opacity).join(';')}" dur="${seconds}s" repeatCount="indefinite"/>${escape(p.emoji)}</text></g></g></g>`
  )
}

const confetti = (): string =>
  Array.from({ length: 34 }, (_, i) => {
    const x = (i * 197) % width
    const time = 2.6 + ((i * 7) % 10) / 5
    const wait = ((i * 13) % 26) / 10
    const drift = ((i * 31) % 60) - 30
    return (
      `<g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.05;.85;1" dur="${time}s" begin="${wait}s" repeatCount="indefinite"/>` +
      `<animateTransform attributeName="transform" type="translate" values="${x} -48;${x + drift} ${HEIGHT}" dur="${time}s" begin="${wait}s" repeatCount="indefinite"/>` +
      `<rect x="-3" y="-3" width="6" height="6" fill="${PARTY[i % PARTY.length]}"/></g>`
    )
  }).join('')

const flowers = (): string =>
  [
    [72, 34, ['#8E62CC', '#C3ADF2', '#A9489F', '#D58FD6', '#EBB9E6'], '#F2913D'],
    [83, 50, ['#C2452D', '#F59A3C', '#F58A6B', '#E0601F', '#FBC79A'], '#C3A4EA'],
    [94, 30, ['#EBB9E6', '#D58FD6', '#8E62CC', '#C3ADF2', '#A9489F'], '#F2913D'],
  ]
    .map(([x, tall, petals, heart], i) => {
      const head = (petals as string[])
        .map((c, k) => `<ellipse cx="0" cy="-7" rx="5" ry="6.5" fill="${c}" transform="rotate(${k * 72})"/>`)
        .join('')
      return (
        `<g transform="translate(${px(x as number)} ${GROUND})"><path d="M0 0Q6 ${-(tall as number) / 2} 0 ${-(tall as number)}" stroke="#4F8543" stroke-width="3" fill="none"/>` +
        `<ellipse cx="7" cy="${-(tall as number) / 2}" rx="7" ry="3" fill="#93B582" transform="rotate(-25 7 ${-(tall as number) / 2})"/>` +
        `<g transform="translate(0 ${-(tall as number)})"><g><animateTransform attributeName="transform" type="rotate" values="-7;7;-7" dur="${3 + i * 0.4}s" repeatCount="indefinite"/>` +
        `${head}<circle r="4" fill="${heart}"/></g></g></g>`
      )
    })
    .join('')

/** The whole stage as one animated SVG; in the panel, narrower with more sky. */
export const draw = (routine: Routine, isPanel = false): string => {
  width = isPanel ? PANEL : STRIP
  const top = isPanel ? 40 : 0
  const size = isPanel ? 'width="400" height="200"' : `width="${STRIP}" height="${HEIGHT}"`

  return `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="0 ${-top} ${width} ${HEIGHT + top}">${scene(routine, top)}</svg>`
}

const scene = (routine: Routine, top: number): string =>
  `<defs><clipPath id="stage"><rect y="${-top}" width="${width}" height="${HEIGHT + top}" rx="12"/></clipPath></defs><g clip-path="url(#stage)">` +
  `<rect y="${-top}" width="${width}" height="${HEIGHT + top}" fill="#2B2036"/><rect y="${GROUND}" width="${width}" height="${HEIGHT - GROUND}" fill="#423253"/>` +
  (routine.hasFlowers ? flowers() : '') +
  routine.props.filter(p => !p.isInFront).map(p => prop(p, routine.seconds)).join('') +
  clawd(routine) +
  routine.props.filter(p => p.isInFront).map(p => prop(p, routine.seconds)).join('') +
  (routine.hasConfetti ? confetti() : '') +
  `</g>`

const tour = (name: string, stops: [number, number][]): string => {
  const all = looped(stops)

  return `@keyframes ${name}{${all.map(([x, y], i) => `${round((i * 100) / (all.length - 1))}%{transform:translate(${x}px,${y}px)}`).join('')}}`
}

/** Clawd wandering the whole window, behind the chat, acting out the routine on the way. */
export const roam = (routine: Routine): string => {
  width = PANEL
  const front = (isInFront: boolean): string =>
    routine.props.filter(p => p.isInFront === isInFront).map(p => prop(p, routine.seconds)).join('')

  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"><style>' +
    // The square is cropped to the window, so a wide one and a tall one each get their own walk.
    tour('wide', [[120, 330], [420, 300], [860, 380], [700, 560], [880, 700], [480, 640], [140, 700], [260, 500]]) +
    tour('tall', [[230, 170], [600, 130], [770, 300], [420, 440], [240, 640], [640, 720], [770, 860], [300, 850]]) +
    '.sky{fill:#1f1e1d}.tour{transform:translate(120px,330px);animation:wide 28s linear infinite}' +
    '@media (prefers-color-scheme: light){.sky{fill:#faf9f5}}' +
    '@media (max-aspect-ratio: 5/4){.tour{transform:translate(230px,170px);animation-name:tall}}' +
    '</style><rect class="sky" width="1000" height="1000"/>' +
    `<g class="tour"><g transform="scale(1.5) translate(${-PANEL / 2} ${-GROUND})">` +
    (routine.hasFlowers ? flowers() : '') + front(false) + clawd(routine, true) + front(true) +
    (routine.hasConfetti ? confetti() : '') +
    '</g></g></svg>'
  )
}
