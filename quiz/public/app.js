import { categories, checks, worlds, ranking, materials } from './compare.js'
const $ = (s) => document.querySelector(s)
const view = $('#view')
const launch = new URLSearchParams(location.search).get('planet')
const escapeText = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

function display() {
  const root = document.documentElement
  root.dataset.size = $('#size').value
  root.dataset.theme = $('#theme').value
  root.classList.toggle('still', $('#motion').checked)
  localStorage.orbitDisplay = JSON.stringify([
    root.dataset.size,
    root.dataset.theme,
    $('#motion').checked,
  ])
}
if (localStorage.orbitDisplay) {
  const [size, theme, motion] = JSON.parse(localStorage.orbitDisplay)
  $('#size').value = size
  $('#theme').value = theme
  $('#motion').checked = motion
}
display()
$('dialog').onchange = display
$('#display').onclick = () => $('dialog').showModal()
import {
  planets,
  starter,
  generate,
  lesson,
  planetQuiz,
  matches,
} from './engine.js'
import { fresh, expire, finish, completeLesson } from './progress.js'

const key = 'orbitly.learning.v1'
let state = JSON.parse(localStorage.getItem(key)) || fresh()
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    $('#error').textContent =
      'Storage is full. Progress may be lost when you leave.'
  }
}
function refresh() {
  expire(state)
  document
    .querySelectorAll('[data-count]')
    .forEach((el) => (el.textContent = state.streak.length))
}
window.addEventListener('focus', refresh)
window.addEventListener('storage', (e) => {
  if (e.key === key) {
    state = JSON.parse(e.newValue) || fresh()
    home()
  }
})
setInterval(refresh, 15000)
function show(html) {
  view.innerHTML = html
  refresh()
  const heading = $('h1')
  heading.tabIndex = -1
  heading.focus()
  if ($('#home')) $('#home').onclick = home
  if ($('#resume')) $('#resume').onclick = question
}
const back = '<button id="home">← Home</button>'
const streak = '<span>🔥 Streak · <span data-count></span>/8</span>'
const modes = `<label>Quiz style<select id="mode"><option value="mixed">A mix of both</option><option value="choice">Multiple choice</option><option value="typed">Type my answers</option></select></label>`
function resume() {
  const g = state.game
  return g
    ? `<button class="primary" id="resume">Resume ${g.planet || 'practice'} · ${g.index}/${g.questions.length} answered</button>`
    : ''
}
function home() {
  show(`<b>ORBITLY ACADEMY</b><h1>Explore the planets</h1>
   <div class="stats">${streak}<span>✓ ${planets.filter((p) => state.learned[p]).length}/8 learned</span><span>★ ${state.stars} stars</span></div>
   <p>Read about a planet and choose “Finish lesson” to grow your streak. Quizzes are optional. Each planet counts once. Visit a lesson again to keep going. Miss a day and your streak starts over.</p>
   <button id="rankings" class="compare">🏆 Compare planets · 3 rankings →</button>
   ${resume()}
   <div class="grid worlds">${planets.map((p) => `<button data-world="${p}">${p}<small>${label(p)}</small></button>`).join('')}</div>
   <button class="sun" data-world="Sun">☀ The Sun · ${label('Sun')}</button>
   <details><summary>Practice quiz &amp; custom clues</summary>
   <p>Guess five planets from clues. Practice earns stars and doesn’t change your streak. Best score · ${state.best}/5</p>
   ${modes}<button class="primary" id="practice">Play practice quiz</button>
   <button id="custom">My clues</button></details>
   <p><small>${state.rounds} quizzes completed · Saved in this browser</small></p>`)
  for (const btn of view.querySelectorAll('[data-world]'))
    btn.onclick = () => learn(btn.dataset.world)
  $('#rankings').onclick = () => compare()
  $('#practice').onclick = () => start(null)
  $('#custom').onclick = () => custom()
}
function compare(key = 'home', focus) {
  show(`${back}
 <h1>Planet rankings</h1>
 <label>What shall we compare?<select id="category">${Object.entries(categories)
   .map(
     ([k, c]) =>
       `<option value="${k}" ${k === key ? 'selected' : ''}>${c.title}</option>`,
   )
   .join('')}</select></label>
 <div id="results" aria-live="polite"></div>`)
  function draw() {
    const k = $('#category').value
    const c = categories[k]
    const order = ranking(k)
    $('#results').innerHTML =
      `<h2>🏆 ${order[0].name} takes first place!</h2><p>${c.intro}</p>
   ${
     k === 'home'
       ? `<details><summary>Which checks count?</summary><ul>${checks
           .map(
             (check, i) =>
               `<li>${check} · ${order
                 .filter((r) => worlds[r.name].flags[i])
                 .map((r) => r.name)
                 .join(', ')}</li>`,
           )
           .join('')}</ul></details>`
       : ''
   }
   <p><small>Choose a planet to see what it’s made of.</small></p>
   ${order.map(({ rank, name, value }) => `<button class="rank ${focus === name ? 'current' : ''}" data-planet="${name}"><b>#${rank}</b><span>${name}${k === 'danger' ? '<small>Average ' + worlds[name].temp + '°C</small>' : ''}</span><span>${value}${c.unit}</span></button>`).join('')}
   <p><a href="${c.source}" target="_blank" rel="noopener">NASA planet facts</a></p>`
    for (const btn of view.querySelectorAll('[data-planet]'))
      btn.onclick = () => learn(btn.dataset.planet)
  }
  $('#category').onchange = draw
  draw()
}
function label(p) {
  const record = state.learned[p]
  if (!record) return 'Learn →'
  return record.best === undefined
    ? '✓ Learned'
    : '✓ Best ' + record.best + '/' + (record.bestTotal ?? 3)
}
function learn(p) {
  const sun = p === 'Sun'
  const name = sun ? 'the Sun' : p
  const facts = lesson(p)
  show(`${back}<div class="stats"><b>${sun ? 'BONUS STAR' : 'PLANET ' + (planets.indexOf(p) + 1)}</b>${streak}</div>
 <h1>Meet ${name}</h1>
 <p>${facts[0][0]}</p>
 ${sun ? '' : `<button id="rankings" class="compare">🏆 Compare planets →</button>`}
 <ul class="reading">${facts
   .slice(1)
   .map(([fact]) => '<li>' + escapeText(fact) + '</li>')
   .join('')}</ul>
 ${sun ? '' : materials(p)}
 ${sun ? '<p>This bonus lesson is separate from your eight planets.</p>' : ''}
 <button id="finish" class="primary">Finish lesson ✓</button>
 <p id="saved" role="status"></p>
 <button id="explore" hidden>Explore more →</button>
 <details><summary>Optional quiz · 5 questions</summary>
 ${modes}<button class="primary" id="start">Take the quiz →</button></details>
 ${resume()}
 <details><summary>Find out more</summary><ul>${[...starter, ...state.facts]
   .filter((f) => f.answer === p)
   .map((f) => '<li>' + escapeText(f.clue) + '</li>')
   .join('')}</ul>
 <a href="https://science.nasa.gov/${p.toLowerCase()}/facts/" target="_blank" rel="noopener">NASA facts about ${name}</a></details>`)
  if (!sun) $('#rankings').onclick = () => compare('home', p)
  $('#finish').onclick = () => {
    const added = completeLesson(state, p)
    save()
    refresh()
    $('#saved').textContent = sun
      ? 'Sun lesson saved!'
      : added
        ? 'Lesson saved! +1 planet for your streak.'
        : 'Lesson saved! This planet is already in your streak.'
    $('#finish').hidden = true
    $('#explore').hidden = false
    $('#explore').focus()
  }
  $('#explore').onclick = home
  $('#start').onclick = () => start(p)
}
function start(planet) {
  if (state.game && !confirm('Replace your unfinished quiz?')) return
  const mode = $('#mode').value
  state.game = {
    planet,
    index: 0,
    points: 0,
    questions: planet ? planetQuiz(planet, mode) : generate(state.facts, mode),
  }
  save()
  question()
}
function question() {
  const g = state.game
  const q = g.questions[g.index]
  show(`<b>${g.planet || 'Practice'} · ${g.index + 1} OF ${g.questions.length} · ★ ${g.points}</b>
    <progress max="${g.questions.length}" value="${g.index}" aria-label="Questions answered"></progress>
    <h1>${escapeText(q.clue)}</h1>
    <p>${q.fact ? (q.choices.length ? 'Choose one answer.' : 'Type a word, name or number.') : g.planet ? 'Fill in the blank.' : 'Which planet am I?'}</p>
    ${
      q.choices.length
        ? '<div class="grid">' +
          q.choices
            .map((p) => '<button>' + escapeText(p) + '</button>')
            .join('') +
          '</div>'
        : '<form><label>Your answer<input required maxlength="50" autocomplete="off"></label><button class="primary">Check answer</button></form>'
    }
    ${back}`)
  for (const btn of view.querySelectorAll('.grid button'))
    btn.onclick = () => answer(btn.textContent)
  if ($('#view form'))
    $('#view form').onsubmit = (e) => {
      e.preventDefault()
      const value = $('#view input').value.trim()
      if (value) answer(value)
    }
  function answer(value) {
    const correct = matches(value, q.answer)
    g.points += Number(correct)
    const done = ++g.index === g.questions.length
    const added = done && finish(state, g.planet, g.points)
    save()
    const result = q.fact
      ? `<strong>Answer · ${escapeText(q.answer)}</strong></p><p>${escapeText(q.fact)}`
      : g.planet
        ? escapeText(q.clue.replace('____', q.answer))
        : escapeText(q.answer)
    show(`<b>${g.planet || 'Practice'} · ★ ${g.points}/${g.questions.length}</b>
      <h1>${correct ? 'You got it!' : 'Good try!'}</h1><p>${result}</p>
      ${
        done
          ? `<h2>${g.planet || 'Practice'} complete!</h2>
      <p>Score saved · ${g.points}/${g.questions.length}</p>
      <div class="stats">${streak} ${added ? '+1 planet!' : g.planet === 'Sun' ? 'Bonus quiz' : g.planet ? 'Planet already counted' : 'Practice round'}</div>
      <button class="primary" id="home">Explore planets →</button>`
          : '<button class="primary" id="next">Next question →</button>' + back
      }`)
    if (!done) $('#next').onclick = question
  }
}
function custom(index = -1) {
  const item = state.facts[index]
  show(`${back}<h1>My practice clues</h1>
  <form><label>Planet<select id="pick">${planets.map((p) => '<option>' + p + '</option>').join('')}</select></label>
  <label>Clue<textarea required minlength="5" maxlength="200" placeholder="I am…"></textarea></label>
  <button class="primary">Save clue</button></form>
  ${state.facts.map((f, i) => `<p>${f.answer} · ${escapeText(f.clue)}</p><button data-edit="${i}">Edit</button> <button data-remove="${i}">Delete</button>`).join('')}`)
  if (item) {
    $('#pick').value = item.answer
    $('textarea').value = item.clue
  }
  $('#view form').onsubmit = (e) => {
    e.preventDefault()
    const clue = $('textarea').value.trim()
    if (clue.length < 5) return
    state.facts[item ? index : state.facts.length] = {
      answer: $('#pick').value,
      clue,
    }
    save()
    custom()
  }
  for (const btn of view.querySelectorAll('[data-edit]'))
    btn.onclick = () => custom(Number(btn.dataset.edit))
  for (const btn of view.querySelectorAll('[data-remove]'))
    btn.onclick = () => {
      if (confirm('Delete this clue?')) {
        state.facts.splice(Number(btn.dataset.remove), 1)
        save()
        custom()
      }
    }
}
const target = [...planets, 'Sun'].find(
  (p) => p.toLowerCase() === launch?.toLowerCase(),
)
if (target) learn(target)
else home()
