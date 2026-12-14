import facts from './facts.js'
export const planets = Object.keys(facts)
export const starter = planets.flatMap((answer) =>
  facts[answer].map((clue) => ({ answer, clue })),
)

function shuffle(items) {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function generate(custom, mode, planet) {
  const pool = [...starter, ...custom]
  // Include a focus clue and hide its position among the other planets.
  const focus = planet && shuffle(pool.filter((q) => q.answer === planet))[0]
  const picked = focus ? [focus] : []
  const extra = shuffle(custom.filter((q) => q.answer !== planet))[0]
  if (extra) picked.push(extra)
  const used = new Set(picked.map((q) => q.answer))
  for (const q of shuffle(pool)) {
    if (!used.has(q.answer)) picked.push(q)
    used.add(q.answer)
    if (picked.length === 5) break
  }
  return shuffle(picked).map(({ clue, answer }, i) => ({
    clue,
    answer,
    choices:
      mode === 'typed' || (mode === 'mixed' && i % 2)
        ? []
        : shuffle([
            answer,
            ...shuffle(planets.filter((p) => p !== answer)).slice(0, 3),
          ]),
  }))
}

// Each row holds a lesson fact, a question, its answer and three alternatives.
const details = {
  Mercury: [
    [
      'Mercury is the smallest planet. It is just over a third as wide as Earth.',
      'Which is the smallest planet?',
      'Mercury',
      'Mars',
      'Earth',
      'Venus',
    ],
    [
      'Mercury is about 58 million kilometres from the Sun. It races around the Sun at about 47 kilometres every second!',
      'About how many kilometres does Mercury travel in one second?',
      '47',
      '8',
      '120',
      '500',
    ],
    [
      'An orbit is one trip around the Sun. Mercury takes just 88 Earth days to finish one orbit. No planet is faster.',
      'How many Earth days are in a year on Mercury?',
      '88',
      '176',
      '225',
      '365',
    ],
    [
      'Mercury spins slowly as it travels. From one sunrise to the next takes 176 Earth days. That is two Mercury years!',
      'How many Earth days pass between sunrises on Mercury?',
      '176',
      '88',
      '24',
      '365',
    ],
    [
      'Almost no gas surrounds Mercury to hold in heat. It can reach 430°C by day and drop to −180°C at night.',
      'When does Mercury get as cold as −180°C?',
      'Night',
      'Noon',
      'Midday',
      'Afternoon',
    ],
    [
      'Mercury has no moons. The Romans named it after their speedy messenger god.',
      'How many moons does Mercury have?',
      '0',
      '1',
      '2',
      '4',
    ],
  ],
  Venus: [
    [
      'Venus is about 108 million kilometres from the Sun. It can shine more brightly in our sky than any other planet.',
      'Which planet looks brightest from Earth?',
      'Venus',
      'Mars',
      'Saturn',
      'Mercury',
    ],
    [
      'Venus is nearly the same size as Earth. That is why people call them twins.',
      'Which planet is about the same size as Venus?',
      'Earth',
      'Mars',
      'Jupiter',
      'Mercury',
    ],
    [
      'An atmosphere is a layer of gases around a planet. The thick atmosphere of Venus traps heat. Venus is the hottest planet, even though Mercury is closer to the Sun.',
      'Which planet is the hottest?',
      'Venus',
      'Mercury',
      'Mars',
      'Jupiter',
    ],
    [
      'The ground on Venus is about 465°C. That is hot enough to melt a metal called lead.',
      'Which metal can melt on the surface of Venus?',
      'Lead',
      'Iron',
      'Gold',
      'Silver',
    ],
    [
      'Venus turns in the opposite direction to most planets. One full spin takes 243 Earth days, longer than its 225-day trip around the Sun.',
      'How many Earth days does one full spin of Venus take?',
      '243',
      '225',
      '88',
      '365',
    ],
    [
      'The Romans named Venus after their goddess of love and beauty. The ancient Greeks called her Aphrodite.',
      'What did the ancient Greeks call the goddess Venus?',
      'Aphrodite',
      'Athena',
      'Hera',
      'Artemis',
    ],
  ],
  Earth: [
    [
      'Earth is the fifth largest planet. Of the four rocky planets, Earth is the biggest. It measures about 12,756 kilometres across its middle.',
      'Which rocky planet is the biggest?',
      'Earth',
      'Mars',
      'Venus',
      'Mercury',
    ],
    [
      'Earth is about 150 million kilometres from the Sun. One trip around the Sun takes about 365 and a quarter days. Those extra quarters help explain leap years.',
      'How many days are in an Earth year that is not a leap year?',
      '365',
      '88',
      '225',
      '176',
    ],
    [
      'Earth spins once in about 24 hours. Imagine a line through the North and South Poles. This line is called the axis. Its tilt of about 23 degrees gives us seasons.',
      'What is the imaginary line Earth spins around called?',
      'Axis',
      'Orbit',
      'Equator',
      'Horizon',
    ],
    [
      'Imagine 100 tiny particles of dry air. About 78 are nitrogen and 21 are oxygen. We need oxygen to breathe.',
      'Which gas makes up most of the air around Earth?',
      'Nitrogen',
      'Oxygen',
      'Helium',
      'Hydrogen',
    ],
    [
      'Earth is warm enough for oceans of liquid water. It is the only planet where we know life exists. Tiny living things were here billions of years ago.',
      "What liquid fills Earth's oceans?",
      'Water',
      'Oil',
      'Milk',
      'Lava',
    ],
    [
      'The Moon is about 384,400 kilometres away on average. Imagine lining up about 30 Earths to fill that gap!',
      'About how many Earths could fit in the gap between Earth and the Moon?',
      '30',
      '3',
      '300',
      '3000',
    ],
    [
      'Gravity is a pull between objects. About 4.5 billion years ago it helped bits of rock and dust clump together to form Earth.',
      'What force helped pull rocks together to form Earth?',
      'Gravity',
      'Friction',
      'Magnetism',
      'Air resistance',
    ],
  ],
  Mars: [
    [
      'Rusty iron in the dust makes Mars look red. The Romans named it after their god of war.',
      'What colour gives Mars its nickname?',
      'Red',
      'Blue',
      'Green',
      'Yellow',
    ],
    [
      'Mars is about 6,780 kilometres across. That is roughly half the width of Earth.',
      'Which planet is about twice as wide as Mars?',
      'Earth',
      'Mercury',
      'Jupiter',
      'Saturn',
    ],
    [
      'A day on Mars lasts about 24 hours and 37 minutes. That is a little longer than a day on Earth.',
      'Which planet has a slightly longer day than Earth, lasting about 24 hours and 37 minutes?',
      'Mars',
      'Jupiter',
      'Neptune',
      'Saturn',
    ],
    [
      'Mars has two tiny moons, Phobos and Deimos. Their gravity is too weak to pull them into balls, so they look like lumpy potatoes.',
      'What is the name of the other moon of Mars besides Phobos?',
      'Deimos',
      'Titan',
      'Europa',
      'Triton',
    ],
    [
      'Olympus Mons is the biggest volcano in the solar system. It rises more than 20 kilometres above the land around it. That is more than twice the height of Mount Everest above sea level!',
      'What is the name of the biggest volcano in the solar system?',
      'Olympus Mons',
      'Mount Everest',
      'Mount Fuji',
      'Mount Etna',
    ],
    [
      'On a warm day the ground can reach 20°C. In the coldest places it can fall below −150°C. The minus sign means below zero.',
      'About how warm can the ground on Mars get, in degrees Celsius?',
      '20',
      '100',
      '430',
      '465',
    ],
  ],
  Jupiter: [
    [
      'Jupiter is the biggest planet. Imagine it as an empty ball. More than 1,000 Earths could fit inside! It takes its name from the king of the Roman gods.',
      'Which is the largest planet?',
      'Jupiter',
      'Saturn',
      'Earth',
      'Neptune',
    ],
    [
      'Jupiter is nearly 140,000 kilometres across. It is a gas giant made mostly of hydrogen and helium.',
      'Which gas makes up most of Jupiter?',
      'Hydrogen',
      'Oxygen',
      'Nitrogen',
      'Carbon dioxide',
    ],
    [
      'Jupiter spins once in just under 10 hours. It has the shortest day of any planet.',
      'How many hours are in a day on Jupiter, rounded to the nearest hour?',
      '10',
      '16',
      '24',
      '48',
    ],
    [
      'Jupiter is about 778 million kilometres from the Sun. One orbit takes nearly 12 Earth years.',
      'About how many Earth years does Jupiter take to go around the Sun?',
      '12',
      '29',
      '84',
      '165',
    ],
    [
      'The Great Red Spot is a giant storm. Winds on Jupiter can blow at more than 300 miles per hour.',
      "What colour is Jupiter's famous Great Spot?",
      'Red',
      'Blue',
      'Yellow',
      'Green',
    ],
    [
      'Jupiter has more than 100 known moons. One of them, Europa, has a shell of ice.',
      'Which icy moon goes around Jupiter?',
      'Europa',
      'Phobos',
      'Titan',
      'Triton',
    ],
  ],
  Saturn: [
    [
      "Only Jupiter is bigger than Saturn. You could line up about nine Earths across Saturn's middle.",
      'About how many Earths would fit side by side across Saturn?',
      '9',
      '2',
      '4',
      '30',
    ],
    [
      'Saturn is about 1.4 billion kilometres from the Sun. One orbit takes about 29 and a half Earth years.',
      'Which planet takes about 29 and a half Earth years to orbit the Sun?',
      'Saturn',
      'Jupiter',
      'Uranus',
      'Earth',
    ],
    [
      'A day on Saturn is about 10 hours and 42 minutes. That is less than half an Earth day.',
      'About how many hours are in a day on Saturn, rounded to the nearest hour?',
      '11',
      '24',
      '17',
      '16',
    ],
    [
      "Saturn's rings look solid from far away. Up close you would see countless pieces of ice, with some rock and dust.",
      "What are Saturn's rings mostly made of?",
      'Ice',
      'Sand',
      'Iron',
      'Wood',
    ],
    [
      'Saturn and Jupiter are gas giants. They have no solid ground to stand on. Winds on Saturn can race along at 500 metres a second.',
      'Which other planet is a gas giant like Saturn?',
      'Jupiter',
      'Venus',
      'Earth',
      'Mars',
    ],
    [
      'Saturn has hundreds of moons. The largest is Titan. Saturn takes its name from the Roman god of farming.',
      "What is Saturn's biggest moon called?",
      'Titan',
      'Europa',
      'Triton',
      'Deimos',
    ],
  ],
  Uranus: [
    [
      'Uranus rolls around the Sun like a ball on its side. Its name comes from the Greek god of the sky.',
      'Which planet spins on its side?',
      'Uranus',
      'Mars',
      'Saturn',
      'Earth',
    ],
    [
      'Uranus is about 51,000 kilometres across. It is roughly four times as wide as Earth.',
      'About how many Earths fit across Uranus?',
      '4',
      '2',
      '9',
      '30',
    ],
    [
      'Uranus is about 2.9 billion kilometres from the Sun. One trip around the Sun takes 84 Earth years.',
      'How many Earth years does one orbit of Uranus take?',
      '84',
      '12',
      '29',
      '165',
    ],
    [
      'One spin of Uranus takes about 17 hours. Its winds can reach about 560 miles per hour.',
      'About how many hours does Uranus take to spin once?',
      '17',
      '10',
      '24',
      '48',
    ],
    [
      'Uranus has 13 faint rings and over 20 known moons. Two of its moons are called Ariel and Miranda.',
      'How many rings does Uranus have?',
      '13',
      '5',
      '2',
      '8',
    ],
    [
      'Uranus is an ice giant. Deep inside, water and other materials are squeezed into a hot, thick fluid. There is no frozen ground to skate on!',
      'What kind of giant is Uranus?',
      'Ice giant',
      'Gas giant',
      'Red giant',
      'Blue giant',
    ],
  ],
  Neptune: [
    [
      "Neptune is the planet furthest from the Sun. It is about 4.5 billion kilometres away, about 30 times Earth's distance from the Sun.",
      'How many times as far from the Sun as Earth is Neptune, roughly?',
      '30',
      '4',
      '9',
      '100',
    ],
    [
      'Neptune is about 49,500 kilometres across. That is nearly four times the width of Earth.',
      'About how many Earths fit across Neptune?',
      '4',
      '9',
      '12',
      '30',
    ],
    [
      'Neptune spins once in about 16 hours. Its journey around the Sun takes about 165 Earth years.',
      'About how many Earth years are in a year on Neptune?',
      '165',
      '84',
      '29',
      '12',
    ],
    [
      'Neptune has five main rings. Its largest moon is called Triton.',
      "What is the name of Neptune's biggest moon?",
      'Triton',
      'Titan',
      'Europa',
      'Phobos',
    ],
    [
      'Neptune and Uranus are both ice giants. They have hot, thick fluid deep inside and no hard, icy surface to walk on.',
      'Which other planet is an ice giant like Neptune?',
      'Uranus',
      'Saturn',
      'Jupiter',
      'Mercury',
    ],
    [
      'Neptune looks blue. It shares its name with the Roman god of the sea.',
      'In Roman stories, what was Neptune the god of?',
      'The sea',
      'The sky',
      'War',
      'Farming',
    ],
  ],
  Sun: [
    [
      'The Sun is the closest star to Earth. Its light and warmth help plants grow. It is about 150 million kilometres away.',
      'What kind of object is the Sun?',
      'Star',
      'Planet',
      'Moon',
      'Comet',
    ],
    [
      'The Sun formed about 4.6 billion years ago. A billion is a thousand million.',
      'How many millions make one billion?',
      '1000',
      '10',
      '100',
      '10000',
    ],
    [
      'The Sun measures about 1.4 million kilometres across. You could line up about 109 Earths across it!',
      'About how many Earths could fit side by side across the Sun?',
      '109',
      '9',
      '30',
      '4',
    ],
    [
      'The Sun is made mostly of hydrogen and helium. Deep inside, tiny bits of hydrogen join together to make helium and release energy.',
      'What does hydrogen join together to make inside the Sun?',
      'Helium',
      'Oxygen',
      'Iron',
      'Nitrogen',
    ],
    [
      'The centre of the Sun is called the core. It reaches about 15 million degrees Celsius. The part we see is cooler, but still about 5,500°C!',
      'What is the centre of the Sun called?',
      'Core',
      'Crust',
      'Orbit',
      'Ring',
    ],
    [
      'In ancient Greek stories, Helios was the god of the Sun. People told stories of him driving a chariot across the sky.',
      'Who was the Sun god in ancient Greek stories?',
      'Helios',
      'Zeus',
      'Poseidon',
      'Hermes',
    ],
  ],
}
export function lesson(p) {
  if (p === 'Sun') return details.Sun
  const n = String(planets.indexOf(p) + 1)
  return [
    [
      p + ' is planet number ' + n + ' counting outwards from the Sun.',
      'Counting from the Sun, what number planet is ' + p + '?',
      n,
      ...shuffle(
        ['1', '2', '3', '4', '5', '6', '7', '8'].filter((v) => v !== n),
      ).slice(0, 3),
    ],
    ...details[p],
  ]
}
export function planetQuiz(p, mode) {
  return shuffle(lesson(p))
    .slice(0, 5)
    .map(([fact, clue, ...options], i) => ({
      fact,
      clue,
      answer: options[0],
      choices:
        mode === 'typed' || (mode === 'mixed' && i % 2) ? [] : shuffle(options),
    }))
}
export function matches(value, answer) {
  const words = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
  ]
  const normalize = (s) => {
    const v = s
      .trim()
      .toLowerCase()
      .replace(/^the |^an? /, '')
      .replace(/(\d),(?=\d{3}\b)/g, '$1')
      .replace(/[.!?]+$/, '')
    return words.includes(v) ? String(words.indexOf(v)) : v
  }
  return normalize(value) === normalize(answer)
}
