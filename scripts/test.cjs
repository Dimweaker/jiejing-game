'use strict'
const assert = require('node:assert/strict')
global.window = global
for (const name of ['inscriptions', 'ink', 'fire', 'pond', 'journey']) {
  require('../src/' + name + '.js')
}
const { levels, choices, solve, valid, hit } = window.Journey
assert.equal(levels.length, 24)

// 只在下一景会承接局面时遍历全部终局，按下一景的状态去重。
function carry(level, starts, next) {
  const entries = new Map([[next.code(next.start), next.start]])
  if (!next.enter) return entries
  const seen = new Set(starts.keys())
  const queue = [...starts.values()]
  for (const q of queue) {
    if (level.solved(q)) {
      const entry = next.enter({ ...next.start }, q)
      entries.set(next.code(entry), entry)
      continue
    }
    for (const step of choices(level, q)) {
      const key = level.code(step.next)
      if (seen.has(key)) continue
      seen.add(key)
      queue.push(step.next)
    }
  }
  return entries
}

function verify(level, initial) {
  let state = initial
  assert(valid(level, state))
  assert(!level.solved(state))
  const route = solve(level, state)
  assert(route?.length, '未找到解法 ' + level.name)
  for (const step of route) {
    if (!step.k) assert.equal(hit(level, state, step.x, step.y)?.id, step.id)
    const move = choices(level, state).find(m => m.id === step.id)
    assert(move, '动作不可用 ' + step.id)
    state = move.next
    assert(valid(level, state))
  }
  assert(level.solved(state))
}

let starts = new Map([[levels[0].code(levels[0].start), levels[0].start]])
let count = 0
for (const [index, level] of levels.entries()) {
  assert(level.poem.a && level.poem.b && level.poem.author && level.poem.url)
  for (const start of starts.values()) verify(level, start)
  console.log(index + 1, level.name, starts.size, '种开局通过')
  count += starts.size
  if (levels[index + 1]) starts = carry(level, starts, levels[index + 1])
}
console.log('共通过', levels.length, '景，', count, '种开局')
