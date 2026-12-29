/* Reading order of the maps. Written by hand from the tool's own pages, for the four pages of the preview.
   FLOW: for each stage, phases one after the other; a phase holds branches that can be read in any order. n: name of the branch, s: its steps, out: what the branch gives.
   side: branches that no total uses. OUT: what comes out of each step. A stage that is not listed is one single line of steps. */
window.FLOW = {
  chickens: {
    1: { phases: [[{ n: 'Meat chickens', s: ['C2.1'] }, { n: 'Laying hens', s: ['C2.2'] }]] },
    2: { phases: [[{ n: 'Laying hens', s: ['C3.1', 'C3.2'], out: '85% in conventional cages, 12.5% cage-free, 2.3% in furnished cages' }, { n: 'Meat chickens', s: ['C3.3', 'C3.4'], out: 'All conventional. 94% stunned in a waterbath, 6% with gas' }]], side: [{ n: 'Countries without a figure, for the world map', s: ['C3.5'] }] },
    5: { phases: [[{ n: '', s: ['C6.1', 'C6.2'] }]], side: [{ n: 'By country, for the world map', s: ['C6.3'] }, { n: 'Per year lived, for The big picture', s: ['C6.4'] }] }
  },
  rabbits: {
    0: { phases: [[{ n: 'How long each problem lasts', s: ['R1.1'] }, { n: 'How bad each problem is', s: ['R1.2'] }], [{ n: 'Both together', s: ['R1.3', 'R1.4'] }]] },
    5: { phases: [[{ n: '', s: ['R6.1', 'R6.2', 'R6.3'] }]], side: [{ n: 'By country, for the world map', s: ['R6.4'] }] }
  }
};
window.OUT = {
  'C1.1': 'One name for each stunning method', 'C1.2': 'Five complete stunning scenarios', 'C1.4': 'The times of the average chicken', 'C1.5': 'The same times, in days', 'C1.6': 'Each source of pain, counted once', 'C1.7': 'Days in pain at each level', 'C1.8': 'A range around each total',
  'C2.1': '78.5 billion meat chickens', 'C2.2': '7.83 billion hen lives',
  'C3.1': '981 million cage-free, 6.85 billion caged', 'C3.2': '6.67 billion in conventional cages, 182 million in furnished ones', 'C3.3': '94% stunned in a waterbath, 6% with gas', 'C3.4': '78.5 billion on conventional farms, split by stunning method', 'C3.5': 'Farming systems for 125 more countries',
  'C4.1': 'Chance of sentience: 0.87', 'C5.1': 'Welfare range: 0.46', 'C6.1': '5.27 trillion SADs a year', 'C6.2': 'The range: 394 billion to 11.7 trillion', 'C6.3': 'SADs of each country', 'C6.4': '270 SADs per year lived, for the average chicken',
  'R1.1': 'Days in each problem', 'R1.2': 'Pain levels of each problem, with reasons', 'R1.3': 'Days at each pain level, with a range', 'R2.1': '604 million rabbits', 'R3.1': '56% in conventional cages, 34% on backyard farms, 10% in other housing', 'R4.1': 'Chance of sentience: 0.85', 'R5.1': 'Welfare range: 0.46', 'R6.1': '15.6 days, converted to disabling pain', 'R6.2': '36.1 billion SADs a year', 'R6.3': 'The range: 6.18 to 129 billion', 'R6.4': 'SADs of each country',
  'CA2.1': '305 million cattle', 'CA3.1': '79% of beef from mixed farms, 21% from grassland', 'CA4.1': 'Chance of sentience: 0.91', 'CA5.1': 'Welfare range: 0.46',
  'M1.1': 'Sets of weights that can be compared', 'M2.1': 'One chance for each animal', 'M3.1': 'One welfare range for each animal', 'M4.1': '496 SADs for one DALY'
};
