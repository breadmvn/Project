// Compare calendar dates in the visitor's time zone, including clock changes.
export function day(date = new Date()) {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  )
}
export function fresh() {
  return {
    last: null,
    streak: [],
    learned: {},
    stars: 0,
    rounds: 0,
    best: 0,
    facts: [],
    game: null,
  }
}
export function expire(state, today = day()) {
  if (state.last !== null && today - state.last > 1) {
    state.streak = []
    state.last = null
  }
}
export function finish(state, planet, points, today = day()) {
  expire(state, today)
  const total = state.game?.questions?.length ?? 5
  state.game = null
  state.stars += points
  state.rounds++
  if (!planet) {
    state.best = Math.max(state.best, points)
    return false
  }
  const added = completeLesson(state, planet, today)
  const record = state.learned[planet]
  const keep =
    record.best !== undefined &&
    record.best / (record.bestTotal ?? 3) > points / total
  state.learned[planet] = {
    day: today,
    score: points,
    best: keep ? record.best : points,
    bestTotal: keep ? (record.bestTotal ?? 3) : total,
    scoreTotal: total,
  }
  return added
}
export function completeLesson(state, planet, today = day()) {
  expire(state, today)
  state.learned[planet] = { ...state.learned[planet], day: today }
  if (planet === 'Sun') return false
  state.last = today
  if (state.streak.includes(planet)) return false
  state.streak.push(planet)
  return true
}
