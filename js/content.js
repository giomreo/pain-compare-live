/* =====================================================================
   THE TEXT AND THE FILE LIST  (no calculations here, only words)
   Part 1: How it works (seven pages: SADs first, then each ingredient in the order of the calculation, then people).
   Part 2: the list of data files for the Data tab.
   To change a text or add a file, edit this file. The page code is in app.js.
   ===================================================================== */

/* ---------- 1. How it works ----------
   Order on the page = order here. Each has: id (used in the address, e.g. #explainers-moral-weight), label (sub-tab), title, html.
   Every title is the name of the concept (SADs, Time in pain, Moral weight, DALYs) and the lead defines it. Links open in a new tab. Sources checked on 18 Dec 2026.
   SADs is the first page a visitor opens: it must not name a pain level, because the levels are defined on the next page.
   A new animal needs one line in the "Where the tool takes its values" box of Time in pain. */
const L = (id, text) => '<a href="#' + id + '" class="xl">' + text + '</a>';   // link to another page of this tool
const A = (url, text) => '<a href="' + url + '" target="_blank" rel="noopener">' + text + '</a>';

window.EXPLAINERS = [
  {
    id: 'sads', label: 'SADs',
    title: 'Suffering-Adjusted Days (SADs)',
    html: `
      <p class="lead">A Suffering-Adjusted Day (SAD) is one day in pain, adjusted for two things: how bad the pain is, and how much the animal&rsquo;s pain may count next to a human&rsquo;s. SADs are the unit this tool uses for the suffering of animals.</p>

      <h3>How SADs are worked out</h3>
      <p>Time in pain, times the pain weight, times the moral weight. Each has its own page.</p>
      <ol>
        <li>Count the days an animal spends in pain, at each of four levels.</li>
        <li>Count a day of severe pain for more than a day of mild pain.</li>
        <li>Adjust for how likely the animal is to feel, and how strongly.</li>
        <li>Multiply by the number of animals: this gives SADs a year.</li>
        <li>Turn SADs into DALYs, to set them next to people.</li>
      </ol>
      <p>To see it with real figures, go to ${L('results-life-chickens','the average chicken')}.</p>
      <p>Do this for every source of pain and every animal, add it all up, and you have the totals in ${L('results-big','The big picture')}. To set them next to human disease and injury, one more step turns SADs into ${L('explainers-daly','DALYs')}, with an ${L('explainers-compared','exchange rate')}.</p>

      <h3>What SADs leave out</h3>
      <p>SADs count pain only. The death of an animal adds nothing by itself, and good moments are not subtracted. The ${L('explainers-objections','Objections')} page says why this matters.</p>

      <h3>Who created SADs, and who uses them</h3>
      <p>${A('https://research.ambitiousimpact.com/ambitious-impact-eval/suffering-adjusted-days-methodology', 'Ambitious Impact (AIM)')} created SADs to compare ways of helping different animals. A plain count of animals helped treats a hen, a fish and a shrimp alike, and says nothing about how much each one suffers. AIM uses SADs to work out cost-effectiveness: how many SADs a programme averts per dollar. It is open about the limits: it writes that SADs &ldquo;introduce a large amount of uncertainty and subjective judgement calls&rdquo; and advises against using them unless necessary.</p>
      <p>${A('https://animalcharityevaluators.org/?p=44718', 'Animal Charity Evaluators (ACE)')} uses an adapted version of AIM&rsquo;s system, also to estimate SADs averted per dollar. It warns that its values cannot be compared directly with those of other organisations. We found no other organisation that has adopted SADs, though we may have missed some.</p>

      <h3>Sources</h3>
      <ul class="src">
        <li>${A('https://research.ambitiousimpact.com/ambitious-impact-eval/suffering-adjusted-days-methodology', 'Suffering-Adjusted Days methodology')}, AIM, v.2, 2026.</li>
        <li>${A('https://forum.effectivealtruism.org/posts/oqo7oPEqBoufHHzeN/growth-research-a-methods-site-and-sads-2-0-aim-research', 'Growth Research, a Methods Site, and SADs 2.0')}, AIM, EA Forum, June 2026.</li>
        <li>${A('https://drive.google.com/drive/folders/15u-_YaLh6h7AD2tSO7opNxaro88ChO1Q', 'AIM SADs input sheets')} (sentience, welfare range, pain scaling, results per animal).</li>
        <li>${A('https://animalcharityevaluators.org/?p=44718', 'Evaluation Criteria')}, Animal Charity Evaluators, 2025: the cost-effectiveness section.</li>
        <li>${A('https://forum.effectivealtruism.org/posts/waL3iwczrjNt8PreZ/announcing-ace-s-2025-charity-recommendations', 'Announcing ACE&rsquo;s 2025 charity recommendations')}, EA Forum: ACE&rsquo;s comment on how it reports SADs.</li>
        <li>${A('https://forum.effectivealtruism.org/posts/yoDTsrR95YRnBW6fk/cost-effectiveness-of-the-fish-welfare-interventions', 'Cost-effectiveness of the fish welfare interventions recommended by Ambitious Impact')}, Vasco Grilo, EA Forum (outside analysis).</li>
      </ul>`
  },

  {
    id: 'time-in-pain', label: 'Time in pain',
    title: 'Time in pain',
    html: `
      <p class="lead">Time in pain is the number of hours or days an animal spends in pain during its life, at each of four intensities. It is the starting point of SADs. The method used to estimate it is called <b>Cumulative Pain</b>, and was developed by the ${A('https://welfarefootprint.org/', 'Welfare Footprint Institute')} (WFI).</p>

      <h3>Four pain intensities</h3>
      <p>An animal cannot rate its pain from 0 to 10. So the method looks at <b>what the pain does to its behaviour</b>, and sorts it into four levels (our paraphrase of ${A('https://welfarefootprint.org/pain-intensities/', 'WFI&rsquo;s definitions')}):</p>
      <div class="table-wrap"><table class="pitable">
        <thead><tr><th>Level</th><th>What it is like</th><th>How long it can be endured</th></tr></thead>
        <tbody>
          <tr><td><b class="pi pi-1">Annoying</b></td><td>A discomfort the animal notices but can mostly ignore. It still eats, plays and mixes with others.</td><td>Continuously</td></tr>
          <tr><td><b class="pi pi-2">Hurtful</b></td><td>It clouds attention and lowers motivation. Basic tasks such as eating still happen.</td><td>Continuously</td></tr>
          <tr><td><b class="pi pi-3">Disabling</b></td><td>It takes over. Most behaviour stops, most forms of enjoyment are out of reach, and the distress is constant.</td><td>Barely, with major impairment</td></tr>
          <tr><td><b class="pi pi-4">Excruciating</b></td><td>Pain that is not normally tolerated. It can drive desperate behaviour, even at a risk to the body.</td><td>Not normally, even for a few seconds</td></tr>
        </tbody>
      </table></div>
      <p>&ldquo;Disabling&rdquo; means disabled <i>by the pain</i>, not a physical disability. The same four levels are used for every animal, and this is what lets a hen and a shrimp appear in one table.</p>

      <h3>How time in pain is estimated: Cumulative Pain</h3>
      <ol>
        <li><b>List what can hurt.</b> For hens, keel bone fractures; for fast-growing chickens, leg disorders; for shrimp, poor water. At slaughter, the stunning itself.</li>
        <li><b>Split each one into phases.</b> A fracture has the break, the inflammation and the healing, and they do not hurt the same.</li>
        <li><b>Weigh the evidence.</b> Behaviour, nerve responses and reactions to painkillers all point to some levels more than others. The answer is a spread, for example (made-up numbers) 60% hurtful, 30% disabling and 10% annoying.</li>
        <li><b>Estimate how long each phase lasts</b>, as a range.</li>
        <li><b>Count how many animals are affected.</b> If one hen in ten has the problem, the average hen carries a tenth of its hours.</li>
      </ol>
      <p>Added up over all sources of pain, this gives the hours an average animal spends at each level. Feelings cannot be measured directly, and WFI says so clearly: the numbers are careful inference, not readings from an instrument. In 2025, three other scientists redid four of WFI's estimates for chickens (${A('https://rethinkpriorities.org/research-area/cumulative-pain-framework/', 'Rethink Priorities')}). WFI's were on the cautious side, but the experts often differed.</p>

      <h3>Time in pain: some examples</h3>
      <p>Pains felt at the same time are each counted, so an animal can have more hours of pain than hours of life: a caged hen has about twice as many hours of pain as waking hours. <a href="#agree-cap">You can stop at the time lived instead</a>.</p>
      <ul>
        <li><b>Cage-free instead of a conventional cage</b> spares a hen about 275 hours of disabling pain, a cut of about 63% (${A('https://forum.effectivealtruism.org/posts/c5HbABYR2bbCnP4Rg/welfare-footprint-project-a-blueprint-for-quantifying-animal', 'summary of WFI&rsquo;s hen study')}). Excruciating pain stays around three minutes per hen in every system (${A('https://ourworldindata.org/do-better-cages-or-cage-free-environments-really-improve-the-lives-of-hens', 'Our World in Data')}).</li>
        <li><b>Slower-growing meat chickens</b> are spared at least 15 to 100 hours of intense pain per bird (${A('https://www.eurekalert.org/news-releases/1093806', 'WFI and partners, <i>Nature Food</i>, 2025')}).</li>
        <li><b>Some pain is short and extreme:</b> about 30 seconds for a chicken in electrical stunning, about 9 minutes for a trout that suffocates (${A('https://forum.effectivealtruism.org/posts/TQgjsxBdWTxksZJh9/quantifying-animal-suffering-and-the-impact-of-interventions', 'WFI workshop, 2024')}).</li>
      </ul>
      <p>A reform can therefore remove hundreds of hours of milder pain and leave the worst minutes untouched, or the reverse. A single number hides this, so it helps to look at the four levels as well.</p>

      <h3>What time in pain leaves out</h3>
      <ul>
        <li><b>Good moments.</b> WFI tracks positive experiences on a separate scale and does not subtract them from pain. This tool counts pain only.</li>
        <li><b>Stages nobody has studied this way yet.</b> For chickens, that includes hatcheries, the killing of male chicks, breeding males and the transport of meat chickens. Of the pain of breeding hens, only hunger and peritonitis are counted.</li>
        <li><b>Most animals.</b> Published estimates exist for a handful of species. The Data tab shows which animals rest on published studies, which on AIM's own estimates, and which have nothing yet.</li>
      </ul>

      <div class="box"><b>Where the tool takes its values</b>
        <ul>
          <li><b>${L('data-chickens','Chickens')}:</b> WFI's three public ${A('https://welfarefootprint.org/datasets', 'datasets')}, on laying hens, meat chickens on the farm, and stunning.</li>
          <li><b>${L('data-shrimp','Shrimp')}:</b> Rethink Priorities' study ${A('https://github.com/rethinkpriorities/quantifying_shrimp_pain', '&ldquo;Quantifying shrimp pain&rdquo;')}, which uses the same four levels.</li>
          <li>The files count in hours or seconds. The tool turns everything into days, without rounding.</li>
        </ul>
      </div>

      <h3>Sources</h3>
      <ul class="src">
        <li>${A('https://welfarefootprint.org/pain-intensities/', 'Pain intensity categories')}, Welfare Footprint Institute.</li>
        <li>${A('https://welfarefootprint.org/frequently-asked-questions/', 'Frequently asked questions')} (method, types of evidence, positive states), Welfare Footprint Institute.</li>
        <li>${A('https://welfarefootprint.org/datasets', 'Datasets: time in pain in laying hens and broilers')}, Welfare Footprint Institute.</li>
        <li>${A('https://forum.effectivealtruism.org/posts/TQgjsxBdWTxksZJh9/quantifying-animal-suffering-and-the-impact-of-interventions', 'Quantifying animal suffering and the impact of interventions')}, Alonso and Schuck-Paim, EA Forum, October 2024.</li>
        <li>${A('https://rethinkpriorities.org/research-area/cumulative-pain-framework/', 'Interrater reliability of the Cumulative Pain Framework')}, William McAuliffe, Rethink Priorities, November 2025: three other scientists redo four of WFI&rsquo;s estimates for chickens.</li>
        <li>${A('https://github.com/rethinkpriorities/quantifying_shrimp_pain', 'Quantifying shrimp pain')}, Rethink Priorities: the study, its code and its data.</li>
        <li>${A('https://ourworldindata.org/do-better-cages-or-cage-free-environments-really-improve-the-lives-of-hens', 'Do better cages or cage-free environments really improve the lives of hens?')}, Hannah Ritchie, Our World in Data, 2023.</li>
        <li>${A('https://forum.effectivealtruism.org/posts/C2qiY9hwH3Xuirce3/short-agony-or-long-ache-comparing-sources-of-suffering-that', 'Short agony or long ache? Comparing sources of suffering')}, Schuck, Hamilton and Alonso, EA Forum, 2024.</li>
      </ul>`
  },

  {
    id: 'pain-weights', label: 'Pain weights',
    title: 'Pain weights',
    html: `
      <p class="lead">A pain weight says how much one day at a given level of pain counts, compared with one day at the mildest level. The weights turn days at four levels into a single number.</p>

      <h3>What a weight does</h3>
      <p>The four levels, from the mildest to the worst, are annoying, hurtful, disabling and excruciating (${L('explainers-time-in-pain','Time in pain')} defines them). By default, a day of hurtful pain has a weight of 3.14, so 10 of those days count as much as 31.4 days of annoying pain. This is the pain in the ${L('explainers-sads','example of the hen')}.</p>

      <h3>The sources are far apart</h3>
      <p>How many days of annoying pain is one day of excruciating pain worth? The sources are far apart. We found them in AIM's ${A('https://docs.google.com/spreadsheets/d/1S-SMXcgvqWEFpv63pSeqDbmCfHdN3x5sdduPoS6wn80/edit', 'Pain Scaling sheet')}, and the choice between them is ours:</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Where the weights come from</th><th>Annoying</th><th>Hurtful</th><th>Disabling</th><th>Excruciating</th></tr></thead>
        <tbody>
          <tr><td>Average of 7 studies asking people to trade time against pain (our default)</td><td class="n">1</td><td class="n">3.1</td><td class="n">9.9</td><td class="n">31*</td></tr>
          <tr><td>Health survey values (EQ-5D, Netherlands)</td><td class="n">1</td><td class="n">3.9</td><td class="n">17.7</td><td class="n">76*</td></tr>
          <tr><td>Survey of animal advocates</td><td class="n">1</td><td class="n">60</td><td class="n">4,399</td><td class="n">2.9 million</td></tr>
        </tbody>
      </table></div>
      <p class="note">*Extrapolated. For each of the seven studies, AIM draws one curve through the answers and reads the four levels on it, so 31 is a point on a curve rather than an answer that people gave. The health survey has no state as bad as excruciating pain either.</p>
      <p>From 31 to 2.9 million, the same agony can look modest or overwhelming. This is why the Welfare Footprint Institute argues, in ${A('https://forum.effectivealtruism.org/posts/C2qiY9hwH3Xuirce3/short-agony-or-long-ache-comparing-sources-of-suffering-that', '&ldquo;Short agony or long ache?&rdquo;')}, for keeping the levels apart and asking which weights would change a decision.</p>

      <h3>One weighted total, or four levels?</h3>
      <p>SADs can be read in two ways, and the choice matters.</p>
      <div class="two">
        <div class="box"><b>Each pain level on its own</b>
          <p>Four numbers, never added together: annoying, hurtful, disabling and excruciating. This has been AIM's main result since April 2026, and the Welfare Footprint Institute takes the same position. It avoids saying how much worse one level is than another.</p></div>
        <div class="box"><b>One weighted total</b>
          <p>Each level gets a weight and the four are added up. This is easier to compare, but the result leans heavily on the weights. AIM keeps it &ldquo;for information only&rdquo;.</p></div>
      </div>
      <p><b>Our weights are our own choice, not AIM&rsquo;s.</b> AIM&rsquo;s ${A('https://research.ambitiousimpact.com/ambitious-impact-eval/suffering-adjusted-days-methodology', 'methodology')} asks its researchers to report SADs without pain weights as their main result, because the weights are so uncertain. We show the weighted total by default, because a comparison with human disease and injury needs a single number. The four levels on their own are shown in the ${L('dashboard','Dashboard')}.</p>

      <div class="box"><b>Where the tool takes its values</b>
        <p>Every set of weights is listed with its source in the ${L('data-all-species','Moral weights')} page of the Data tab. To choose another set, or type your own, go to ${L('agree-weights','Agree to disagree')}.</p>
      </div>

      <h3>Sources</h3>
      <ul class="src">
        <li>${A('https://docs.google.com/spreadsheets/d/1S-SMXcgvqWEFpv63pSeqDbmCfHdN3x5sdduPoS6wn80/edit', 'Pain Scaling sheet (v.2)')}, AIM.</li>
        <li>${A('https://research.ambitiousimpact.com/ambitious-impact-eval/suffering-adjusted-days-methodology', 'Suffering-Adjusted Days methodology')}, AIM (its decision of April 2026 on pain weights).</li>
        <li>${A('https://forum.effectivealtruism.org/posts/oqo7oPEqBoufHHzeN/growth-research-a-methods-site-and-sads-2-0-aim-research', 'Growth Research, a Methods Site, and SADs 2.0')}, AIM, EA Forum, June 2026.</li>
        <li>${A('https://forum.effectivealtruism.org/posts/C2qiY9hwH3Xuirce3/short-agony-or-long-ache-comparing-sources-of-suffering-that', 'Short agony or long ache? Comparing sources of suffering')}, Schuck, Hamilton and Alonso, EA Forum, February 2024.</li>
        <li>${A('https://welfarefootprint.org/pain-intensities/', 'Pain intensity categories')}, Welfare Footprint Institute.</li>
      </ul>`
  },

  {
    id: 'moral-weight', label: 'Moral weight',
    title: 'Moral weight: sentience and welfare range',
    html: `
      <p class="lead">The moral weight of an animal says how much its pain counts next to the same pain in a human. Here it has two parts: the <b>chance of sentience</b> (how likely it is that the animal feels anything) and the <b>welfare range</b> (how strongly it can feel, if it does). SADs multiply time in pain by both.</p>

      <h3>1. Chance of sentience</h3>
      <p>Sentience is the capacity to have experiences that feel good or bad. Nobody can observe it from the outside, so researchers give a <b>probability</b>, from 0 (certainly not sentient) to 1 (certainly sentient). They look at how animals react to injury, whether they learn from harm, and how their nervous systems are built. For pigs the answer is close to 1. For shrimp and insects it is lower and much more debated.</p>
      <div class="mwchart" data-chart="sentience"></div>
      <p class="note">Values from AIM&rsquo;s Sentience sheet (v.2), rounded to two decimals. &ldquo;&ndash;&rdquo; means that the source gives no estimate.</p>
      <p>The chart sets three sources side by side, and a fourth value that combines them:</p>
      <ul>
        <li><b>Rethink Priorities, book (2024):</b> the most recent and complete, and the only one with a range (${A('https://doi.org/10.1093/9780197745793.003.0008', 'chapter 8')}, table 8.1, p. 224). It is <b>our default</b>.</li>
        <li><b>Rethink Priorities staff (2019):</b> two columns of AIM&rsquo;s sheet have this label. One holds the personal estimates of a researcher in 2019. The other, we found, matches the estimates that Rethink Priorities worked out with a model in 2023, so its label is probably a slip. The numbers are not affected.</li>
        <li><b>Coefficient Giving (2017), then called Open Philanthropy:</b> two numbers per animal, one for consciousness as its report defines it, one for the kind that would give the animal moral standing.</li>
        <li><b>AIM&rsquo;s combined value:</b> the geometric mean of every estimate available, an average less swayed by one extreme value.</li>
      </ul>
      <p>When an animal has no estimate, AIM borrows the combined value of a similar group. These <b>stand-ins</b> are hatched in the chart: sheep take the value of large mammals, salmon that of all the fish in the sheet, black soldier fly larvae that of silkworms. Rabbits are not in AIM&rsquo;s sheet: we give them its value for rodents, their closest relatives there.</p>
      <p><b>Cattle, crabs, silkworms and black soldier fly larvae are exceptions.</b> We use Rethink Priorities&rsquo; 2023 estimates for them, because they come from one published method, with a range. The larvae take the value of silkworms. For crabs, this makes a large difference: AIM&rsquo;s combined value for them (0.16) rests on older estimates. A ${A('https://www.lse.ac.uk/News/News-Assets/PDFs/2021/Sentience-in-Cephalopod-Molluscs-and-Decapod-Crustaceans-Final-Report-November-2021.pdf', 'large review of 2021')} (Birch et al.) has since found strong evidence that crabs can feel, which fits the 2023 estimate (0.43) better.</p>

      <h3>2. Welfare range</h3>
      <p>The welfare range is the distance between the best and the worst an individual can feel at one moment, <b>compared with a human</b> (human = 1). It assumes that the animal is sentient. A welfare range of 0.5 for chickens would mean that their worst pain might be about half as intense as our worst pain.</p>
      <div class="mwchart" data-chart="welfare"></div>
      <p class="note">Hatched bars are stand-ins. Cattle, sheep and rabbits take the values of pigs, the only mammals studied; rainbow trout those of salmon; black soldier fly larvae those of silkworms. The page of each animal in the ${L('data','Data tab')} says how solid its value is.</p>
      <p>The estimates come from the ${A('https://rethinkpriorities.org/publications/an-introduction-to-the-moral-weight-project', 'Moral Weight Project')} of Rethink Priorities, published as the book ${A('https://academic.oup.com/book/58809', '<i>Weighing Animal Welfare</i>')} (free to read online). The team, led by the philosopher Bob Fischer, checked more than 90 traits in 11 farmed species, such as signs of anxiety or learning, and combined them in several models. The book itself calls the results ${A('https://doi.org/10.1093/9780197745793.003.0008', 'tentative')} (chapter 8). It gives them already multiplied by the chance of sentience (table 8.6, p. 233), and AIM divides the mean by that chance to get the welfare range alone. We do the same for the mean, and only for the mean: dividing one low end by another does not give a true low end. For salmon, crabs and silkworms, which are not in the values we have from the book, we take the team&rsquo;s ${A('https://forum.effectivealtruism.org/posts/Qk3hd6PrFManj8K6o/rethink-priorities-welfare-range-estimates', 'online estimates of 2023')}.</p>
      <p>The six animals of the book have a dot and no bar, because the book gives no range for the welfare range alone. For salmon, crabs and silkworms, the bar goes above 1, because some models allow an animal to feel more strongly than a human.</p>
      <p>The book does give a range for the welfare range and the chance of sentience <b>multiplied together</b>:</p>
      <div class="mwchart" data-chart="both"></div>
      <p>The bars are long, and that is the main message. For chickens the range runs from 0.03 to 0.89, and for carp and shrimp it starts close to 0. The mean and the median also differ, because the models disagree with each other. Our main results use the mean, and our simulations draw from these bars.</p>

      <h3>3. From moral weight to SADs</h3>
      <p class="formula"><mark class="hl">welfare range</mark> &times; <mark class="hl">chance of sentience</mark> &times; days in pain (weighted by level) = SADs</p>
      <p>For chickens our defaults are 0.46 and 0.87, which multiply to about <b>0.40</b>. So a day of a given pain in a chicken counts as much as 0.40 of a day of the same pain in a person. For shrimp, 0.20 and 0.40 give about <b>0.08</b>.</p>
      <p>Multiplying is legitimate here because the welfare range takes sentience as given. AIM does the same, and says why in its ${A('https://docs.google.com/document/d/1pCA7TQ8hRvA59DADueU-_yy4Yf9HWzYxWb1ALtb7e-0/edit', 'methods annex')}.</p>

      <h3>4. What these moral weights assume</h3>
      <ul>
        <li><b>Only feelings count.</b> Welfare here means pleasure and pain, not freedom, preferences or a natural life.</li>
        <li><b>Equal feelings count equally</b>, whoever has them.</li>
        <li><b>Good and bad mirror each other.</b> The best and the worst states are taken to be about as far from neutral.</li>
        <li><b>Traits stand in for feelings.</b> Many have never been studied in fish or invertebrates, which may pull their scores down.</li>
        <li><b>The mix of models matters.</b> The book blends three (p. 229): one that treats every species equally (10%), one based on the nervous system, such as the number of neurons (30%), and one that adds up signs of feeling (60%). The first gives small animals values close to a human&rsquo;s, the second values close to zero. The authors ask readers to take the numbers &ldquo;with a grain of salt&rdquo; (p. 239).</li>
      </ul>

      <div class="box"><b>Where the tool takes its values</b>
        <p>Every value above is listed with its source in the ${L('data-all-species','Moral weights')} page of the Data tab. To use another value, or one of your own, go to ${L('agree','Agree to disagree')}.</p>
      </div>

      <h3>Sources</h3>
      <ul class="src">
        <li>${A('https://academic.oup.com/book/58809', 'Weighing Animal Welfare: Comparing Well-Being Across Species')}, Bob Fischer (ed.), Oxford University Press, 2024. Used here: ${A('https://doi.org/10.1093/9780197745793.003.0008', 'chapter 8, &ldquo;Some Tentative Welfare Range Estimates&rdquo;')}, Duffy et al., tables 8.1 (p. 224) and 8.6 (p. 233).</li>
        <li>${A('https://rethinkpriorities.org/publications/an-introduction-to-the-moral-weight-project', 'An Introduction to the Moral Weight Project')}, Bob Fischer, Rethink Priorities, 2022.</li>
        <li>${A('https://coefficientgiving.org/research/2017-report-on-consciousness-and-moral-patienthood/', '2017 Report on Consciousness and Moral Patienthood')}, Luke Muehlhauser, Open Philanthropy (now Coefficient Giving).</li>
        <li>${A('https://docs.google.com/document/d/1pCA7TQ8hRvA59DADueU-_yy4Yf9HWzYxWb1ALtb7e-0/edit', 'SADs methods annex (READ_ME)')}, ${A('https://docs.google.com/spreadsheets/d/1poQ2wpGvH_rbov90R0hGAefvQDsidipHPxyhQ0wYfBs/edit', 'Sentience sheet (v.2)')} and ${A('https://docs.google.com/spreadsheets/d/1-PLsDW1SNXPhNqPel8inQ1Bgp7qFr3m1Ag6MNZ3AR4I/edit', 'Welfare Range sheet (v.2)')}, AIM.</li>
        <li>${A('https://forum.effectivealtruism.org/posts/bNDPXRELHZjJoHhMs/valuing-impacts-across-species-a-research-agenda', 'Valuing impacts across species: a research agenda')}, Rethink Priorities, 2024 (open questions).</li>
      </ul>`
  },

  {
    id: 'daly', label: 'DALYs',
    title: 'Disability-Adjusted Life Years (DALYs)',
    html: `
      <p class="lead">A Disability-Adjusted Life Year (DALY) is one year of healthy life lost, whether to an early death or to living with an illness or injury. It is the standard unit for the burden of disease in public health, and the one this tool uses for people.</p>

      <h3>The two parts of a DALY: YLLs and YLDs</h3>
      <p class="formula">DALYs = years of life lost (YLLs) + years lived with disability (YLDs)</p>
      <ul>
        <li><b>Years of life lost (YLLs), from early death.</b> Someone who dies at 40 but could have expected to reach 85 loses 45 years.</li>
        <li><b>Years lived with disability (YLDs), from illness or injury.</b> Each year counts for part of a year, according to a disability weight from 0 (full health) to 1 (as bad as death). Ten years with a condition weighted 0.1 make one DALY. The ${A('https://ghdx.healthdata.org/node/500577', 'GBD 2021 weights')} cover 440 health states.</li>
      </ul>
      <p>A healthy year counts the same at any age, today or later: current methods use no age weighting and no discounting (${A('https://cdn.who.int/media/docs/default-source/gho-documents/global-health-estimates/ghe2021_daly_methods.pdf', 'WHO')}).</p>

      <h3>Where the DALYs come from</h3>
      <p>The ${A('https://www.healthdata.org/research-analysis/gbd-data', 'Global Burden of Disease study')} (GBD), led by the Institute for Health Metrics and Evaluation, estimates DALYs for hundreds of causes, in every country, every year since 1990. In 2023 the world lost about 2.8 billion of them. The ten largest causes are shown ${L('results-big','next to farmed animals')}.</p>

      <h3>Why a DALY is not a SAD</h3>
      <ul>
        <li><b>DALYs include death.</b> SADs do not: they count the pain an animal goes through, and its death adds nothing by itself.</li>
        <li><b>DALYs stop at 1.</b> Nothing can be rated worse than death. Yet some states may be: in a Dutch health survey (EQ-5D), a year with severe problems in all five areas of life (walking, washing, daily activities, pain, anxiety) costs about 1.24 healthy years.</li>
        <li><b>DALYs cover all ill health</b>, painful or not. SADs cover pain only.</li>
      </ul>
      <p>So setting the two side by side always takes an extra assumption. ${L('explainers-compared','The SAD-DALY exchange rate')} explains ours.</p>
      <p class="note">You may also meet the QALY, or quality-adjusted life year. It counts healthy years gained rather than lost, and health agencies such as ${A('https://www.nice.org.uk/glossary?letter=q', 'NICE')} use it to judge treatments. The totals in this tool use DALYs only.</p>

      <div class="box"><b>Where the tool takes its values</b>
        <p>The ${L('data-humans','Human disease and injury page')} of the Data tab holds the GBD figures for the world in 2023: the total and the ten largest causes, each with its 95% range.</p>
      </div>

      <h3>Sources</h3>
      <ul class="src">
        <li>${A('https://www.healthdata.org/research-analysis/gbd-data', 'GBD data and tools')}, Institute for Health Metrics and Evaluation (IHME).</li>
        <li>${A('https://ghdx.healthdata.org/node/500577', 'GBD 2021 disability weights')}, Global Health Data Exchange.</li>
        <li>${A('https://cdn.who.int/media/docs/default-source/gho-documents/global-health-estimates/ghe2021_daly_methods.pdf', 'WHO methods and data sources for global burden of disease estimates, 2000&ndash;2021')}.</li>
        <li>${A('https://www.nice.org.uk/glossary?letter=q', 'NICE glossary: quality-adjusted life year')}.</li>
      </ul>`
  },

  {
    id: 'compared', label: 'SAD-DALY exchange rate',
    title: 'The SAD-DALY exchange rate',
    html: `
      <p class="lead">SADs measure the suffering of animals, DALYs the burden of disease in people. To put both on one chart we need a conversion rate: how many SADs make one DALY? No official rate exists that we know of, and the result depends on it directly.</p>

      <h3>Our default rate: 496 SADs per DALY</h3>
      <p>The reasoning is short:</p>
      <ol>
        <li>One DALY is one healthy year lost, or <b>365 healthy days</b>.</li>
        <li>The seven studies behind our ${L('explainers-pain-weights','pain weights')} asked people how much healthy life they would give up to avoid pain. One day of disabling pain costs between 0.31 and 1.29 healthy days, and <b>0.74</b> on average.</li>
        <li>So 365 &divide; 0.736, or about <b>496 days of disabling pain</b>, make one DALY.</li>
      </ol>
      <p>For this step, SADs are counted in days of disabling pain. Take 12.6 SADs as an example. A day of disabling pain weighs 9.9, so they make 1.27 days of it, and dividing by 496 gives DALYs:</p>
      <p class="formula">12.6 &divide; 9.9 = 1.27 &nbsp; then &nbsp; 1.27 &divide; 496 &asymp; 0.0026 DALY</p>
      <p>That is a little less than one day of healthy human life. It looks tiny, but the world farms tens of billions of chickens a year.</p>
      <p>The weights and the rate come from the same studies. If you choose the pain weights of the Dutch health survey, the rate changes with them, to 294.</p>
      <p>The studies asked people about human pain, not animal pain, so please treat 496 as a <b>placeholder</b> rather than a finding.</p>

      <h3>How others relate SADs and DALYs</h3>
      <ul>
        <li><b>Ambitious Impact</b> does not convert SADs into DALYs in its published method. An ${A('https://forum.effectivealtruism.org/posts/vcKJo2XsZZD7bPDqb/ambitious-impact-s-cost-effectiveness-estimates-suggest-the', 'outside analysis by Vasco Grilo')} assumed a rate for AIM's older unit, welfare points. That rate is his own.</li>
        <li><b>Rethink Priorities</b> reports animal results directly in DALY equivalents in its ${A('https://forum.effectivealtruism.org/posts/pniDWyjc9vY5sjGre/rethink-priorities-cross-cause-cost-effectiveness-model', 'Cross-Cause Cost-Effectiveness Model')}, with settings that users can change.</li>
        <li><b>The Welfare Footprint Institute</b> reports time in pain and stops there.</li>
      </ul>

      <h3>Three ways to use the tool</h3>
      <div class="table-wrap"><table>
        <thead><tr><th>Way</th><th>What you do</th><th>What to watch for</th></tr></thead>
        <tbody>
          <tr><td><b>Do not convert</b></td><td>Stop at SADs, and compare ${L('dashboard','animals with each other')} only.</td><td>It takes the fewest assumptions, but says nothing about people.</td></tr>
          <tr><td><b>Pick a rate</b></td><td>Keep our default, or answer ${L('agree','the question')} yourself.</td><td>Doubling the rate halves the animals' share.</td></tr>
          <tr><td><b>Turn the question around</b></td><td>Look at the rate at which ${L('agree-rate','animals and people')} come out equal.</td><td>Ask yourself whether that rate sounds too high or too low. No default is needed.</td></tr>
        </tbody>
      </table></div>

      <div class="box"><b>Where the tool takes its values</b>
        <p>The rate and its alternatives are listed at the end of the ${L('data-all-species','Moral weights')} page of the Data tab. ${L('agree','Agree to disagree')} shows what each of them would give.</p>
      </div>

      <h3>Sources</h3>
      <ul class="src">
        <li>${A('https://research.ambitiousimpact.com/ambitious-impact-eval/suffering-adjusted-days-methodology', 'Suffering-Adjusted Days methodology')} and ${A('https://docs.google.com/spreadsheets/d/1S-SMXcgvqWEFpv63pSeqDbmCfHdN3x5sdduPoS6wn80/edit', 'Pain Scaling sheet (v.2)')}, AIM.</li>
        <li>${A('https://forum.effectivealtruism.org/posts/pniDWyjc9vY5sjGre/rethink-priorities-cross-cause-cost-effectiveness-model', 'Cross-Cause Cost-Effectiveness Model')}, Rethink Priorities, 2023.</li>
        <li>${A('https://forum.effectivealtruism.org/posts/vcKJo2XsZZD7bPDqb/ambitious-impact-s-cost-effectiveness-estimates-suggest-the', 'Comparison of AIM&rsquo;s animal and human cost-effectiveness estimates')}, Vasco Grilo, EA Forum, October 2024 (outside analysis).</li>
        <li>${A('https://forum.effectivealtruism.org/posts/bNDPXRELHZjJoHhMs/valuing-impacts-across-species-a-research-agenda', 'Valuing impacts across species: a research agenda')}, Rethink Priorities, 2024.</li>
      </ul>`
  },

  {
    id: 'objections', label: 'Objections',
    title: 'What could be wrong with all this?',
    html: `
      <p class="lead">Quite a lot. Here are the objections we take most seriously, what we can answer, and where we have no good answer.</p>

      <h3>You cannot put a number on suffering</h3>
      <p>Not with precision, no. But choices get made anyway: which reform to push for, which animal to help first, where the money goes. Without numbers, those choices still rest on a view of who suffers more, only nobody can see it. A number that shows its working can at least be argued with.</p>
      <p><b>Where this bites:</b> a figure like <span data-live="share">152%</span> looks far more solid than it is. Please read it together with its range.</p>

      <h3>Comparing animals with sick people is offensive</h3>
      <p>We understand the reaction. The comparison does not say that a person and a hen matter equally, and it takes nothing away from anyone who is ill. DALYs are used because they are the best-known count of lost wellbeing, so they give a sense of scale.</p>
      <p>It is not a ranking of who deserves help either. A large burden can be hard to reduce, and a small one easy.</p>

      <h3>Animals may not feel pain the way we do</h3>
      <p>That is possible, and the calculation allows for it in two places: the chance that an animal feels anything, and how strongly it can feel if it does. A hen's day of pain counts here for about 0.40 of a person's, a shrimp's for about 0.08. If you find that too high or too low, ${L('agree','put in your own values')}.</p>
      <p><b>Where this bites:</b> for shrimp, the published estimates run down to almost zero. The largest number in the tool therefore rests on the most uncertain mind in it.</p>

      <h3>With enough shrimp, any result is possible</h3>
      <p>True. Shrimp lead the total because there may be hundreds of billions of them, not because one shrimp suffers most. Adding up tiny amounts over huge numbers is a moral choice, and some people reject it. This is why the tool also shows ${L('results-life-chickens','one animal at a time')}.</p>

      <h3>SADs and DALYs do not measure the same thing</h3>
      <p>They do not. DALYs count early death and every kind of ill health. SADs count pain only: an animal's death adds nothing by itself. The rate that links them is our own placeholder, and the comparison moves in direct proportion to it. We have no good answer to this one, only ${L('explainers-compared','a reasoned default')} and a way to change it.</p>

      <h3>Good moments are ignored</h3>
      <p>They are. Animals can also play, rest in the sun and enjoy food. The Welfare Footprint Institute follows positive experiences on a separate scale, and we do not subtract them. The tool measures how much suffering there is, not whether a life is worth living.</p>

      <h3>The people behind these numbers have a point of view</h3>
      <p>Most of the sources on animals are organisations that work on animal welfare or on charity effectiveness, and so has the author of this tool. That may tilt the choices. It is the reason why every file, every step and every default is shown, and why ${L('log','the background of the author')} is stated.</p>

      <h3>Think something is missing?</h3>
      <p>The step you disagree with has a number in the Data tab, such as C3.1. Quote it, and we can talk about the same thing.</p>`
  }
];

