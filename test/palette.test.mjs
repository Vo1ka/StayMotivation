import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { areas } from '../src/features/week/model.ts'

const css = readFileSync(new URL('../src/features/week/week.css', import.meta.url), 'utf8')
const palette = Object.fromEntries(
  [...css.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi)].map(([, name, value]) => [name, value]),
)
const rgb = (hex) =>
  hex
    .slice(1)
    .match(/../g)
    .map((s) => parseInt(s, 16))
function luminance(channels) {
  return channels.reduce((total, x, i) => {
    const v = x / 255
    return total + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  }, 0)
}
const blend = (a, b, t) => a.map((v, i) => v * t + b[i] * (1 - t))
function check(label, fg, bg, min) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => x - y)
  const ratio = (b + 0.05) / (a + 0.05)
  assert.ok(ratio >= min, label + ' contrast ' + ratio.toFixed(2))
  return ratio
}

test('Body text, chart labels and links remain readable on the dark surfaces', () => {
  const results = []
  for (const name of ['title', 'text', 'sub', 'value', 'link', 'green']) {
    for (const bg of [palette.bg, palette.panel, '#232b36', '#1e2a38', '#202731', '#222831']) {
      assert.ok(css.includes(bg))
      results.push(check(name, rgb(palette[name]), rgb(bg), 4.5))
    }
  }
  console.log('Minimum contrast of sampled text pairs', Math.min(...results).toFixed(2))
})

test('Button text contrasts with the full blue-green gradient', () => {
  const tones = [palette['button-start'], '#43aaae', palette['button-end'], '#4aabbd']
  for (let i = 1; i < tones.length; i++) {
    for (let n = 0; n <= 100; n++)
      check('button', rgb(palette.ink), blend(rgb(tones[i - 1]), rgb(tones[i]), n / 100), 4.5)
  }
})

test('All seven colours stand out against the bar track, wheel and legend', () => {
  const track = rgb(palette.track)
  for (const [name, value] of areas) {
    const fg = rgb(value)
    check(name + ' bar', blend(fg, rgb('#152535'), 0.86), track, 3)
    const sector = blend(fg, track, 0.065)
    check(name + ' wheel', blend(fg, sector, 0.8), sector, 3)
    check(name + ' icon', fg, rgb('#1e2a38'), 3)
  }
})
