// Builds the launch edition. Run: node tools/make-seed.js
const fs = require('fs'), path = require('path');
const S = [
  ['threats', 'Threats', 'What a Quantum Computer could break, how, and how soon.'],
  ['ready', 'Get ready', 'Inventory, planning and migration, in steps you can start this quarter.'],
  ['primer', 'Primer', 'The ideas behind the headlines, in plain language.'],
  ['policy', 'Policy', 'Standards, deadlines and regulators, with an eye on India.'],
  ['ai', 'Quantum + AI', 'Where two fast-moving fields meet, and where they don’t yet.'],
  ['industry', 'Industry', 'Pilots, products and the evidence behind them.'],
  ['research', 'Research', 'Surveys and studies, including our own.']
];
const REPORT = 'https://www.qdayready.com/_files/ugd/d42c67_13b80b5119b34369b60e7d78ce0eb2f0.pdf', V7 = 'https://www.qdayready.com/_files/ugd/d42c67_fa1b27cf2efc48cfb923df174550e0b4.pdf', V9 = 'https://www.qdayready.com/_files/ugd/d42c67_668bf7bb49d442f9b21f8ff59538a760.pdf';
const A = [
  { id: 'the-lock-is-the-same-the-drill-got-smaller', title: 'The lock is the same. The drill got smaller.', standfirst: 'In 2019, breaking RSA-2048 was thought to need 20 million physical qubits. This year’s papers talk about tens of thousands. No such machine exists, but the target is moving towards the engineers.', section: 'threats', kind: 'Article', placement: 'lead', cover: ['fridge', 'ink'], tags: ['Shor’s algorithm', 'RSA-2048', 'Q-Day'], body: `For most of the past decade there was a comfortable answer to the question of when a Quantum Computer would break RSA. It would need about 20 million physical qubits, and the best machines had fewer than a hundred. The gap was so wide that planning could wait.

The gap has been closing from the other side. The machines have improved, but the larger change is on paper: researchers keep finding cheaper ways to run the same attack.

{{qubits}}

## What changed this year

In March, a team including John Preskill and Manuel Endres argued that Shor’s algorithm could run at cryptographically relevant scale on as few as 10,000 reconfigurable neutral atoms. Slower, but far smaller. The same paper notes that arrays of more than 6,000 trapped atoms have already been demonstrated, though trapping atoms is a long way from computing with them.

In October, the French company Alice & Bob put the bill for RSA-2048 at 22,593 of its cat qubits and a little over three days. On 17 December its researchers, with the CISPA Helmholtz Center, trimmed the number of error-corrected logical qubits as well, from 1,432 to 1,388.

>> The attack is no longer waiting for a machine a thousand times bigger. It is waiting for one that works well enough, for long enough.

## What has not changed

None of these are demonstrations. Each estimate rests on assumptions about error rates, on hardware that behaves the same at scale, and on days of uninterrupted, corrected operation. Several come from companies that sell the hardware. The bars above also compare different kinds of qubit, so they should not be read as a countdown.

## What to do with it

A falling estimate does not give you a date. It removes an excuse. If your plan depends on Q-Day being comfortably far off, the evidence for that is weaker than it was a year ago. The work that helps under every scenario is the same: find your public-key cryptography, rank it by how long the data must stay secret, and start with the systems that take longest to change.

### Sources

- [Cain and others, Shor’s algorithm with 10,000 reconfigurable atomic qubits](https://arxiv.org/abs/2603.28627)
- [Alice & Bob on 22,593 cat qubits, The Quantum Insider](https://thequantuminsider.com/2026/10/29/alice-bob-22593-qubits-break-rsa-2048/)
- [The Shor Cuts paper, analysed by PostQuantum](https://postquantum.com/security-pqc/alice-bob-shor-cuts-rsa/)` },
  { id: 'stolen-today-read-later', title: 'Stolen today, read later', standfirst: 'Harvest now, decrypt later needs no Quantum Computer to begin. It needs a copy of your traffic and somewhere to keep it.', section: 'threats', kind: 'Article', placement: 'pick', cover: ['orbit', 'red'], tags: ['Harvest now, decrypt later', 'Data lifetime'], body: `Most security incidents have a moment: the alert, the ransom note, the leak. Harvest now, decrypt later has none. An attacker copies encrypted data as it passes, stores it, and waits for a machine that can open it. Nothing breaks, and nobody calls.

## Who should worry first

The test is how long the data stays valuable. A one-time passcode is worthless in a minute. A patient’s genome, a defence design, an identity number or a thirty-year loan file is not. If the secret will still matter when Q-Day arrives, it is already exposed to anyone recording it now.

{{mosca}}

## Is anyone doing it?

Large-scale collection is well documented. In August 2025 the FBI said the group known as Salt Typhoon had reached organisations in more than 80 countries, and that it had notified at least 600 organisations of the group’s interest. What has not been shown in public is that the group is storing encrypted traffic for a quantum future. It would be a reasonable thing for a patient state actor to do, and very hard to detect. That is an argument for caution, not a proven fact.

!! **A useful rule.** Do not ask whether your data has been harvested. You will not find out. Ask which data would still hurt you if it were read in ten years, and move that behind quantum-safe key exchange first.

## Why key exchange comes before signatures

Encryption protects the past as well as the present, so a recorded session can be opened later. A signature mostly matters at the moment it is checked: a forged one next decade does not undo a login made today. That is why most migrations start with how keys are agreed, and move to certificates and signatures next. Long-lived signatures, on firmware or legal documents, are the exception.

### Sources

- [FBI on Salt Typhoon’s reach, Nextgov](https://www.nextgov.com/cybersecurity/2025/08/salt-typhoon-hackers-targeted-over-80-countries-fbi-says/407719/)` },
  { id: 'india-puts-dates-on-the-calendar', title: 'India puts dates on the calendar', standfirst: 'The national task force wants critical infrastructure quantum-resilient by 2029 and enterprises across the line by 2033. The first milestone is next year.', section: 'policy', kind: 'Article', placement: 'pick', cover: ['clock', 'cream'], tags: ['India', 'National Quantum Mission', 'Deadlines'], body: `India’s Department of Science and Technology published its task force report on a quantum-safe ecosystem in February 2026 and a fuller edition in May. Behind the committee language is something the subject had lacked here: dates.

## The timetable

- **By 2027:** foundations in place for critical information infrastructure.
- **By 2028:** foundations in place for other enterprises, and high-priority critical systems migrated.
- **By 2029:** quantum resiliency across critical information infrastructure.
- **By 2033:** post-quantum cryptography adopted across enterprises.

Banking and finance, telecom, power and government communications sit in the first group. For them, 2027 is the next budget, not the next strategy cycle.

>> For critical infrastructure, 2027 is the next budget, not the next strategy cycle.

## What the report asks for

The task force recommends that organisations take an inventory of the cryptography they use, design systems so algorithms can be swapped, and write quantum-safe requirements into procurement early. It also proposes a four-level certification scheme, from basic products to critical infrastructure, and national testing capacity to support it.

## How to read it

These are recommendations, and sector regulators will turn them into rules at their own pace. Commentators have called the timetable ambitious. Both points are fair, and neither is a reason to wait. A buyer who asks every vendor today for a cryptographic bill of materials and a migration date will be ahead under any version of the final rules.

### Sources

- [Department of Science and Technology, Quantum Safe Ecosystem in India](https://dst.gov.in/quantum-safe-ecosystem-in-india)
- [PQShield’s summary of the milestones](https://pqshield.com/?p=10381)
- [Observer Research Foundation’s critique](https://www.orfonline.org/expert-speak/india-s-post-quantum-cryptography-migration-roadmap)` },
  { id: 'your-first-two-years', title: 'Ninety days to start, two years to show for it', standfirst: 'A migration plan that fits on one page, built around the question most organisations cannot answer: where is our cryptography?', section: 'ready', kind: 'Article', placement: 'pick', cover: ['key', 'teal'], tags: ['Migration', 'Cryptographic inventory', 'Planning'], body: `Post-quantum migration has a reputation as a decade-long programme. Parts of it are. The beginning is not, and the beginning is where most organisations are stuck.

## Days 0 to 90: mobilise

Name one accountable executive. Agree the scope. Write down which data must stay secret beyond 2035. Tell the board in one page what is at stake and what you do not yet know.

## Months 3 to 6: discover

Build the inventory. For every system, record where cryptography is used, which algorithms, what data it protects, who owns it, and what makes it hard to change. Start with what faces the internet, then core applications, then vendors.

## Months 6 to 12: assess and plan

Rank systems by two things: how long the data must stay secret, and how long the system takes to change. Long on both goes first. Fold the work into upgrades already in the budget wherever you can.

## Months 12 to 24: pilot and move

Run hybrid key exchange, which pairs a classical algorithm with a post-quantum one, on a real but contained service. Measure handshake size, latency and what breaks. Then widen it.

## Always: govern

Put post-quantum support in every contract and renewal. Track how much of the estate is covered. Rehearse swapping an algorithm, because this will not be the last time you do it.

!! **Discovery before procurement.** Buying a quantum-safe product before you have the inventory is buying a lock before you have counted the doors.

### Sources

- The phases follow the action agenda in our [Quantum Risk Readiness Survey report](${REPORT}).
- [NIST NCCoE, Migration to Post-Quantum Cryptography](https://www.nccoe.nist.gov/crypto-agility-considerations-migrating-post-quantum-cryptographic-algorithms)` },
  { id: 'everyone-knows-the-word', title: 'Everyone knows the word. Few have the list.', standfirst: 'India’s first Quantum Risk Readiness Survey finds concern running well ahead of action, and the biggest gap in the least glamorous place.', section: 'research', kind: 'Article', placement: 'pick', cover: ['bars', 'pale'], tags: ['Survey', 'Cryptographic inventory', 'India'], body: `Ask security and business leaders about Q-Day and most will know what you mean. Ask them for a list of every place their organisation uses RSA and the room goes quiet.

That is the shape of the results in India’s first Quantum Risk Readiness Survey, which QDayReady published in November 2026.

{{survey}}

## Urgency outruns concern

Respondents put their concern at 71.84 out of 100, and the urgency of starting now at 77.45. People who are not sure how bad it will be are still fairly sure they should have begun.

Strategy lags both. Just under half are planning, 31 per cent have a strategy, and 22 per cent say they are not prepared at all.

## The missing list

Only 13 per cent have a complete cryptographic inventory. Another 41 per cent have a partial one, and 28 per cent have none. This is the finding that matters most, because nothing else can be done well without it. You cannot rank, budget for or replace what you have not found.

>> You cannot rank, budget for or replace what you have not found.

## People, too

Thirty-eight per cent report no training on the subject, and 19 per cent report extensive training. Knowledge appears to sit with a few specialists.

## How far to trust it

The survey had 32 responses to most questions, and technology and telecom firms were the largest group. It was descriptive, not an audit, and answers were self-reported. Treat it as a well-aimed torch, not a census.

[Read the full report as a PDF](${REPORT})` },
  { id: 'five-names-worth-learning', title: 'Five names worth learning before your next vendor call', standfirst: 'ML-KEM, ML-DSA, SLH-DSA, FN-DSA and HQC. What each one does, and which one you will meet first.', section: 'policy', kind: 'Explainer', placement: 'pick', cover: ['lattice', 'ink'], tags: ['NIST', 'ML-KEM', 'Standards'], body: `Post-quantum cryptography is ordinary software that runs on ordinary computers. What is new is the mathematics underneath, chosen because nobody knows how to attack it efficiently, with or without a quantum machine.

## The first three

In August 2024 the US standards body NIST finalised three.

- **ML-KEM (FIPS 203)** agrees a secret key between two parties. It replaces the job done today by RSA and elliptic-curve key exchange. This is the one you will meet first.
- **ML-DSA (FIPS 204)** signs things: certificates, documents, software.
- **SLH-DSA (FIPS 205)** also signs, using only hash functions. It is bulkier and slower, and valued because its security rests on older, simpler ideas.

## The next two

- **FN-DSA**, based on the Falcon scheme, offers smaller signatures and is harder to implement safely. NIST selected it for a further standard.
- **HQC** was chosen in March 2025 as a backup to ML-KEM. It rests on error-correcting codes and not on lattices, so a surprise in one family would not take down both.

## What to ask a vendor

1. Which of these do you support, in which version, and is it on by default?
2. Do you run them in hybrid mode with a classical algorithm?
3. If one had to be replaced, could you change it by configuration, or would it take a new release?

The third answer tells you the most.

### Sources

- [NIST Post-Quantum Cryptography project](https://csrc.nist.gov/projects/post-quantum-cryptography)` },
  { id: 'when-quantum-meets-ai', title: 'When quantum meets AI, watch the plumbing', standfirst: 'AI is already helping to build better Quantum Computers. The reverse is mostly a promise.', section: 'ai', kind: 'Article', placement: 'pick', cover: ['wave', 'ink'], tags: ['Artificial intelligence', 'Error correction'], body: `Put two of the decade’s biggest technologies in one sentence and the claims grow quickly. It helps to split the subject by direction.

## AI for quantum: happening now

Quantum hardware is noisy and fiddly, and that suits machine learning. Models help to calibrate devices, decode errors as they occur, and search for shorter circuits. This is quiet, unglamorous work, and it affects the Q-Day timeline because better error correction means fewer qubits.

## Quantum for AI: be patient

The hope is that quantum machines will speed up training, optimisation or sampling. There are interesting results on small or specially built problems. There is no broad, demonstrated speed-up for the models people use every day, and loading large classical datasets into a quantum machine is a serious bottleneck of its own.

>> Ask which direction the claim runs. Then ask what it was compared with.

## AI for attackers: also now

The more immediate meeting point is security. AI tools shorten the time from a published flaw to a working exploit. That does not break encryption, but it makes stealing encrypted data easier, and stolen data is what harvest now, decrypt later feeds on.

## Reading the next headline

When a story says a quantum system solved in minutes what would take a supercomputer millions of years, look for three things: the name of the problem, the paper, and the best classical method it was compared with. If any is missing, enjoy the story and leave it out of the business case.

### Further reading

- [QdayReady newsletter, volume 9, on quantum and AI](${V9})
- [Quantum Economic Development Consortium](https://quantumconsortium.org/)` },
  { id: 'eight-pilots-read-carefully', title: 'Eight pilots, read with a pencil', standfirst: 'Banks, airlines, drug makers and retailers are all testing quantum methods. What have they shown so far?', section: 'industry', kind: 'Article', placement: 'pick', cover: ['circuit', 'teal'], tags: ['Use cases', 'Optimisation', 'Finance'], body: `Volume 7 of the QdayReady newsletter collected use cases from across industry. They are worth a second look, with a pencil for the margins.

## The list

- **JPMorgan Chase and D-Wave:** portfolio optimisation.
- **DHL and Terra Quantum:** last-mile delivery routes.
- **Airbus:** simulating composite materials.
- **Roche and Quantum Motion:** molecular simulation for Alzheimer’s research.
- **Walmart:** seasonal demand forecasting.
- **Quantum Brilliance and Genomics England:** DNA sequence matching.
- **ICICI Bank and Fortytwo Labs:** quantum-resistant digital identity.
- **MeitY and QNu Labs:** quantum key distribution pilots in India.

## Three kinds of project

The last two are about security, and use products you can buy. They are the nearest to everyday value. The optimisation projects mostly use annealers or quantum-inspired software, where the honest question is whether a well-tuned classical solver would do as well. The simulation projects aim at what Quantum Computers should eventually do best, and are the furthest from production.

## Questions for the margin

1. Was it run on quantum hardware, or on classical hardware with quantum-inspired methods?
2. What was the baseline, and who tuned it?
3. Is there a paper, or only a press release?
4. Is it still running?

Several figures quoted for these projects come from company announcements, so we have left the percentages out until we can trace them to a published result.

### Source

- [QdayReady newsletter, volume 7](${V7})` },
  { id: 'what-q-day-is-and-isnt', title: 'What Q-Day is, and what it isn’t', standfirst: 'It is the day a Quantum Computer can break the public-key encryption we rely on. It will probably not be announced.', section: 'primer', kind: 'Explainer', cover: ['fringe', 'red'], tags: ['Q-Day', 'Basics'], body: `Q-Day is shorthand for the moment a Quantum Computer becomes powerful and reliable enough to break the public-key cryptography in wide use, chiefly RSA and elliptic curves.

## What would break

Public-key cryptography does two jobs. It lets strangers agree on a secret key, and it proves identity through signatures. Web connections, VPNs, banking apps, software updates and digital identity all depend on it.

## What would not

Symmetric encryption such as AES would survive, with larger keys for comfort. Passwords, backups and firewalls would not suddenly fail. The internet would not switch off.

## Will we know?

Possibly not. A company might publish the result. A government might not. The honest way to treat Q-Day is as a date you will learn about late.

>> Treat Q-Day as a date you will learn about late.

## So when?

Estimates run from around 2030 to several decades away. The spread is real, and it is not a reason for delay, because the date that matters is earlier: Q-Day minus the time your migration takes, minus the years your data must stay secret.` },
  { id: 'a-qubit-is-not-a-faster-bit', title: 'A qubit is not a faster bit', standfirst: 'Superposition, entanglement and interference, without the myth that Quantum Computers try every answer at once.', section: 'primer', kind: 'Explainer', cover: ['bloch', 'pale'], tags: ['Qubits', 'Basics'], body: `A bit is a switch, on or off. A qubit is better pictured as an arrow that can point anywhere on a sphere. Straight up is 0, straight down is 1, and every other direction is a blend of the two.

## Superposition

That blend is superposition. It is tempting to say the qubit is both at once and so the machine tries every answer together. The catch is measurement: look at the qubit and you get a plain 0 or 1, and the blend is gone.

## Entanglement

Qubits can share a state, so that measuring one tells you something about the other however far apart they are. It cannot be used to send a message faster than light. It does let a group of qubits hold patterns no set of ordinary bits could describe efficiently.

## Interference

This is where the work gets done. A quantum algorithm steers the blend so that paths to wrong answers cancel out and paths to right ones add up, like ripples meeting on a pond. Then it measures.

>> The skill is in making the wrong answers cancel.

## Why so few algorithms

We only know how to arrange that cancellation for certain problems. Factoring large numbers is one, which is bad luck for RSA. Most everyday computing is not, which is why nobody will be running a spreadsheet on one.

## Why so many qubits

Real qubits are fragile and pick up errors constantly. Error correction spreads one dependable logical qubit across many physical ones. When you read about thousands of qubits, ask which kind.` },
  { id: 'shor-grover-and-the-size-of-the-problem', title: 'Shor, Grover and why one matters more', standfirst: 'Two algorithms from the 1990s define the quantum threat. They are not equally dangerous.', section: 'primer', kind: 'Explainer', cover: ['key', 'cream'], tags: ['Shor’s algorithm', 'Grover’s algorithm', 'AES'], body: `## Shor, 1994

Peter Shor showed that a Quantum Computer could factor large numbers and solve discrete logarithms efficiently. RSA rests on the first being hard, elliptic curves on the second. A large enough machine would not weaken them. It would end them, and longer keys would only buy a little time.

## Grover, 1996

Lov Grover found a faster way to search. Applied to a symmetric cipher, it takes the square root of the number of guesses, so a 128-bit key offers something like 64 bits of resistance on paper.

On paper is the important part. Grover’s steps must run one after another and split poorly across many machines, so a real attack on AES-128 would still be extraordinarily expensive. Moving to AES-256 removes the doubt.

## What it means for you

- **Replace:** RSA, Diffie-Hellman and elliptic-curve key exchange and signatures.
- **Strengthen:** AES-128 to AES-256 where data is long-lived.
- **Keep:** modern hash functions at sensible sizes.

If you only have the budget to worry about one, worry about Shor.` },
  { id: 'pqc-or-qkd', title: 'PQC or QKD? Usually the first', standfirst: 'One is new mathematics in software. The other is physics over fibre. They solve different problems at very different prices.', section: 'primer', kind: 'Explainer', cover: ['wave', 'teal'], tags: ['PQC', 'QKD', 'Quantum communications'], body: `**Post-quantum cryptography** swaps today’s vulnerable algorithms for new ones. It is software. It works over any network, on most devices, and can arrive in an update.

**Quantum key distribution** sends keys as quantum states of light. Anyone who listens in disturbs them, and the two ends can tell. It needs special hardware, dedicated or carefully shared fibre or a satellite link, and trusted points along long routes.

## Where each fits

For websites, apps, payments, email, cloud and anything mobile, PQC is the only practical answer. QKD suits a small number of fixed, high-value links, such as two data centres or a defence network, as an extra layer.

## The part that gets left out

QKD protects the key in transit. It does not prove who is at the other end, so it still needs authentication, which in a quantum-safe design usually means PQC anyway. Security agencies in several countries advise PQC first for that reason.

>> QKD still needs to know who is at the other end.

## If someone offers you “unhackable”

Ask what happens at the trusted nodes, how the devices authenticate each other, and who has tested the implementation. The physics may be perfect. The box it comes in is a product like any other.` },
  { id: 'the-best-clocks-ever-made', title: 'The best clocks ever made, and who needs them', standfirst: 'Quantum clocks will not break anything. They may matter to your network sooner than Quantum Computers do.', section: 'primer', kind: 'Explainer', cover: ['clock', 'ink'], tags: ['Quantum clocks', 'Sensing', 'Telecom'], body: `Every atom of a given kind ticks alike. Shine the right light on it and it responds at one exact frequency. Count those cycles and you have a clock with nothing in it to wear out.

Atomic clocks have run satellite navigation for decades. The newer optical kind count far faster ticks, and the best would drift by about a second over the age of the universe.

## Who needs it

- **Telecom networks** depend on tight synchronisation between towers.
- **Power grids** compare timing across long distances to spot faults.
- **Trading venues** must stamp orders in a provable sequence.
- **Navigation** is, underneath, a timing problem. A good local clock keeps you on course when satellite signals are jammed.

## The resilience angle

Many organisations take their time from satellites without ever having decided to. A signal that can be jammed or spoofed is a quiet single point of failure. Asking where your time comes from is a good afternoon’s work, and needs no quantum budget at all.` },
  { id: 'five-questions-for-the-board', title: 'Five questions a board can ask on Monday', standfirst: 'No physics needed. Each has an answer that is either ready or revealing.', section: 'ready', kind: 'Blog', cover: ['bars', 'red'], tags: ['Board', 'Governance'], body: `Boards do not need to understand superposition. They need to know whether somebody is in charge. These five questions do that job.

1. **Which of our secrets must still be secret in 2036?** If nobody can answer, start there.
2. **Do we have a list of where we use vulnerable cryptography, and how complete is it?** “Partial” is an honest answer. “Yes” deserves a follow-up.
3. **Who owns this?** One name, not a committee.
4. **Which suppliers could hold us up?** Your migration can only be as fast as your slowest critical vendor.
5. **What are we renewing in the next two years that should be quantum-safe when it arrives?** This is the cheapest moment to act, and it passes.

You do not need all five answered in one meeting. You need them in the minutes, with a date beside each.` },
  { id: 'count-the-doors-first', title: 'Count the doors before you buy the locks', standfirst: 'The dullest document in security is about to become the most useful.', section: 'ready', kind: 'Blog', cover: ['lattice', 'cream'], tags: ['Cryptographic inventory', 'CBOM'], body: `There is a temptation, on discovering a new risk, to buy something. It feels like progress. With post-quantum migration it is usually the wrong first move.

Cryptography is rarely in one place. It is in the load balancer, the payment library, the badge reader, the backup tool, the supplier’s API and a script somebody wrote in 2014. Much of it was never chosen. It came with something else.

A cryptographic inventory, sometimes called a cryptographic bill of materials or CBOM, writes all that down: what, where, which algorithm, protecting which data, owned by whom.

It does not have to be perfect to be useful. Scan what faces the internet this week. Ask your ten most important vendors for theirs. Add a line to the change process so that new systems arrive already listed.

>> A list that is 60 per cent complete beats a strategy that is 100 per cent slides.

Then go shopping.` },
  { id: 'quantum-for-people-who-dont-do-physics', title: 'Quantum for people who don’t do physics', standfirst: 'You can make good decisions about this subject without a single equation. Here is what to hold on to.', section: 'primer', kind: 'Blog', cover: ['fringe', 'pale'], tags: ['Learning', 'Basics'], body: `People often apologise before asking me about quantum, as if there were an entrance exam. That line opens a hundred conversations on this subject, and it shouldn’t.

You drive without explaining combustion. You can govern, buy, teach and vote on quantum technology with four plain ideas.

- **It is specialised.** Quantum Computers will be superb at a few problems and useless at most.
- **It threatens one kind of cryptography.** The kind that lets strangers trust each other online.
- **The fix is mostly software.** It exists, it is standardised, and it takes years to roll out.
- **The clock depends on you.** How long you need secrets, and how slowly you change, matter as much as any laboratory’s progress.

If a speaker loses you, ask which of those four they are talking about. It is a surprisingly good filter for speakers, too.`.replace('People often apologise before asking me about quantum, as if there were an entrance exam. That line opens a hundred conversations on this subject, and it shouldn’t.', 'People tend to apologise before asking about quantum, as if there were an entrance exam. There isn’t one.') }
];
const base = Date.parse('2026-12-25T13:00:00Z'), seed = { articles: {}, sections: {}, issues: {}, site: {}, comments: {} };
S.forEach(([id, name, blurb], i) => seed.sections[id] = { name, blurb, order: i + 1 });
A.forEach((a, i) => { const { id, cover, ...r } = a, t = new Date(base - i * 6e4).toISOString(); seed.articles[id] = { placement: '', author: 'QDayReady Desk', allowComments: true, ...r, cover: { art: cover[0], ink: cover[1], seed: i * 7 }, status: 'published', publishedAt: t, updatedAt: t }; });
[
  ['Quantum + AI', 9, 'January–February 2026', 'Quantum-AI fusion and the coming cyber storm', 'Applications, the QED-C report and machine learning.', V9, 'wave', 'ink'],
  ['PQC and the DPDP Act', 8, 'November–December 2025', 'Why PQC migration belongs in DPDP compliance', 'Data protection rules, Indian startups and new processors.', '', 'key', 'teal'],
  ['Use cases', 7, 'October–November 2025', 'Why quantum use cases matter', 'Eight stories from finance, logistics, pharma, aerospace and retail.', V7, 'circuit', 'cream'],
  ['Quantum money', 6, 'September–October 2025', 'Quantum money: the debit card you cannot fake', 'A special edition on quantum money and finance.', '', 'fringe', 'red'],
  ['HNDL', 5, 'August–September 2025', 'Harvest now, decrypt later gains traction', 'Data hoarding, India’s quantum startups and industry targets for 2029.', '', 'orbit', 'ink'],
  ['SEBI', 4, 'July–August 2025', 'SEBI and quantum-safe cryptography', 'Market regulation, 6G, photonics and CERT-In guidance.', '', 'lattice', 'teal'],
  ['Q-Day looms', 3, 'June–July 2025', 'Q-Day looms', 'Google’s lower qubit estimate, investment and PCI DSS.', '', 'clock', 'red'],
  ['Quantum era', '', 'May–June 2025', 'Has the quantum era begun?', 'Big-tech announcements, Amaravati’s Quantum Valley and Japan’s 256-qubit machine.', 'https://www.qdayready.com/_files/ugd/d42c67_003ffb2f68b442969642149432f680ff.pdf', 'fridge', 'pale'],
  ['World Quantum Day', '', 'March–April 2025', 'World Quantum Day', 'The first issue: hybrid systems, topological qubits and the launch of QDayReady.', 'https://www.qdayready.com/_files/ugd/d42c67_e3f66f7abb35445bbb6818da751c32ac.pdf', 'bloch', 'cream']
].forEach(([, vol, period, lead, summary, url, art, ink], i) => seed.issues['issue-' + (9 - i)] = { vol: String(vol), period, lead, summary, url, art, ink, order: 9 - i });
seed.site.settings = {
  tagline: 'Quantum information, ideas, insights and impact', edition: '', notice: 'Preview edition: the launch articles are awaiting the editor’s review.',
  footer: 'An awareness and knowledge platform on Quantum Computing and Q-Day, for leaders, professionals, policymakers and students.',
  archive: 'https://www.linkedin.com/newsletters/qdayready-newsletter-7318925423516483587/', emails: ['ajaysingh@becyberstrong.com', 'editor.qdayready@gmail.com'],
  policy: 'Disagree with the argument, not the person. No advertising, no private information about others. Editors may decline comments that break these rules.',
  about: `Quantum Computing is hard to follow and easy to exaggerate. QDayReady exists to close that gap: what the technology is, what it threatens, and what to do in time.

The site is edited by Prof. Ajay Singh. It is written for people who have to make decisions about quantum risk, and for people who are simply curious. No physics is assumed.

## What you’ll find here

- **Threats and policy**, with sources you can check.
- **Get ready**, with steps small enough to start.
- **The primer**, for anyone meeting the subject for the first time.
- **The newsletter**, published since the spring of 2025.
- **Research**, including India’s first [Quantum Risk Readiness Survey](${REPORT}).

## How we work

Estimates are labelled as estimates. Company claims are described as claims. When we get something wrong, we correct it and say so. If you spot an error, please [tell us](#contact).`,
  library: [
    ['NIST post-quantum cryptography project', 'ML-KEM, ML-DSA and SLH-DSA', 'The standards themselves, and what is coming next.', 'https://csrc.nist.gov/projects/post-quantum-cryptography'],
    ['NIST NCCoE migration guidance', 'Practical migration', 'How to find vulnerable systems and phase the change.', 'https://www.nccoe.nist.gov/'],
    ['UK National Cyber Security Centre', 'Timelines to 2035', 'Target dates that make a useful benchmark.', 'https://www.ncsc.gov.uk/'],
    ['Cloud Security Alliance', 'Enterprise readiness', 'Home of the Q-Day clock and quantum-safe working group.', 'https://cloudsecurityalliance.org/'],
    ['McKinsey on quantum security', 'The leadership view', 'Frames migration as a management priority.', 'https://www.mckinsey.com/'],
    ['PostQuantum', 'Analysis and explainers', 'Close reading of new papers and national roadmaps.', 'https://postquantum.com/'],
    ['Global Risk Institute', 'Quantum threat timeline', 'A yearly survey of experts on when Q-Day may arrive.', 'https://globalriskinstitute.org/'],
    ['US National Security Agency', 'Government guidance', 'Recommendations and FAQs on adopting new algorithms.', 'https://www.nsa.gov/'],
    ['India’s Department of Science and Technology', 'National roadmap', 'The task force report on a quantum-safe ecosystem.', 'https://dst.gov.in/quantum-safe-ecosystem-in-india']
  ].map(([name, focus, why, url]) => ({ name, focus, why, url }))
};
const out = path.join(__dirname, '../public/seed.json'); fs.writeFileSync(out, JSON.stringify(seed, null, 1));
const docs = process.argv[2]; if (docs) { fs.mkdirSync(docs, { recursive: true }); for (const c in seed) for (const id in seed[c]) fs.writeFileSync(path.join(docs, `${c}__${id}.json`), JSON.stringify(seed[c][id])); }
console.log(A.length, 'stories');