/* ---------- 2. Data files for the Data tab ----------
   kind: 'peer' | 'official' | 'report' | 'research' | 'est' | 'own'   (the six kinds, from the most to the least solid; the same in the Data tab and the Dashboard; see KINDS below)
   status: 'published' = a real file from the named publisher, unchanged.   'extract' = a few rows cut out of a larger file, unchanged.
           'typed'     = typed from a page, a sheet or a document.           'derived' = made by us from published files (the steps are written in "how").
           'ours'      = our own assumption.
   what: what is in the file.   use: what the tool does with it, with the number of the step.   notes: shown under "More about this file". */
window.KINDS = {
  peer:     { label: 'Peer-reviewed', ex: 'GBD', blurb: 'The numbers appeared in a scientific journal, where outside experts checked them.' },
  official: { label: 'Official statistics', ex: 'FAO', blurb: 'Published by international or government bodies, such as FAO animal counts.' },
  report:   { label: 'Official report', ex: 'EFSA, used for rabbits only', blurb: 'A report by an official agency, adopted by its own panel of experts, such as the one by EFSA on rabbits. We don\u2019t know of a review by outside experts.' },
  research: { label: 'White paper', ex: 'WFI, Rethink Priorities', blurb: 'Scientifically sound work, published with its method but not reviewed by a journal, such as Rethink Priorities or the Welfare Footprint Institute.' },
  est:      { label: 'Estimates', ex: 'AIM\u2019s sheets, pain weights read in them, stand-ins', blurb: 'Working estimates that nobody has published as a study, such as most of AIM\u2019s sheets. They may rest on studies, on reports, or only on a similar animal: \u201cMore about this file\u201d says which.' },
  own:      { label: 'Experimental', ex: 'SADs per DALY, equal or own weights', blurb: 'Numbers to handle with the most care. Either our own assumptions and calculations, not published by anyone else, or the time in pain of pigs, salmon, rabbits and silkworms, which we are improving one animal at a time.' }
};
/* tiers of evidence: one simple grade per animal, from its weakest link. tier: which one. why: one sentence on the page of the animal. from: whose data, for the overview of the Data tab.
   Tier 1: official counts, published time in pain, and studied sentience and welfare range. Tier 2: all four exist, but one is an estimate. Tier 3: time in pain only from unpublished working sheets, or from our own first estimates. Tier 4: no time in pain. */
