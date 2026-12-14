import { worlds, ranking, materials, categories } from './public/compare.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from './server.js'
import {
  planets,
  planetQuiz,
  lesson,
  generate,
  starter,
  matches,
} from './public/engine.js'
import {
  fresh,
  finish,
  expire,
  day,
  completeLesson,
} from './public/progress.js'

test('distinct planets count on the same and consecutive days', () => {
  const s = fresh()
  assert(finish(s, 'Earth', 3, 100))
  assert(finish(s, 'Mars', 2, 100))
  assert(!finish(s, 'Earth', 1, 101))
  expire(s, 102)
  assert.equal(s.streak.length, 2)
  assert(finish(s, 'Venus', 0, 102))
  assert.equal(s.streak.length, 3)
  assert.equal(s.learned.Earth.best, 3)
})
test('missing a day clears streak only, including after reload', () => {
  const s = fresh()
  finish(s, 'Mars', 3, 100)
  const restored = JSON.parse(JSON.stringify(s))
  expire(restored, 101)
  assert.equal(restored.streak.length, 1)
  expire(restored, 102)
  assert.equal(restored.streak.length, 0)
  assert.equal(restored.learned.Mars.score, 3)
  assert.equal(restored.stars, 3)
  assert(finish(restored, 'Mars', 1, 102))
})
test('practice cannot extend a streak or prevent expiry', () => {
  const s = fresh()
  finish(s, 'Mars', 3, 100)
  finish(s, null, 5, 101)
  finish(s, 'Earth', 1, 102)
  assert.deepEqual(s.streak, ['Earth'])
  assert.equal(s.best, 5)
})
test('local dates cross midnight and year boundaries', () => {
  assert.equal(
    day(new Date(2027, 0, 1, 0, 1)) - day(new Date(2026, 11, 31, 23, 59)),
    1,
  )
})
test('lessons can be saved without taking a quiz', () => {
  const s = fresh()
  s.game = { index: 1 }
  assert(completeLesson(s, 'Venus', 100))
  assert.equal(s.rounds, 0)
  assert.equal(s.stars, 0)
  assert.equal(s.learned.Venus.best, undefined)
  assert.deepEqual(s.game, { index: 1 })
  assert(!finish(s, 'Venus', 2, 100))
  assert(!completeLesson(s, 'Venus', 101))
  assert.equal(s.learned.Venus.best, 2)
  assert(!completeLesson(s, 'Sun', 102))
  assert(!finish(s, 'Sun', 3, 102))
  assert.equal(s.last, 101)
  assert.equal(s.streak.length, 1)
  expire(s, 103)
  assert.equal(s.streak.length, 0)
  assert.equal(s.learned.Sun.best, 3)
})
test('all lesson questions have an explanation and four unique options', () => {
  const all = [...planets, 'Sun'].flatMap(lesson)
  assert.equal(all.length, 63)
  for (const [fact, clue, ...options] of all) {
    assert(fact.length > 20)
    assert(clue.endsWith('?'))
    assert.equal(new Set(options).size, 4)
    assert.equal(options.filter((v) => matches(v, options[0])).length, 1)
  }
})
test('all planets and the Sun have five questions matching lesson facts in all modes', () => {
  assert.equal(planets.length, 8)
  for (const p of [...planets, 'Sun'])
    for (const mode of ['mixed', 'typed', 'choice']) {
      const qs = planetQuiz(p, mode)
      assert.equal(qs.length, 5)
      assert.equal(
        qs.filter((q) => q.choices.length).length,
        { mixed: 3, typed: 0, choice: 5 }[mode],
      )
      for (const q of qs) {
        assert(
          lesson(p).some(
            ([fact, clue, a]) =>
              q.answer === a && q.clue === clue && q.fact === fact,
          ),
        )
        if (q.choices.length) {
          assert.equal(new Set(q.choices).size, 4)
          assert(q.choices.includes(q.answer))
        }
      }
    }
  assert(matches(' One ', '1'))
  assert(matches(' RED ', 'Red'))
  assert(!matches('three', 'two'))
})
test('practice still uses personal clues', () => {
  assert.equal(starter.length, 46)
  const qs = generate([{ answer: 'Venus', clue: 'Test clue' }], 'mixed')
  assert.equal(new Set(qs.map((q) => q.answer)).size, 5)
  assert(qs.some((q) => q.clue === 'Test clue'))
})
test('anonymous access with no account or database routes', async (t) => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port
  for (const path of [
    '/',
    '/?planet=Mars',
    '/app.js',
    '/progress.js',
    '/facts.js',
    '/style.css',
    '/engine.js',
    '/compare.js',
  ]) {
    const r = await fetch(base + path)
    assert.equal(r.status, 200)
    assert(!r.headers.has('set-cookie'))
    assert.doesNotMatch(await r.text(), /sign in|password|logout/i)
  }
  for (const path of ['login', 'register', 'state', 'data/orbitly.sqlite']) {
    assert.equal((await fetch(base + '/' + path)).status, 404)
    assert.equal(
      (await fetch(base + '/' + path, { method: 'POST' })).status,
      404,
    )
  }
})
test('three rankings include all planets and allow ties', () => {
  assert.equal(Object.keys(categories).length, 3)
  for (const [key, winner] of Object.entries({
    home: 'Earth',
    danger: 'Venus',
    speed: 'Mercury',
  })) {
    const rows = ranking(key)
    assert.deepEqual(new Set(rows.map((r) => r.name)), new Set(planets))
    assert.equal(rows[0].name, winner)
    assert(rows.every((r, i) => !i || rows[i - 1].value >= r.value))
  }
  assert.equal(ranking('home')[0].value, 100)
  assert.equal(ranking('home').at(-1).rank, 5)
})
test('materials charts have labelled bars totalling 100%', () => {
  for (const p of planets) {
    const bars = Object.entries(worlds[p].parts)
    assert.equal(
      bars.reduce((sum, [, n]) => sum + n, 0),
      100,
    )
    for (const [label, n] of bars) {
      assert(materials(p).includes(label))
      assert(materials(p).includes(n + '%'))
    }
  }
})
test('old scores retain their denominator until matched or beaten', () => {
  const s = fresh()
  s.learned.Mars = { best: 2 }
  finish(s, 'Mars', 3)
  assert.equal(s.learned.Mars.bestTotal, 3)
  finish(s, 'Mars', 4)
  assert.equal(s.learned.Mars.bestTotal, 5)
  assert.equal(s.learned.Mars.best, 4)
})
