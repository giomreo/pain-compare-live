/* The stages of the Chickens page and of the Moral weights pages: titles and introductions. */
window.PLAN = {
    /* Stages are shown in the Chickens tab (one timeline) and the Moral weights sub-tab (inputs shared by every animal). */
  categories: [
    { id: 'time-in-pain', tab: 'chickens', short: 'Time in pain', label: 'Time in pain', blurb: 'How many days does a chicken spend in pain, and at what level? We start from three files of the Welfare Footprint Institute (WFI): laying hens, meat chickens (broilers) on the farm, and meat chickens at slaughter.' },
    { id: 'chickens', tab: 'chickens', short: 'Chicken numbers', label: 'Chicken numbers', blurb: 'How many laying hens and meat chickens live in a year? We start from the world counts of the FAO.' },
    { id: 'chicken-systems', tab: 'chickens', short: 'Farming systems', label: 'Farming systems', blurb: 'How many of them live in each system? A caged hen and a cage-free hen do not have the same life, so we split the numbers of stage 2 by housing, by type of farm and by stunning method.' },
    { id: 'chicken-picks', tab: 'chickens', short: 'Sentience', label: 'Chance of sentience', blurb: 'How likely is a chicken to feel anything at all? A chance from 0 (certainly not) to 1 (certainly).' },
    { id: 'chicken-welfare', tab: 'chickens', short: 'Welfare range', label: 'Welfare range', blurb: 'If a chicken can feel, how strongly? The span between its best and worst moments, compared with a human\u2019s (human = 1).' },
    { id: 'general', tab: 'chickens', short: 'Putting together', label: 'Putting it together', blurb: 'Days in pain, number of chickens, chance of sentience and welfare range, multiplied into one total.' },
    { id: 'pain-weights', tab: 'shared', short: 'Pain weights', label: 'Pain weights', blurb: 'How much worse is one level of pain than another? The four levels can only be added up once each has a weight. The same weights apply to every animal.' },
    { id: 'sentience', tab: 'shared', short: 'Sentience', label: 'Sentience', blurb: 'How likely is each animal to feel anything at all? A chance from 0 (certainly not) to 1 (certainly).' },
    { id: 'welfare-range', tab: 'shared', short: 'Welfare range', label: 'Welfare range', blurb: 'If it can feel, how strongly? The span between an animal\u2019s best and worst moments, compared with a human\u2019s (human = 1).' },
    { id: 'sads-per-daly', tab: 'shared', short: 'SADs per DALY', label: 'SADs per DALY', blurb: 'How many SADs make one DALY? This rate puts animals and people on one chart. We found no published value, so the default is our own placeholder.' }
  ],
  areas: []
};