window.TIERS = {
  1: { name: 'Solid', blurb: 'Official counts, detailed published work on time in pain, and studies of what the animal can feel.' },
  2: { name: 'Good', blurb: 'All of these exist and are published, but at least one of them is a rough estimate.' },
  3: { name: 'Early', blurb: 'Time in pain comes only from AIM\u2019s unpublished working sheets, or from our own first estimates. Not in the main totals.' },
  4: { name: 'Missing', blurb: 'No time in pain yet, even if we know how many there are. Not in the totals.' }
};
/* pain, count, sys, sent: the source named in the Data overview for each value. countKind: the kind of the source of the count, for the filter of the Dashboard. The grade of each value is in window.CONFIDENCE below. The number of animals comes from js/count-notes.js */
/* sent: who made the estimates of sentience, when AIM only combined them */
/* sys: the main source of the split by kind of farm, missing when nobody has published one */
window.EVIDENCE = {
  chickens: { tier: 1, pain: 'Welfare Footprint Institute', count: 'FAO', countKind: 'official', sys: 'Our World in Data', why: 'Official counts from FAO, detailed time in pain for each kind of farm from the Welfare Footprint Institute, and estimates of sentience and welfare range made for chickens by Rethink Priorities.' },
  shrimp: { tier: 2, pain: 'Rethink Priorities', count: 'Rethink Priorities, FAO', countKind: 'research', sys: 'Rethink Priorities', why: 'Time in pain, sentience and welfare range all come from published work by Rethink Priorities. The weaker link is the number of shrimp: it is an estimate for 2020, brought up to 2024 with FAO\u2019s tonnes, not an official count.' },
  pigs: { tier: 3, pain: 'AIM', count: 'FAO', countKind: 'official', sys: 'FAO', why: 'What pigs can feel has been studied, but their time in pain comes only from AIM\u2019s unpublished working sheets. The number of pigs is an official count.' },
  rabbits: { tier: 3, pain: 'EFSA, our own work', count: 'FAO', countKind: 'research', sys: 'European Commission', why: 'Time in pain is our own first estimate, built on a survey of experts by EFSA. Their chance of sentience is borrowed from rodents and their welfare range from pigs. Most of the number of rabbits is estimated by FAO.' },
  salmon: { tier: 3, pain: 'AIM', count: 'FAO, Mood et al.', countKind: 'research', sys: 'Kontali, FAO', why: 'Time in pain comes only from AIM\u2019s unpublished working sheets, and their chance of sentience is partly borrowed from other fish. Their number is worked out from official tonnes.' },
  silkworm: { tier: 3, pain: 'AIM', count: 'Rethink Priorities', countKind: 'est', why: 'Time in pain comes only from AIM\u2019s unpublished working sheets. Their number, chance of sentience and welfare range are very uncertain estimates.' },
  cattle: { tier: 4, count: 'FAO', countKind: 'official', sys: 'FAO', why: 'The number of cattle is an official count, but we have no time in pain yet. Their welfare range is borrowed from pigs.' },
  sheep: { tier: 4, count: 'FAO', countKind: 'research', sys: 'FAO', why: 'We have no time in pain yet. Most of the number of sheep is estimated by FAO, and what they can feel is estimated from other mammals.' },
  'rainbow-trout': { tier: 4, sent: 'Coefficient Giving', count: 'FAO, Mood et al.', countKind: 'research', sys: 'FAO', why: 'We have no time in pain yet. Their number is worked out from official tonnes, and their welfare range is borrowed from salmon.' },
  carp: { tier: 4, count: 'FAO, Mood et al.', countKind: 'research', sys: 'China Fishery Yearbook', why: 'We have no time in pain yet. Their number is worked out from official tonnes, and their welfare range was estimated for carp.' },
  crab: { tier: 4, count: 'FAO, Fishcount', countKind: 'research', sys: 'FAO', why: 'We have no time in pain yet. Their number is worked out from official tonnes and from weights that are not well known.' },
  'black-soldier-fly': { tier: 4, count: 'Rethink Priorities', countKind: 'est', why: 'We have no time in pain yet. The number of larvae is a rough estimate, and what they can feel is borrowed from silkworms.' },
  octopus: { tier: 4, count: 'FAO', countKind: 'research', why: 'We have no time in pain yet, and we found no commercial farm. Octopuses are here because companies have tried to farm them.' }
};
/* our overall confidence in each value, for the colours of the overview of the Data tab: [grade, why]. 4 high, 3 good, 2 fair, 1 low. Also shown in the boxes "How solid is it?" of the animals' pages (window.solidHead in js/app.js). A new value needs a grade. A broad judgement, like the tiers. It weighs who made the value, how (measured, calculated or judged), and how well it fits this animal and this question.
   No chance of sentience goes above good, because nobody can measure it, and no welfare range above fair, because the ranges of the estimates are very wide. A value borrowed from another animal loses a grade. */
