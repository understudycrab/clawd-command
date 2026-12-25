import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'clawd',
  component: 'AbovePrompt',
  surface: 'desktop',
  props: {
    hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 19 }, view: {},
  },
} as const
const RUN = { command: 'clawd', origin: { kind: 'composer' }, presentation: { layout: 'main', columns: 80 } } as const
const POSE = { x: 20, y: 0, turn: 0, squash: 1, arms: 'up', eyes: 'happy' }
const MADE = { caption: 'Tap <tap> tap', seconds: 5, poses: [POSE, { ...POSE, x: 999 }], props: [{ emoji: '🎩', isInFront: true, frames: [{ x: 20, y: 70, turn: 0, size: 24, opacity: 1 }] }], hasConfetti: false, hasFlowers: false }

test('a ready move plays at once, asks no model, and bye clears it', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'test' } }) as never)
  on('clock.now', () => ({ value: 1000 }))
  on('clock.after', () => new Promise(() => {}) as never)
  let asked = 0
  on('model.complete', () => { asked += 1; return { value: { isAnswered: false, reason: 'aborted' } } as never })
  on('ui.render', ($, e) => { const { Text } = $.ui.resolve(e); return <Text>engine</Text> })
  const ran = await $.command.run({ ...RUN, args: 'Dance!' } as never)
  expect(ran.text).toBe('Claws up!')
  const ui = await $.ui.mount(BAND as never)
  expect((await ui.find({ type: 'Text', text: /Claws up/ }))?.text).toBe('Claws up!')
  await $.command.run({ ...RUN, args: 'bye' } as never)
  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  expect(asked).toBe(0)
  await ui.unmount()
})

test('free text becomes a routine, held to the stage', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'test' } }) as never)
  on('clock.now', () => ({ value: 1000 }))
  on('clock.after', () => new Promise(() => {}) as never)
  on('model.complete', () => ({ value: { isAnswered: true, text: '```json\n' + JSON.stringify(MADE) + '\n```', usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } }) as never)
  on('ui.render', ($, e) => { const { Text } = $.ui.resolve(e); return <Text>engine</Text> })
  const ran = await $.command.run({ ...RUN, args: 'tap dance in a top hat' } as never)
  expect(ran.text).toBe('Tap <tap> tap')
  const ui = await $.ui.mount(BAND as never)
  expect((await ui.find({ type: 'Text', text: /Tap/ }))?.text).toBe('Tap <tap> tap')
  await ui.unmount()
})

test('an answer that is no routine ends kindly', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'test' } }) as never)
  on('clock.now', () => ({ value: 1000 }))
  on('clock.after', () => new Promise(() => {}) as never)
  on('model.complete', () => ({ value: { isAnswered: true, text: 'sorry', usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } }) as never)
  const ran = await $.command.run({ ...RUN, args: 'constructor' } as never)
  expect(ran.text).toBe('Clawd couldn’t work that one out. Try again?')
})

test('the reply line says Clawd, and other commands are left alone', async ($, on) => {
  on('ui.render', ($, e) => { const { Text } = $.ui.resolve(e); return <Text>{(e.props as { text: string }).text}</Text> })
  const row = (command: string) => ({ plugin: 'clawd', component: 'CommandOutput', surface: 'desktop', props: { command, args: 'dance', text: 'clawd: Claws up!', isErrored: false } })
  const mine = await $.ui.mount(row('clawd') as never)
  expect((await mine.find({ type: 'Text', text: /Claws/ }))?.text).toBe('Clawd: Claws up!')
  await mine.unmount()
  const other = await $.ui.mount(row('cost') as never)
  expect((await other.find({ type: 'Text', text: /Claws/ }))?.text).toBe('clawd: Claws up!')
  await other.unmount()
})

