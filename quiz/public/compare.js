// Mean temperatures and average orbital speeds from NASA.
// The five flags follow the order of the classroom checklist below.
export const checks = [
  'Solid ground',
  'Water ice on the surface',
  'A spin lasting 20 to 30 hours',
  'Liquid oceans on the surface',
  'Air we can breathe',
]
const rocky = (core) => ({
  'Metal-rich core': core,
  'Rocky layers': 100 - core,
})
// Simplified mass models from the Ice Giants Pre-Decadal Study, section 3.
const gas = {
  'Hydrogen and helium': 85,
  'Water, ammonia and methane group': 10,
  'Rock and metal': 5,
}
const ice = {
  'Hydrogen and helium': 10,
  'Water, ammonia and methane group': 65,
  'Rock and metal': 25,
}
export const worlds = {
  Mercury: { temp: 167, speed: 47.4, flags: [1, 1, 0, 0, 0], parts: rocky(67) },
  Venus: { temp: 464, speed: 35, flags: [1, 0, 0, 0, 0], parts: rocky(30) },
  Earth: { temp: 15, speed: 29.8, flags: [1, 1, 1, 1, 1], parts: rocky(32) },
  Mars: { temp: -65, speed: 24.1, flags: [1, 1, 1, 0, 0], parts: rocky(20) },
  Jupiter: { temp: -110, speed: 13.1, flags: [0, 0, 0, 0, 0], parts: gas },
  Saturn: { temp: -140, speed: 9.7, flags: [0, 0, 0, 0, 0], parts: gas },
  Uranus: { temp: -195, speed: 6.8, flags: [0, 0, 0, 0, 0], parts: ice },
  Neptune: { temp: -200, speed: 5.4, flags: [0, 0, 0, 0, 0], parts: ice },
}
export const categories = {
  home: {
    title: 'Most habitable',
    intro:
      'How much like home is it? Each tick adds 20% to our Orbitly score. Only Earth has air we can breathe. The percentage counts matching features, not your chance of survival.',
    score: (w) => w.flags.reduce((a, b) => a + b) * 20,
    unit: '%',
    source: 'https://science.nasa.gov/solar-system/planets/',
  },
  danger: {
    title: 'Most dangerous temperatures',
    intro:
      'How far from Earth’s average of 15°C is each planet? Bigger gaps mean more extreme heat or cold. This only compares temperature. It leaves out other dangers like pressure and radiation. For giants we use a layer of gas with the same pressure as sea level on Earth.',
    score: (w) => Math.abs(w.temp - worlds.Earth.temp),
    unit: '°C gap',
    source: 'https://science.nasa.gov/resource/solar-system-temperatures/',
  },
  speed: {
    title: 'Fastest around the Sun',
    intro:
      'Imagine a race around the Sun. These speeds show how many kilometres each planet travels in one second on average. Mercury zooms nearly 50 kilometres every second!',
    score: (w) => w.speed,
    unit: ' km/s',
    source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
  },
}
export function ranking(key) {
  const { score } = categories[key]
  const rows = Object.entries(worlds)
    .map(([name, w]) => ({ name, value: score(w) }))
    .sort((a, b) => b.value - a.value)
  let rank = 0
  return rows.map(({ name, value }, i) => {
    if (!i || value !== rows[i - 1].value) rank = i + 1
    return { name, value, rank }
  })
}
export function materials(p) {
  const parts = worlds[p].parts
  const giant = parts === gas || parts === ice
  const model = parts === gas ? 'Jupiter and Saturn' : 'Uranus and Neptune'
  const source = giant
    ? 'https://www.lpi.usra.edu/NASA-academies-resources/full-report-ice-giants.pdf#page=29'
    : ['Venus', 'Earth'].includes(p)
      ? 'https://people.earth.yale.edu/sites/default/files/marchi23.pdf#page=4'
      : 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12647311/'
  return `<figure class="composition"><figcaption>What is ${p} made of?</figcaption>
 <p>Imagine dividing the whole planet into 100 equal parts by mass. Each bar shows roughly how many parts you’d get.</p>
 ${Object.entries(parts)
   .sort((a, b) => b[1] - a[1])
   .map(
     ([name, v]) =>
       `<div class="material"><span>${name}</span><b>${v}%</b><progress aria-label="${name}" max="100" value="${v}"></progress></div>`,
   )
   .join('')}
 <small>${giant ? 'Scientists use this simple model for both ' + model + '. The real mix can vary. Water, ammonia and methane are called “ices” even when they are hot and squeezed deep inside.' : 'The core is the centre of the planet. Rock wraps around it. These estimates leave out tiny amounts of other materials.'} <a href="${source}" target="_blank" rel="noopener">Research source</a></small></figure>`
}