window.CONFIDENCE_WORDS = { 4: 'High', 3: 'Good', 2: 'Fair', 1: 'Low' };
window.CONFIDENCE = {
  'all-species': { weights: [1, 'a judgement on which the options disagree a lot'], sentience: [2, 'informed judgements, better for some animals than for others'], welfare: [1, 'very wide ranges, and several values are borrowed'], rate: [1, 'our own placeholder'] },
  humans: { burden: [4, 'a large study, with a range of about 10% on each side'], life: [3, 'the years lost are well known, but the share of each cause is our approximation'] },
  chickens: { time: [3, 'made for chickens and for each kind of farm, from many studies and expert judgement'], count: [3, 'gathered by FAO; countries\u2019 own figures cover 50% of the meat chickens and 25% of the laying hens'], systems: [2, 'good figures for laying hens, but mostly a guess for meat chickens'], sentience: [3, 'made for chickens, with a narrow range, but judged and not measured'], welfare: [2, 'made for chickens, but with a very wide range'] },
  shrimp: { time: [2, 'made for shrimp, but built on few studies and wide ranges'], count: [2, 'an estimate for 2020, brought up to 2024 with official tonnes'], systems: [2, 'a farm survey of 2018, adjusted by the authors'], sentience: [2, 'made for shrimp, but with a wide range'], welfare: [2, 'made for shrimp, but with a very wide range'] },
  pigs: { time: [1, 'unpublished working sheets'], count: [4, 'official counts; countries\u2019 own figures cover 84% of the pigs'], systems: [2, 'a sound study, but for 2005'], sentience: [3, 'made for pigs, with a narrow range, but judged and not measured'], welfare: [2, 'made for pigs, but with a very wide range'] },
  rabbits: { time: [1, 'a survey of experts in the European Union, with pain levels set by us'], count: [2, 'mostly estimated by FAO; countries\u2019 own figures cover 7% of the rabbits'], systems: [2, 'European Union only, 2016'], sentience: [2, 'borrowed from other mammals'], welfare: [1, 'borrowed from a distant relative'] },
  salmon: { time: [1, 'unpublished working sheets'], count: [3, 'worked out from official tonnes and weights that are well known'], systems: [3, 'sea cages clearly dominate; the share on land is less sure'], sentience: [2, 'partly borrowed from other fish'], welfare: [2, 'made for salmon, but with a very wide range'] },
  silkworm: { time: [1, 'unpublished working sheets'], count: [1, 'the sources disagree by a factor of five on the main producer'], sentience: [1, 'very little is known'], welfare: [1, 'close to a guess'] },
  cattle: { count: [4, 'official counts; countries\u2019 own figures cover 59% of the cattle'], systems: [2, 'a sound study, but for 2005 and with only two broad kinds of farm'], sentience: [3, 'made for cattle, but judged and not measured'], welfare: [1, 'borrowed from pigs, and nobody has checked'] },
  sheep: { count: [3, 'mostly estimated by FAO; countries\u2019 own figures cover 27% of the sheep'], systems: [1, 'for 2005, and mixed with goats'], sentience: [2, 'borrowed from other mammals, half of the estimates being about cattle'], welfare: [1, 'borrowed from pigs, and nobody has checked'] },
  'rainbow-trout': { count: [3, 'worked out from official tonnes; the mean weight is hard to know'], systems: [2, 'official tonnes, but only a rough split between fresh water and sea'], sentience: [2, 'made for trout, but by a single report'], welfare: [1, 'borrowed from salmon, whose own value is uncertain'] },
  carp: { count: [2, 'worked out from official tonnes, but with uncertain weights'], systems: [1, 'about all freshwater animals in China, not about carp'], sentience: [2, 'made for carp, but the sources disagree'], welfare: [2, 'made for carp, but with a very wide range'] },
  crab: { count: [2, 'worked out from official tonnes, but with uncertain weights'], systems: [2, 'official tonnes, but only a rough split'], sentience: [2, 'made for crabs, but with a very wide range'], welfare: [1, 'made for crabs, but very little is known'] },
  'black-soldier-fly': { count: [1, 'a rough estimate; no official body counts farmed insects'], sentience: [1, 'borrowed from silkworms, and very little is known'], welfare: [1, 'borrowed from silkworms, whose own value is close to a guess'] },
  octopus: { count: [3, 'no commercial farm found; small projects may be missing'], sentience: [3, 'made for octopuses, and two estimates agree'], welfare: [2, 'made for octopuses, but with a very wide range'] }
};
window.tierOf = (id) => (window.EVIDENCE[id] || { tier: 4 }).tier;
window.RAW_FILES = [
  { path: 'data/wfi/laying-hens-time-in-pain.csv', set: 'wfi-raw', kind: 'research', status: 'published',
    name: 'Time in pain: laying hens',
    what: 'How many hours a hen spends at each pain level over her life, for 19 sources of pain (such as keel bone fractures) and three kinds of housing: conventional cage, furnished cage and cage-free.',
    use: 'how long hens are in pain (stage 1).',
    source: 'Welfare Footprint Institute', url: 'https://welfarefootprint.org/data/laying-hens-time-in-pain.csv', page: 'https://welfarefootprint.org/datasets',
    notes: ['All times are in hours, each with a lower and an upper bound.',
      'Each row has two means: one for the average hen, one for a hen that has the problem. We use the first (step C1.4).',
      'We compared the totals with figures WFI has published. Going from a conventional cage to cage-free removes 275 hours of disabling pain in this file (published: about 275), 2,311 hours of hurtful pain (about 2,313) and 4,827 hours of annoying pain (about 4,645). The last gap, 4%, may come from a newer version of the data.'] },
  { path: 'data/wfi/broiler-farm-time-in-pain.csv', set: 'wfi-raw', kind: 'research', status: 'published',
    name: 'Time in pain: meat chickens on the farm',
    what: 'How many hours a meat chicken (broiler) spends at each pain level on the farm, for 17 sources of pain (such as lameness and heat stress), on conventional and on reformed farms. Reformed farms follow the Better Chicken Commitment (BCC).',
    use: 'how long meat chickens are in pain on the farm (stage 1).',
    source: 'Welfare Footprint Institute', url: 'https://welfarefootprint.org/data/broiler-farm-time-in-pain.csv', page: 'https://welfarefootprint.org/datasets',
    notes: ['The file marks 174 rows in hours and 58 in seconds. The 58 are the excruciating rows, and they are in fact in hours: step C1.3 corrects them. The proof is in WFI’s book: https://welfarefootprint.org/publications/broilers-ch03.pdf (p. 7).',
      'Some sources of pain, such as severe lameness ("Gait Score 4"), appear in several rows with the same average. Step C1.6 counts them once.',
      'We compared the result with figures WFI has published. Reformed farms spare a bird 35 hours of disabling pain and 75 hours of hurtful pain, both here and in WFI’s book (broilers, chapter 7, p. 13). They also add 56 hours of annoying pain, because the birds live two weeks longer. Without step C1.6 it would be 60 and 111 hours, which does not match.',
      'The rows "Hunger", "Acute Peritonitis" and "Chronic Peritonitis" are the pain of the breeding hens, the mothers of the meat chickens. WFI divides it by the 120 to 140 chicks of each hen: https://welfarefootprint.org/publications/broilers-ch07.pdf (p. 11 and 12).',
      'Slaughter is not included: it is in the next file.'] },
  { path: 'data/wfi/broiler-stunning-time-in-pain.csv', set: 'wfi-raw', kind: 'research', status: 'published',
    name: 'Time in pain: meat chickens at slaughter',
    what: 'How many seconds a meat chicken spends at each pain level at the slaughterhouse, for 14 sources of pain (such as shackling, neck cutting and scalding) and five ways of stunning.',
    use: 'how long meat chickens are in pain at slaughter (stage 1).',
    source: 'Welfare Footprint Institute', url: 'https://welfarefootprint.org/data/broiler-stunning-time-in-pain.csv', page: 'https://welfarefootprint.org/datasets',
    notes: ['All times are in seconds.',
      'The file writes "Electrial" for "Electrical" in places. Step C1.1 corrects it.',
      'Two rows are named "Waterbath: low carcass damage", without "Electrical". Step C1.2 joins them to the rest of that scenario.', 'Two rows are 60 times too long. Step C1.3 corrects them with WFI’s book: https://welfarefootprint.org/publications/broilers-ch08.pdf (p. 41).'] },
  { path: 'data/wfi/chicken-life-lengths.csv', set: '', kind: 'research', status: 'typed',
    name: 'How long chickens live',
    what: 'The length of life that WFI assumes when it works out the time in pain: 60 to 80 weeks for a laying hen, of which 40 to 60 weeks of laying, 42 days for a meat chicken on a conventional farm, 56 on a reformed one.',
    use: 'turning the hens alive on a given day into hen lives per year (step C2.2), and the SADs per year lived (step C6.4).',
    source: 'Welfare Footprint Institute, pages on laying hens and on broilers', page: 'https://welfarefootprint.org/laying-hens/',
    notes: ['WFI gives these numbers in the text of its pages, so we typed them, with the exact words next to them. The number for meat chickens is on https://welfarefootprint.org/broilers/.', 'They are assumptions of WFI, not counts. They go with its time in pain, and that is why we use them.', 'WFI also cites the average age at slaughter in the European Union (42 days) and in the United States (47 days).', 'The weeks of laying are in WFI’s book on hens: chapter 9, and chapter 6 for the range (280 to 420 days).', 'Typed on 23 December 2026, laying weeks added on 29 December. Fingerprint (SHA-256): 77ce8ba111f719b8cae765c381b463e2ecf9c6ce02cc4f832075c48b733191ea.'] },
  { path: 'data/faunalytics/laying-hen-replacement-parameters.csv', set: '', kind: 'research', status: 'typed',
    name: 'How fast laying hens are replaced',
    what: 'Four numbers: how many weeks a hen lays, the share that dies before laying, the share that dies while laying, and the weeks in a year.',
    use: 'a comparison, in step C2.2. No total uses it: these numbers were made to count the chicks killed when flocks are replaced, not to go with WFI’s time in pain.',
    source: 'Faunalytics, "Nearly Eight Billion Per Year And Counting: Global Chick Culling, 2019–2024"', page: 'https://faunalytics.org/global-chick-culling-2019-2024',
    notes: ['Faunalytics publishes these numbers in the text of a web page, so we typed them into this file.',
      'The most influential number is the 62 weeks of laying, and the page cites no source for it.',
      'Our World in Data uses a simpler rule with 65 weeks, which gives 80% of hens replaced a year instead of about 91%.',
      'The formula on the page: replacements = 52 × hens ÷ (laying weeks × (1 − deaths before laying) × (1 − deaths while laying ÷ 2)).'] },
  { path: 'data/fao/fao-world-2024-chickens.csv', set: '', kind: 'official', status: 'extract',
    name: 'Chickens in the world, 2024 (FAOSTAT)',
    what: 'Three rows cut out of FAO’s large file, unchanged: chickens alive, laying hens, and chickens slaughtered for meat, for the whole world in 2024. FAO writes them in thousands of animals ("1000 An").',
    use: 'the number of meat chickens (step C2.1) and of laying hens (step C2.2).',
    source: 'FAO, FAOSTAT domain "Crops and livestock products" (QCL)', url: 'https://bulks-faostat.fao.org/production/Production_Crops_Livestock_E_All_Data_(Normalized).zip', page: 'https://www.fao.org/faostat/en/#data/QCL',
    notes: ['The full file is a 34 MB zip, too large for this page. We downloaded it on 19 December 2026; FAO updates it from time to time.',
      'All three values are marked E, which means that FAO estimated them.',
      '"Chickens slaughtered" may include some old laying hens, see step C2.1.'] },
  { path: 'data/ihme/gbd-2023-global-dalys.csv', set: '', kind: 'peer', status: 'typed',
    name: 'Healthy years lost to disease, world, 2023 (GBD)',
    what: 'How many DALYs the world lost in 2023, all ages and both sexes: the total for every cause, then the ten largest causes. Each row has its 95% range.',
    use: 'the human side of the comparison, in Results and in the Story.',
    source: 'Institute for Health Metrics and Evaluation (IHME), Global Burden of Disease Study 2023', page: 'https://www.healthdata.org/research-analysis/gbd',
    notes: ['The study offers no file for this selection, so we copied the values from its results tool, without rounding.',
      'The ten causes are at "level 3" of the GBD list. They do not add up to the total, and none is counted inside another.',
      'The column "share_of_all_causes_percent" is the share the study itself reports.'] },
  { path: 'data/ihme/gbd-2023-dalys-by-country.csv', set: '', kind: 'peer', status: 'typed',
    name: 'Healthy years lost to disease, by country, 2023 (GBD)',
    what: 'How many DALYs each of 204 countries and territories lost in 2023, for every cause together, all ages and both sexes. Each row has its 95% range.',
    use: 'the human side of the world map in the Dashboard.',
    source: 'Institute for Health Metrics and Evaluation (IHME), Global Burden of Disease Study 2023', page: 'https://www.healthdata.org/research-analysis/gbd',
    notes: ['The study offers no file for this selection, so we copied the values from its results tool, without rounding.',
      'Added up, the countries give 2.797 billion DALYs, 0.08% below the world total of the study.', 'China includes Hong Kong and Macao, but not Taiwan.'] },
  { path: 'data/ihme/gbd-2023-global-life-expectancy.csv', set: '', kind: 'peer', status: 'typed',
    name: 'Life expectancy and healthy life expectancy, world, 2023 (GBD)',
    what: 'How long a child born in 2023 can expect to live, and how many of these years in full health (HALE), for the whole world and both sexes. Each has its 95% range.',
    use: 'the average human life in Results (step H1.1).',
    source: 'Institute for Health Metrics and Evaluation (IHME), Global Burden of Disease Study 2023', page: 'https://www.healthdata.org/research-analysis/gbd',
    notes: ['The study offers no file for this selection, so we copied the values from its results tool, without rounding.', 'Both figures assume that the health conditions of 2023 stay the same for a whole life.'] },
  { path: 'data/ihme/gbd-2023-global-ylds.csv', set: '', kind: 'peer', status: 'typed',
    name: 'Years lived with disability, world, 2023 (GBD)',
    what: 'The healthy time lost to illness and injury among people alive in 2023 (YLDs), all ages and both sexes: the total for every cause, then the ten largest causes. Each row has its 95% range.',
    use: 'the causes shown for the average human life (step H1.2).',
    source: 'Institute for Health Metrics and Evaluation (IHME), Global Burden of Disease Study 2023', page: 'https://www.healthdata.org/research-analysis/gbd',
    notes: ['The study offers no file for this selection, so we copied the values from its results tool, without rounding.', 'YLDs are the part of the DALYs that does not come from early death. SADs do not count death either, so this is the closer match.', '"Disability" means any loss of health here, not only what is usually called a disability.'] },
  { path: 'data/aim/healthy-days-lost-seven-studies.csv', set: '', kind: 'est', status: 'typed',
    name: 'Healthy days lost to one day of pain, in seven studies',
    what: 'For each of the seven studies behind our pain weights: how many healthy days one day at each pain level costs. A study that asked its questions in several ways has several curves, one per row.',
    use: 'our default rate between SADs and DALYs (step M4.1).',
    source: 'Ambitious Impact (AIM), "SADs _ Pain levels and utility research" spreadsheet, tab "LIT _ Results", columns AR to AU', page: 'https://docs.google.com/spreadsheets/d/12KmR1nvmp44YxCrJvT7TpqUaWoJNMRTd',
    notes: ['The values were copied from the spreadsheet with every digit. AIM read them on a curve drawn through the answers of each study; the studies do not print them.', 'We leave out the second curve of Wetherington et al. (P0003-02), as AIM does for its pain weights.', 'Dividing the averages by the one for annoying pain gives our default pain weights: 1, 3.14, 9.89 and 31.1.', 'Studies: Eldabe et al., 2010; Wetherington et al., 2014; Ramos-Goñi et al., 2025; Dixon et al., 2011; Matza et al., 2016; Dewilde et al., 2009; Lai et al., 2005.'] },
  { path: 'data/own/sads-per-daly-conversion.csv', set: '', kind: 'own', status: 'ours',
    name: 'How many SADs make one DALY',
    what: 'Our own rates between the two units: the default (496), the one of the Dutch health survey (294), a simpler one (365: a day of disabling pain is one fully lost day), and the break-even rate, at which animals and people come out equal.',
    use: 'turning SADs into DALYs, in Results, Agree to disagree and The big picture.',
    source: 'Our own calculation, from the values AIM lists for disabling pain in seven studies (0.736 on average) and in a Dutch health survey (1.24). We found no published rate from AIM, though we may have missed one', page: 'https://research.ambitiousimpact.com/ambitious-impact-eval/suffering-adjusted-days-methodology',
    notes: ['Step M4.1 above shows where 496 and 294 come from.', 'A rate goes with the pain weights of the same source: 496 with the seven studies, 294 with the Dutch survey. No matching rate exists for the other sets, so they use 496.',
      'The break-even row is empty because it depends on the totals: the Results page works it out.'] },
  { path: 'data/aim/sentience-estimates-by-animal.csv', set: '', kind: 'est', status: 'typed',
    name: 'Chance of sentience, by animal',
    what: 'For 14 kinds of animals: the estimate of each source (Rethink Priorities 2024 and 2019, Coefficient Giving 2017) and the value AIM gets by combining them. An empty cell means that the source gives no estimate.',
    use: 'the chance that each animal can feel (step M2.1), then the total of every animal.',
    source: 'Ambitious Impact (AIM), "Sentience (v.2)" Google Sheet, which lists the three sources', page: 'https://docs.google.com/spreadsheets/d/1poQ2wpGvH_rbov90R0hGAefvQDsidipHPxyhQ0wYfBs',
    notes: ['What these estimates rest on: a book (Rethink Priorities, 2024), a technical document (Rethink Priorities, 2023), a report (Coefficient Giving, 2017) and the personal estimates of a researcher (2019). Values with a "stand_in_for" are borrowed from related animals.',
      'The values were typed from AIM’s sheet, with the decimals it shows.',
      'AIM’s combined value is the geometric mean of all the estimates for an animal. For sheep, salmon and black soldier fly larvae it is the value of a whole group (column "stand_in_for").',
      'Rabbits are not in AIM’s sheet. We gave them the value it has for rodents, their closest relatives there, which AIM itself borrows from large mammals and birds.',
      'The Rethink Priorities 2024 values come with a 5th and a 95th percentile. The other sources give single numbers.',
      'The four columns "rp_2023" are not in AIM’s sheet. We added them for cattle, crabs, silkworms and black soldier fly larvae, from Rethink Priorities’ 2023 table (data/rp/probability-of-sentience-2023.csv), because we use that estimate for them. For the larvae it is the value for silkworms.',
      'The column "rp_staff_2019_peter_hurford" has the label of AIM’s sheet, but its values match Rethink Priorities’ 2023 model, not the 2019 post. That post does not even include pigs, carp, salmon or silkworms.'] },
  { path: 'data/aim/mammal-bird-sentience-inputs.csv', set: '', kind: 'est', status: 'typed',
    name: 'The estimates for mammals and chickens',
    what: 'The 12 chances of sentience that AIM gives to large mammals and birds, one row for each source: 8 for cattle, pigs and chimpanzees, and 4 for chickens. None is about rabbits, rodents or sheep.',
    use: 'the chance of sentience of sheep (step SH4.1, the 8 rows of mammals) and rabbits (step R4.1, all 12 rows).',
    source: 'Ambitious Impact (AIM), "Sentience (v.2)" Google Sheet, tab "Sentience Data"', page: 'https://docs.google.com/spreadsheets/d/1poQ2wpGvH_rbov90R0hGAefvQDsidipHPxyhQ0wYfBs',
    notes: ['What these estimates rest on: a book (Rethink Priorities, 2024), a technical document (Rethink Priorities, 2023), a report (Coefficient Giving, 2017) and the personal estimates of a researcher (2019).',
      'Typed from the sheet on 23 December 2026, with the decimals it shows. We picked these 12 rows, because the results tab says that the value for rodents stands for "large mammals & birds", and the one for sheep for "large mammals".',
      'Coefficient Giving (then Open Philanthropy) gives two numbers for each animal: consciousness as its report defines it, and moral standing.'] },
  { path: 'data/aim/fish-sentience-inputs.csv', set: '', kind: 'est', status: 'typed',
    name: 'The estimates for fish',
    what: 'The 5 chances of sentience that AIM gives to fish, one row for each source: 2 for rainbow trout, 2 for carp and 1 for salmon.',
    use: 'the chance of sentience of salmon (step SA4.1) and rainbow trout (step RT4.1).',
    source: 'Ambitious Impact (AIM), "Sentience (v.2)" Google Sheet, tab "Sentience Data"', page: 'https://docs.google.com/spreadsheets/d/1poQ2wpGvH_rbov90R0hGAefvQDsidipHPxyhQ0wYfBs',
    notes: ['What these estimates rest on: a book (Rethink Priorities, 2024), a technical document (Rethink Priorities, 2023) and a report (Coefficient Giving, 2017).',
      'Typed from the sheet on 23 December 2026, with the decimals and the source names it shows. The two rows named "staff 2019" match Rethink Priorities’ 2023 model, so the name is probably a slip.'] },
  { path: 'data/rp/probability-of-sentience-2024.csv', set: '', kind: 'research', status: 'typed',
    name: 'Chance of sentience of 6 animals (Rethink Priorities, 2024)',
    what: 'The mean, median, and 5th and 95th percentiles of the 2024 book, for pigs, chickens, octopuses, carp, shrimp and black soldier flies.',
    use: 'the chance of sentience of the animals of the book (stage 4 of their pages).',
    source: 'Fischer (ed.), 2024, "Weighing Animal Welfare" (Oxford University Press), chapter 8 (Duffy et al., "Some Tentative Welfare Range Estimates"), table 8.1, p. 224', page: 'https://doi.org/10.1093/9780197745793.003.0008',
    notes: ['We read the values in a sheet of Ambitious Impact (docs.google.com/spreadsheets/d/1poQ2wpGvH_rbov90R0hGAefvQDsidipHPxyhQ0wYfBs), which copies them from the book, and typed them with the decimals it shows. All the values match table 8.1 of the book (p. 224).', 'The authors call these estimates subjective, and say that "reasonable people may disagree" (pp. 223–224).', 'Fingerprint (SHA-256): dab8dfda54c1eddb13fb3d07abb4fd87ac0f7145c23fd9c5be22127df619549e.'] },
  { path: 'data/rp/welfare-range-2024.csv', set: '', kind: 'research', status: 'typed',
    name: 'Welfare range of 6 animals (Rethink Priorities, 2024)',
    what: 'How strongly each animal can feel compared with a human (human = 1): the mean, worked out from the 2024 book.',
    use: 'the welfare range of the animals of the book, and of those that borrow from pigs (step M3.1).',
    source: 'Fischer (ed.), 2024, "Weighing Animal Welfare" (Oxford University Press), chapter 8 (Duffy et al., "Some Tentative Welfare Range Estimates"), table 8.6, p. 233', page: 'https://doi.org/10.1093/9780197745793.003.0008',
    notes: ['We read the values in a sheet of Ambitious Impact (docs.google.com/spreadsheets/d/1-PLsDW1SNXPhNqPel8inQ1Bgp7qFr3m1Ag6MNZ3AR4I), and typed them with the decimals it shows. The book does not print these numbers. Its table 8.6 (p. 233) gives welfare ranges already multiplied by the chance of sentience. The mean is divided by the mean chance of sentience of table 8.1 (p. 224). We redid the division, and all the values match once rounded.', 'AIM’s sheet also divides the low, middle and high ends in the same way. We leave those out: a low end divided by a low end is not a true low end. The book’s own range, for the two multiplied, is in the next file.', 'Fingerprint (SHA-256): e3703857bc4f52160a0a1409fbe6694e7cdeaba5cc5ca38e22ddcb8e81777fcc.'] },
  { path: 'data/rp/moral-weight-2024.csv', set: '', kind: 'research', status: 'typed',
    name: 'Welfare range times chance of sentience, for 6 animals (Rethink Priorities, 2024)',
    what: 'How strongly each animal can feel compared with a human, already multiplied by the chance that it feels anything: the mean, and five percentiles from the 5th to the 95th.',
    use: 'the ranges of the totals of chickens (step C6.2) and shrimp (step S6.1). The main totals do not use it.',
    source: 'Fischer (ed.), 2024, "Weighing Animal Welfare" (Oxford University Press), chapter 8 (Duffy et al., "Some Tentative Welfare Range Estimates"), table 8.6, p. 233', page: 'https://doi.org/10.1093/9780197745793.003.0008',
    notes: ['Typed from the book, with the digits it shows. The authors rounded the values to two digits.', 'The gap between the 5th percentile and the median is wide because the book mixes three models that disagree.', 'Fingerprint (SHA-256): 11e3f51d3bb648c6fd429421f7a7183be457ec71266f118a24e31d9100367927.'] },
  { path: 'data/rp/probability-of-sentience-2023.csv', set: '', kind: 'research', status: 'typed',
    name: 'Chance of sentience of 18 animals (Rethink Priorities, 2023)',
    what: 'The mean, median, and 5th and 95th percentiles that a model gives for each animal. The last two columns show the value the model started from, and the animal it was borrowed from when nobody had judged that species before.',
    use: 'the chance of sentience of cattle (step CA4.1), crabs (step CR4.1), silkworms (step SW4.1) and black soldier fly larvae (step BF4.1), and checking or comparing the values of the other animals.',
    source: 'Rethink Priorities (Laura Duffy), "Welfare Range and P(Sentience) Distributions", tables 1 and 3', page: 'https://docs.google.com/document/d/1xUvMKRkEOJQcc6V7VJqcLLGAJ2SsdZno0jTIUb61D8k/edit',
    notes: ['Typed from the document on 23 December 2026. It is the technical note behind the estimates put online in 2023; the 2024 book gives newer values for some of these animals.',
      'Abilities that nobody has studied count as absent, which the author says leads to values that are too low for little-studied animals.',
      'For black soldier flies, the document does not say if it means adults or larvae.'] },
  { path: 'data/aim/welfare-range-estimates-by-animal.csv', set: '', kind: 'est', status: 'typed',
    name: 'Welfare range, by animal (AIM’s sheet)',
    what: 'How strongly each animal can feel compared with a human (human = 1): the mean, the median, and the 5th and 95th percentile of Rethink Priorities’ 2024 book, as listed by AIM. Four animals are blank in the sheet.',
    use: 'the intervention estimate (BOTEC), which keeps AIM’s own files. The rest of the tool reads Rethink Priorities’ values instead.',
    source: 'Ambitious Impact (AIM), "Welfare Range (v.2)" Google Sheet, which works them out from Fischer (ed.), 2024, "Weighing Animal Welfare" (Oxford University Press), chapter 8, tables 8.1 (p. 224) and 8.6 (p. 233)', page: 'https://docs.google.com/spreadsheets/d/1-PLsDW1SNXPhNqPel8inQ1Bgp7qFr3m1Ag6MNZ3AR4I',
    notes: ['What these estimates rest on: a book (Rethink Priorities, 2024), or only a similar animal when the column "stand_in_for" is filled.',
      'The values were typed from the results tab of AIM’s sheet, with the decimals it shows.', 'The low, middle and high ends of this sheet are not the book’s: they come from dividing one end by another, which does not give a true end. Only the intervention estimate (BOTEC) uses them, to follow AIM’s own calculation.',
      'AIM gives trout and salmon the values of carp, and crabs those of shrimp. We do not use these three stand-ins, see step M3.1.'] },
  { path: 'data/rp/welfare-range-2023.csv', set: '', kind: 'research', status: 'typed',
    name: 'Welfare range of 11 animals (Rethink Priorities, 2023)',
    what: 'For each animal: the mean, the median, and the 5th and 95th percentiles, assuming that it is sentient. First with all the models, then without those that count brain cells. The last three columns say how many of about 90 traits were found, judged absent, or not known.',
    use: 'the welfare range of salmon, crabs and silkworms, and of the animals that borrow from them (step M3.1). For the others, it is a point of comparison.',
    source: 'Rethink Priorities, "Sentience-Conditioned Welfare Range Summary", tabs "Mixture with Neuron Counts" and "Mixture". Traits: "Public Welfare Range Data", tab "Proxy list"', page: 'https://docs.google.com/spreadsheets/d/1gJZlOTmrWwR6C7us5G0-aRM9miFeEcP11_6HEfpCPus/edit',
    notes: ['Typed from the sheet on 23 December 2026, with the decimals it shows. It is the table behind the estimates put online in 2023; the 2024 book gives newer values for some of these animals.',
      'We counted the traits ourselves in the second sheet (docs.google.com/spreadsheets/d/1HWM9JMSVsOFlyBuapqplm796inYNFkknrtTWtKNSMbU): found = "likely yes" or "lean yes", absent = "likely no" or "lean no". A few rows hold a measure instead, such as the weight of the brain, and are not counted.',
      'Some values are above 1, because some of the models allow an animal to feel more strongly than a human.',
      'For black soldier flies, the sheet does not say if it means adults or larvae.'] },
  { path: 'data/own/welfare-range-by-animal.csv', set: '', kind: 'est', status: 'derived',
    origin: 'Rethink Priorities, 2024 and 2023: the two files above.',
    name: 'Welfare range, by animal (the values we use)',
    what: 'One row for each animal, with its mean. Salmon, crabs and silkworms, and the animals that borrow from salmon or silkworms, also have a median and the 5th and 95th percentiles. The 2024 book gives none for this value alone, so they are empty for the others. The column "stand_in_for" names the animal the values are borrowed from, and "source" says which estimate they come from.',
    use: 'how strongly each animal can feel, everywhere in the tool.',
    from: 'the two files above.',
    made: 'We copied one row for each animal, without changing any number. Step M3.1 gives the rule, and the page of each animal the reason.',
    notes: ['What these estimates rest on: Rethink Priorities’ 2024 book for 6 animals, its online estimates of 2023 for 3, and a similar animal for 5.', 'Made on 23 December 2026. Fingerprint (SHA-256): f29acbb90b5edb0288678e7ed013f035e8a749f15f422708b5c9d350f7aaadf7.'] },
  { path: 'data/fao/fao-eu-laying-hens-2024.csv', set: '', kind: 'official', status: 'extract',
    name: 'Laying hens in the EU, 2024 (FAOSTAT)',
    what: 'One row cut out of FAO’s large file, unchanged: the laying hens in the 27 countries of the European Union in 2024, in thousands.',
    use: 'the number of hens in furnished cages (step C3.2).',
    source: 'FAO, FAOSTAT domain "Crops and livestock products" (QCL)', url: 'https://bulks-faostat.fao.org/production/Production_Crops_Livestock_E_All_Data_(Normalized).zip', page: 'https://www.fao.org/faostat/en/#data/QCL',
    notes: ['The value is marked E, which means that it is an estimate.'] },
  { path: 'data/ciwf/eu-furnished-cage-share.csv', set: '', kind: 'research', status: 'typed',
    name: 'Share of EU hens in furnished cages, 2025',
    what: 'One number: about 34.5% of laying hens in the European Union, some 150 million, lived in cages in 2025.',
    use: 'the number of hens in furnished cages (step C3.2).',
    source: 'European Commission, proposal COM(2026) 1187 of 9 December 2026, from its Eggs Market Situation Dashboard', page: 'https://data.consilium.europa.eu/doc/document/ST-17116-2026-INIT/en/pdf',
    notes: ['The value was typed from the introduction of the proposal.', 'The text says "cages". The EU has banned conventional cages since 2012 (Directive 1999/74/EC), so we count them all as furnished.', 'It replaces a figure for 2021 (44.9%), from a review by Compassion in World Farming.',
      'We found no figure for furnished cages outside the EU.'] },
  { path: 'data/guyonnet/world-laying-hens-by-housing-system.csv', set: '', kind: 'research', status: 'typed',
    name: 'How the world’s hens are housed (Guyonnet, 2022)',
    what: 'The share of the world’s commercial laying hens in cages, in indoor cage-free systems, and in free-range or organic systems.',
    use: 'countries that have no figure of their own (step C3.1).',
    source: 'Guyonnet (2022), WATT Poultry, quoted in Compassion in World Farming, "Review of Global Egg Production 2023"', page: 'https://www.compassioninfoodbusiness.com/media/7455153/review-of-global-egg-production-2023.pdf',
    notes: ['The three values were typed from a review by Compassion in World Farming, which quotes the original article.',
      'The review gives no year for them, and does not separate conventional from furnished cages.'] },
  { path: 'data/owid/eggs-cage-free.csv', set: '', kind: 'research', status: 'published',
    name: 'Share of cage-free hens, by country',
    what: 'The share of laying hens in cage-free systems, for 68 countries, with years from 1996 to 2025.',
    use: 'splitting hens between cages and cage-free (step C3.1). We take the latest year of each country.',
    source: 'Our World in Data (from the Welfare Footprint Institute and EU, UK and US statistics)', url: 'https://ourworldindata.org/grapher/eggs-cage-free.csv', page: 'https://ourworldindata.org/grapher/eggs-cage-free',
    notes: ['The latest year of each country is between 2013 and 2025.'] },
  { path: 'data/owid/eggs-by-housing-system.csv', set: '', kind: 'research', status: 'published',
    name: 'Hens in cages, barns, free range and organic, by country',
    what: 'The share of laying hens in each of four farming systems, for 68 countries and several years between 1996 and 2025.',
    use: 'how hens are farmed in each country (steps C3.5 and C6.3). We take the latest year of each country.',
    source: 'Our World in Data (from the Welfare Footprint Institute and EU, UK and US statistics)', url: 'https://ourworldindata.org/grapher/share-of-eggs-produced-by-different-housing-systems.csv', page: 'https://ourworldindata.org/grapher/share-of-eggs-produced-by-different-housing-systems',
    notes: ['The latest year of each country is between 2013 and 2025.', 'It does not separate conventional cages from furnished ones.', 'UK shares are estimated from the number of eggs. US organic hens that are not reported as free range are counted with barns.', 'The title of the source speaks of eggs, but the columns are shares of hens.', 'Downloaded on 23 December 2026.'] },
  { path: 'data/owid/world-regions.csv', set: '', kind: 'research', status: 'published',
    name: 'The continent of each country',
    what: 'One row for each of 272 countries and territories, some of which no longer exist, with its continent: Africa, Asia, Europe, North America, Oceania or South America.',
    use: 'averaging the farming systems of hens by region (step C3.5).',
    source: 'Our World in Data', url: 'https://ourworldindata.org/grapher/continents-according-to-our-world-in-data.csv', page: 'https://ourworldindata.org/grapher/continents-according-to-our-world-in-data',
    notes: ['Downloaded on 23 December 2026.'] },
  { path: 'data/fao/fao-chickens-slaughtered-by-country.csv', set: '', kind: 'official', status: 'extract',
    name: 'Chickens slaughtered for meat, by country, 2024 or latest year (FAOSTAT)',
    what: 'One row for each of 194 countries and territories, cut out of FAO’s large file, unchanged: the number of chickens slaughtered in a year, in thousands.',
    use: 'the total of each country (step C6.3). The totals of the tool use the world figure instead (step C2.1).',
    source: 'FAO, FAOSTAT domain "Crops and livestock products" (QCL)', url: 'https://bulks-faostat.fao.org/production/Production_Crops_Livestock_E_All_Data_(Normalized).zip', page: 'https://www.fao.org/faostat/en/#data/QCL',
    notes: ['Added up, the countries give 78.55 billion chickens, 0.02% away from FAO’s own world figure.',
      'Two thirds of the values (131) are estimated or filled in by FAO (flags E and I in the file).',
      'FAO has no value for 2024 for five countries, so the row holds the latest one: Austria (2021), Estonia (2018), Nicaragua (2023), Palestine (2022) and Slovakia (2019).',
      'FAO’s row "China" adds up mainland China, Hong Kong, Macao and Taiwan. It is left out here so that nothing is counted twice.',
      'Downloaded on 23 December 2026.'] },
  { path: 'data/fao/fao-laying-hens-all-countries.csv', set: '', kind: 'official', status: 'extract',
    name: 'Laying hens in every country, 2024 or latest year (FAOSTAT)',
    what: 'One row for each of 193 countries and territories, cut out of FAO’s large file, unchanged: the number of laying hens, in thousands.',
    use: 'the averages of step C3.5 and the total of each country (step C6.3). The totals of the tool use the world figure instead (step C2.2).',
    source: 'FAO, FAOSTAT domain "Crops and livestock products" (QCL)', url: 'https://bulks-faostat.fao.org/production/Production_Crops_Livestock_E_All_Data_(Normalized).zip', page: 'https://www.fao.org/faostat/en/#data/QCL',
    notes: ['Added up, the countries give 8.64 billion hens, 0.02% away from FAO’s own world figure.',
      'Two thirds of the values (131) are estimated or filled in by FAO (flags E and I in the file).',
      'For 16 countries FAO has no value for 2024, so the row holds the latest one: 2023 for twelve of them, 2022 for Palestine, 2020 for Bulgaria, Denmark and Ireland.',
      'FAO’s row "China" adds up mainland China, Hong Kong, Macao and Taiwan. It is left out here so that nothing is counted twice.',
      'Downloaded on 23 December 2026.'] },
  { path: 'data/fao/fao-laying-hens-by-country.csv', set: '', kind: 'official', status: 'extract',
    name: 'Laying hens by country, 2024 or latest year (FAOSTAT)',
    what: 'One row for each of the 68 countries of the cage-free file, cut out of FAO’s large file, unchanged: the number of laying hens, in thousands.',
    use: 'giving each country its weight in the cage-free share (step C3.1).',
    source: 'FAO, FAOSTAT domain "Crops and livestock products" (QCL)', url: 'https://bulks-faostat.fao.org/production/Production_Crops_Livestock_E_All_Data_(Normalized).zip', page: 'https://www.fao.org/faostat/en/#data/QCL',
    notes: ['For 14 European countries FAO has no value for 2024, so we keep the latest one: 2023 for most, 2020 for Bulgaria, Denmark and Ireland. The year is in each row.',
      'Downloaded on 19 December 2026.'] },
  { path: 'data/aim/pain-level-weights.csv', set: '', kind: 'est', status: 'typed',
    name: 'Pain weights, from studies and surveys',
    what: 'How many days of annoying pain one day at each level is worth, in five versions: an average of seven studies (our default), a health survey, those studies combined with a survey of animal advocates, that survey alone, and equal weights.',
    use: 'adding the four pain levels into one total, for every animal (step M1.1).',
    source: 'The studies and surveys collected in "SADs_Pain_Scaling (v.2)", a Google Sheet of Ambitious Impact (AIM); the choice of the default and the equal weights are ours', page: 'https://docs.google.com/spreadsheets/d/1S-SMXcgvqWEFpv63pSeqDbmCfHdN3x5sdduPoS6wn80',
    notes: ['What these estimates rest on: seven studies, a health survey and a survey of animal advocates.',
      'The values were typed from AIM’s sheet. The last row, equal weights, is ours.',
      'Our default, the average of the seven studies, is our own choice. AIM’s house view is to report each pain level on its own, without weights: https://research.ambitiousimpact.com/ambitious-impact-eval/suffering-adjusted-days-methodology',
      'The values for excruciating pain are extrapolated: AIM read them on a curve drawn through the answers of each study, and the health survey describes no state that bad.'] },
  { path: 'data/rp/rp-pain-weights.csv', set: '', kind: 'research', status: 'typed',
    name: 'Pain weights used by Rethink Priorities',
    what: 'The weights Rethink Priorities (RP) uses in its shrimp study, as ranges in days of disabling pain: annoying 0.002 to 0.01, hurtful 0.02 to 0.2, disabling 1, excruciating 5 to 1,000.',
    use: 'one of the sets of weights you can choose (step M1.1).',
    source: 'Rethink Priorities, "Quantifying shrimp pain", chapter "Set-up" (section on pain category weights) and its code, chapters/_functions_data.qmd', page: 'https://github.com/rethinkpriorities/quantifying_shrimp_pain/blob/main/chapters/set-up.qmd',
    notes: ['Typed from RP’s chapter and code. In RP’s own simulations every value within a range is equally likely.',
      'RP says that some of its bounds are weights favoured by Duffy (2023) and Šimčikas (2022).',
      'Fingerprint (SHA-256): 71c7453099b84378ee4e5d0f8cff74e80cd49ab9d78543aaca63643474e08fb3.'] },
  { path: 'data/stunning/published-stunning-shares.csv', set: '', kind: 'research', status: 'typed',
    name: 'How chickens are stunned in the EU, the US and the UK',
    what: 'The share of meat chickens stunned with gas (controlled atmosphere stunning, CAS) or in an electrical waterbath, in the European Union (2021), the United States (2019) and the United Kingdom (2024).',
    use: 'estimating how the world’s chickens are stunned (step C3.3).',
    source: 'EU: EURCAW-Poultry-SFA (2021), review of controlled atmosphere stunning. US: Vieira and Peacock (2021), Humane League Labs report E020R01. UK: Food Standards Agency and Defra (2024), Slaughter Sector Survey', page: 'https://sitesv2.anses.fr/en/system/files/EURCAW-Poultry-SFA-DL.3.1.1._CAS%20review.pdf',
    notes: ['The values were typed from three documents. The link above opens the EU one. UK: https://assets.publishing.service.gov.uk/media/67c5cf0e750837d7604dbdbf/25-02-14_Slaughter_Sector_Survey_2024__REVISED_.pdf (p. 7 and 12). US: https://assets.ctfassets.net/ww1ie0z745y7/2gTuX8YcVZGBDvYrzCEsZS/2c004cc1ab068cc35def7023e2f91d7b/prevalence-stunning-broiler-slaughter-United-States.pdf',
      'The EU survey covers 20 of the 27 countries and counts birds. Counted by slaughterhouse, 84% use the waterbath and 15% gas.',
      'The UK survey covers every slaughterhouse of England and Wales during one week of February 2024. We use it for the whole UK.',
      'We found no similar figure for other countries.'] },
  { path: 'data/fao/fao-chickens-slaughtered-regions-2024.csv', set: '', kind: 'official', status: 'extract',
    name: 'Chickens slaughtered in the EU, the US, the UK and China, 2024 (FAOSTAT)',
    what: 'Four rows cut out of FAO’s large file, unchanged: the chickens slaughtered for meat in each region in 2024, in thousands.',
    use: 'giving each region its weight in the stunning estimate (step C3.3).',
    source: 'FAO, FAOSTAT domain "Crops and livestock products" (QCL)', url: 'https://bulks-faostat.fao.org/production/Production_Crops_Livestock_E_All_Data_(Normalized).zip', page: 'https://www.fao.org/faostat/en/#data/QCL',
    notes: ['Mainland China is listed because it slaughters about 15% of the world’s chickens, although we found no stunning figure for it.',
      'Downloaded on 19 December 2026.'] },
  { path: 'data/stunning/wfi-stunning-scenarios.csv', set: '', kind: 'research', status: 'typed',
    name: 'What each stunning scenario means',
    what: 'For five stunning scenarios of the Welfare Footprint Institute: what happens to the birds, and where the scenario is typical.',
    use: 'matching each region with a scenario (step C3.3).',
    source: 'Welfare Footprint Institute, "Quantifying Pain in Broiler Chickens", chapter 8 (Stunning)', page: 'https://welfarefootprint.org/publications/broilers-ch08.pdf',
    notes: ['The text is our summary of the chapter.',
      'WFI says that the "low carcass damage" setting is typical in the US and in countries without stunning rules.',
      'We found no published share of each scenario.'] }
];

/* Sets: files that belong together are shown in one collapsible block. A file with no "set" is shown on its own. */
window.RAW_SETS = {
  'wfi-raw': { title: 'Welfare Footprint Institute: time in pain (3 files)', summary: 'Hours or seconds of pain per animal, by intensity, for laying hens and broilers. Published by the Welfare Footprint Institute, unchanged.' }
};