test('roam draws Clawd behind the window, and bye puts the look back', async ($, on) => {
  const calls: string[] = []
  on('clock.now', () => ({ value: 1000 }))
  on('clock.after', () => new Promise(() => {}) as never)
  on('theme.set', () => { calls.push('set'); return { value: { isDrawn: true, requestId: 'b1' } } as never })
  on('theme.clear', () => { calls.push('clear'); return { value: { isDrawn: false, reason: 'cleared' } } as never })
  on('ui.render', ($, e) => { const { Text } = $.ui.resolve(e); return <Text>engine</Text> })
  const ran = await $.command.run({ ...RUN, args: 'roam' } as never)
  expect(ran.text).toBe('Claws up!')
  const back = await $.ui.mount({ plugin: 'clawd', component: 'Backdrop', surface: 'desktop', requestId: 'b1', props: { scene: 'stroll', plugin: 'clawd', glass: { blur: 0, opacity: 0.6 } } } as never)
  expect(await back.find({ type: 'Svg' })).toBeDefined()
  expect(calls.join()).toBe('set')
  await $.command.run({ ...RUN, args: 'bye' } as never)
  expect((await back.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  expect(calls.join()).toBe('set,clear')
  await back.unmount()
})

test('a roam ends by itself, and puts the look back', async ($, on) => {
  const calls: string[] = []
  on('clock.now', () => ({ value: 1000 }))
  on('clock.after', () => ({ value: undefined }) as never)
  on('theme.set', () => { calls.push('set'); return { value: { isDrawn: true, requestId: 'b1' } } as never })
  on('theme.clear', () => { calls.push('clear'); return { value: { isDrawn: false, reason: 'cleared' } } as never })
  on('ui.render', ($, e) => { const { Text } = $.ui.resolve(e); return <Text>engine</Text> })
  await $.command.run({ ...RUN, args: 'roam celebrate' } as never)
  const ui = await $.ui.mount(BAND as never)
  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  expect(calls.join()).toBe('set,clear')
  await ui.unmount()
})

test('a roaming nap ends too', async ($, on) => {
  const calls: string[] = []
  on('clock.now', () => ({ value: 1000 }))
  on('clock.after', () => ({ value: undefined }) as never)
  on('theme.set', () => { calls.push('set'); return { value: { isDrawn: true, requestId: 'b1' } } as never })
  on('theme.clear', () => { calls.push('clear'); return { value: { isDrawn: false, reason: 'cleared' } } as never })
  on('ui.render', ($, e) => { const { Text } = $.ui.resolve(e); return <Text>engine</Text> })
  await $.command.run({ ...RUN, args: 'roam nap' } as never)
  const ui = await $.ui.mount(BAND as never)
  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  expect(calls.join()).toBe('set,clear')
  await ui.unmount()
})

test('a model request that fails ends kindly', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'test' } }) as never)
  on('clock.now', () => ({ value: 1000 }))
  on('clock.after', () => new Promise(() => {}) as never)
  on('model.complete', () => { throw new Error('blocked') })
  const ran = await $.command.run({ ...RUN, args: 'juggle' } as never)
  expect(ran.text).toBe('Clawd couldn’t work that one out (not sent). Try again?')
})

const EDGE = {
  plugin: 'clawd', component: 'BesidePrompt', surface: 'desktop',
  props: { maxColumns: 6, floatRows: 20, floatColumns: 100, isWorking: false, view: {} },
} as const

test('small Clawd walks on the message box, solid, and bye clears it', async ($, on) => {
  on('clock.now', () => ({ value: 1000 }))
  on('ui.render', ($, e) => { const { Text } = $.ui.resolve(e); return <Text>engine</Text> })
  const ran = await $.command.run({ ...RUN, args: 'small' } as never)
  expect(ran.text).toBe('A small Clawd hops onto your message box.')
  const ui = (await $.ui.mount(EDGE as never)) as any
  expect(await ui.find({ type: 'Client' })).toBeDefined()
  await ui.resize({ columns: 88, rows: 4 })
  type Square = { props: { backgroundColor?: string; left: number; top: number } }
  const body = async (): Promise<Square['props'][]> =>
    (await ui.findAll({ type: 'Box', in: 'small' })).map((b: Square) => b.props).filter((p: Square['props']) => p.backgroundColor === '#D97757')
  const before = await body()
  expect(before.length).toBe(7)
  await ui.advance(1500)
  const walked = await body()
  expect(walked[4]!.left < before[4]!.left).toBe(true)
  // A click on Clawd gets a hop.
  await ui.pointer({ type: 'down', x: Math.round(walked[4]!.left) + 1, y: 3, button: 'left' })
  await ui.advance(420)
  expect((await body())[4]!.top < walked[4]!.top - 0.3).toBe(true)
  await $.command.run({ ...RUN, args: 'bye' } as never)
  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await ui.unmount()
})

test('a narrow window leaves small Clawd out', async ($, on) => {
  on('clock.now', () => ({ value: 1000 }))
  on('ui.render', ($, e) => { const { Text } = $.ui.resolve(e); return <Text>engine</Text> })
  await $.command.run({ ...RUN, args: 'small nap' } as never)
  const ui = await $.ui.mount({ ...EDGE, props: { ...EDGE.props, floatColumns: 7, maxColumns: 0 } } as never)
  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await ui.unmount()
})
