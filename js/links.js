/* What the three directions share: for each section, the answer in one line, and what every step uses.
   A number is the place of a box in its section (js/content.js). 'C1.2' is a step, '@0' the result of the first section, 'M' the pain weights.
   main: the boxes of the result. own: "where we had to choose". cmp: files only used to compare. out: [file, step that made it].
   more: work that feeds only the world map or The big picture. */
window.STAGES = {
  chickens: [
    { a: '278 days annoying, 169 hurtful, 18 disabling', s: 'One hen’s life in a conventional cage. Excruciating: 0.002 days.', main: [13], end: ['C1.7', 'C1.8'],
      uses: { 'C1.1': [1, 2, 3], 'C1.2': ['C1.1'], 'C1.3': ['C1.2'], 'C1.4': ['C1.3'], 'C1.5': ['C1.4'], 'C1.6': ['C1.5'], 'C1.7': ['C1.6'], 'C1.8': ['C1.7'] } },
    { a: '86.4 billion a year', s: '78.5 billion meat chickens and 7.8 billion laying hens.', cmp: [8], main: [5], end: ['C2.1', 'C2.2'],
      uses: { 'C2.1': [1], 'C2.2': [1, 3] }, more: { t: 'For the world map only', from: 9 } },
    { a: '85% of hens in conventional cages', s: 'All meat chickens are counted as conventional, for lack of a world figure.', main: [11, 19], names: ['Laying hens', 'Meat chickens'], end: ['C3.2', 'C3.4'],
      uses: { 'C3.1': [2, 3, 4, 'C2.2'], 'C3.2': [7, 8, 'C3.1', 'C2.2'], 'C3.3': [13, 14, 15], 'C3.4': ['C3.3', 'C2.1'], 'C3.5': [22, 23, '@1:9'] }, more: { t: 'For the world map only', from: 22 } },
    { a: '0.87', s: 'Estimated for chickens. 0 is certainly not, 1 is certainly.', main: [3], end: ['C4.1'], uses: { 'C4.1': [1] }, cmp: [2] },
    { a: '0.46', s: 'Estimated for chickens. A human is 1.', main: [3], end: ['C5.1'], uses: { 'C5.1': [1] }, cmp: [2] },
    { a: '5.27 trillion SADs a year', s: 'Nine simulated totals out of ten: 394 billion to 11.7 trillion.', main: [5], also: [6], end: ['C6.1', 'C6.2'],
      uses: { 'C6.1': ['@0', '@2', '@3', '@4', 'M'], 'C6.2': ['C6.1', 'C1.8', 3], 'C6.3': ['C6.1', 'C3.5', '@1:8', '@1:9'], 'C6.4': ['C6.1', 'C2.2', 12] }, more: { t: 'For the world map and The big picture only', from: 8 } }
  ],
  rabbits: [
    { a: '23 days annoying, 15 hurtful, 9 disabling', s: 'One rabbit’s life in a conventional cage, European Union.', early: true, intro: [2], main: [11], end: ['R1.4'], own: 13,
      uses: { 'R1.1': [3, 4], 'R1.2': [6], 'R1.3': ['R1.1', 8], 'R1.4': ['R1.3', 4] }, out: [[8, 'R1.2']] },
    { a: '604 million a year', s: 'Slaughtered in 2024. Hares are in the number.', main: [3], end: ['R2.1'], uses: { 'R2.1': [1] } },
    { a: '56% in conventional cages', s: 'European Union only, 2016. Unknown for the world.', main: [3], end: ['R3.1'], uses: { 'R3.1': [1] } },
    { a: '0.85', s: 'Borrowed from rodents. 0 is certainly not, 1 is certainly.', main: [3], end: ['R4.1'], uses: { 'R4.1': [1] } },
    { a: '0.46', s: 'Borrowed from pigs. A human is 1.', main: [4], end: ['R5.1'], uses: { 'R5.1': [1] }, cmp: [2] },
    { a: '36.1 billion SADs a year', s: 'Nine simulated totals out of ten: 6.18 to 129 billion.', early: true, intro: [2], main: [6], end: ['R6.2', 'R6.3'], own: 8,
      uses: { 'R6.1': ['@0', '@2'], 'R6.2': ['R6.1', '@1', '@3', '@4', 9, 'M'], 'R6.3': ['R6.2', 'R1.3'], 'R6.4': ['R6.2', 9, 10] }, more: { t: 'For the world map only', from: 11 } }
  ],
  cattle: [
    { none: 1 },
    { a: '305 million a year', s: 'Slaughtered in 2024. Calves, meat cattle and dairy cows together.', main: [3], end: ['CA2.1'], uses: { 'CA2.1': [1] } },
    { a: '79% of beef from mixed farms', s: 'World, 2005. Animals and crops on the same farm.', main: [3], end: ['CA3.1'], uses: { 'CA3.1': [1] } },
    { a: '0.91', s: 'Estimated for cattle. 0 is certainly not, 1 is certainly.', main: [3], end: ['CA4.1'], uses: { 'CA4.1': [1] } },
    { a: '0.46', s: 'Borrowed from pigs. A human is 1.', main: [4], end: ['CA5.1'], uses: { 'CA5.1': [1] }, cmp: [2] },
    { none: 1 }
  ],
  'all-species': [
    { a: '1, 3.14, 9.89 and 31.1', s: 'Annoying, hurtful, disabling, excruciating. Our default, in days of annoying pain.', main: [4], end: ['M1.1'], uses: { 'M1.1': [1, 2] } },
    { a: 'One chance for each animal', s: 'For example 0.87 for chickens and 0.40 for shrimp.', main: [3, 4], end: ['M2.1'], uses: { 'M2.1': [1] } },
    { a: 'One value for each animal', s: 'For example 0.46 for chickens and 0.20 for shrimp.', main: [5, 6], end: ['M3.1'], uses: { 'M3.1': [1, 2] }, out: [[4, 'M3.1']] },
    { a: '294 SADs for one DALY', s: 'Our own placeholder. We found no published rate.', main: [3], end: ['M4.1'], uses: { 'M4.1': [] }, out: [[1, 'M4.1']] }
  ]
};
