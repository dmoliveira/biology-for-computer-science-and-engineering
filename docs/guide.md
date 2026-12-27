# 🌿 Studying and teaching with LifeStack

The first question is simple enough to put on a whiteboard. A fern on a desk looks stationary. A flame jumps from side to side. Which is alive, and what could you measure to support your answer?

Start with [the opening lesson](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lesson/life-1). Sketch a detector, write down a case where it fails and add one new observation. Revisit that sketch in [the last imaging lesson](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lesson/imaging-6). You will now have a way to describe which observations your detector missed.

## Find a starting point

Choose a [study path](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#plan). The path controls the next lesson and the default pool in Practice. You can move between paths with the same notes and progress.

| Starting interest | A first investigation | Later question |
| --- | --- | --- |
| New to biology | [Choose one cell structure](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#atlas/cell) and explain its job to a classmate. | Which properties would you lose by describing the whole cell as a single compartment? |
| Computer science | [Balance a water budget](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#code/life) with a three-input function. | When can [graph reachability](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#code/ecology) give a correct answer to the wrong biological question? |
| Engineering | [Change the angle of a muscle pull](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/lever) at constant load. | Can a smaller integration step change your conclusion about [feedback stability](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/euler)? |
| Ecology and data | [Select two measurements from the penguin survey](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/penguins). Count the complete pairs. | Would a different mixture of species alter the pattern? Which comparisons are missing? |

In a lesson, read the question on **Open the lab** and write a prediction. The link sets up the starting comparison. Change one control, record a result with units, then open **Check your reasoning**. For example, in [water across a membrane](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/osmosis/cells-4), keep the solute terms fixed and vary the pressure. Find the point where the direction changes. Use the table to explain how two different solute terms can give the same water potential.

You can begin with a pencil. To follow the numerical work, be comfortable dividing quantities, reading axes and substituting numbers into a formula. The [code exercises](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#code) are optional. Their introductory example shows how to write and run a function.

### Practice a method before the lesson

Open [the math toolkit](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#math) for a short explanation, diagram and worked example. Try [the two coverage questions](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#math/percent/2) in positions 2 and 3. One asks for a change in percentage points and the other asks for a relative change. The given measurements are identical. Write down the reference value for each question before calculating.

Each set contains four rounds of three scenarios. Repeat the method with new inputs in another round. **Get a hint** gives a first step. **Show steps** leaves an unsolved problem marked for another attempt. A check means you have solved it at least once. Repeating a question never increases the number of distinct problems solved. Use the link icon to give everyone the same inputs. The link omits your answers and history.

## See whether an idea travels

An answer can become familiar before the mechanism is clear. After teaching [diffusion](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lesson/cells-3), close the lesson and ask for a prediction about traffic between two rooms. If 43 people walk in each direction, how many crossings did the counters register? How much did each room’s population change? Try [A busy equilibrium](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#scenario/cells-3). Use the response to distinguish total traffic from net change, then invite a student to invent a different example with the same property.

The [scenario library](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#scenarios) includes a new question for every lesson. The answer order changes. Read the feedback for your choice, then compare all three explanations after solving it. **Independent** records a first-choice success on a visit. A student can practice again immediately, so use these counts to plan review and ask for a fresh explanation when assessing learning.

## A complete first week

| Session | What to do | Keep as evidence |
| --- | --- | --- |
| Observe | Read the opening lesson, follow one source and sketch the fern, flame and a dormant seed. | A list of observations separated from your inferences. |
| Explain | Close the page. Explain a cell boundary from memory. Reopen the [animal cell](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#atlas/cell) and account for one difference between the illustration and your sketch. | One correction to the sketch. |
| Test | Answer the concept check and the detector problem. Write your answer to the open exercise before expanding the worked response. | A false positive, a false negative and a reason both could occur. |
| Connect | Open the [first project](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#project/life). Draw the boundary of the whole plant, then the boundary of a single leaf. | A transfer that appears only when you change scale. |
| Revisit | Open [My progress](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#progress). Review any due questions and back up the work. | A short note on what you could now explain without help. |

### A worked numerical example

The roots take in 12 mL over an hour, 9 mL move into the leaves and 8 mL leave as vapor. Assume nothing else enters or leaves. The root and stem compartment gains 12 − 9 = 3 mL. The leaves gain 9 − 8 = 1 mL. The plant gains 4 mL overall.

Change the internal transfer to 5 mL while keeping the two external amounts fixed. The root and stem compartment now gains 7 mL while the leaves lose 3 mL. The whole plant still gains 4 mL. This is possible only if the leaves had enough water at the start. Make that assumption explicit in a report. Test both rows in [the editor](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#code/life).

## A 14-week course block

For a spatial exercise in term two, open the [3D cell](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#cell). Before starting the [secretion tour](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#cell/route), have students draw a line showing where a soluble protein might go. For each stop, label whether the protein is in the cytosol, inside a membrane-bound compartment or outside the cell. At the final step, trace which membrane surface now faces the exterior. Discuss why the exported protein never has to cross the vesicle membrane. The [illustrated route](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#cell/route?view=2d) marks each stop on the cell. For a paired exercise, ask one student to locate the two carriers on the illustration and another to explain their different destinations in 3D. The two drawings are schematic. Compare the sequence of compartments, since their positions and colors can differ.

Allocate weeks 1–7 to one module and weeks 8–14 to the other. The first five weeks of each module cover one lesson each. For week six combine the synthesis lesson, a linked reading and one lab. Week seven is for a project, peer review and revision. The elective adds a third perspective. The plan is a suggested study rhythm, with independent reading and project time, and carries no academic credit.

| Term | Teach the main pair around this question | End-of-term evidence |
| --- | --- | --- |
| 1 | How does a boundary change the accounting for water and dissolved matter? | [Two annotated water balances](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#case/1) |
| 2 | Which features can and cannot be inferred from a sequence of cell images? | [Two plausible lineage trees](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#case/2) |
| 3 | What does a limited energy budget do to a signal? | [A sensor design and a counterexample](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#case/3) |
| 4 | How can a change in who was sampled alter a conclusion? | [A corrected headline supported by four group means](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#case/4) |
| 5 | Which connections survive uncertainty in the coordinates? | [Three graphs and a measurement priority](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#case/5) |
| 6 | Which errors arise in an organism model and which arise in its measurement? | [An evaluation on held-out data](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#case/6) |
| 7 | Can a light reading alone account for RNA and protein signals? | [A time series with a delayed peak](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#case/7) |
| 8 | Does a single behavioral observation change the preferred tree? | [Two competing splits and a sensitivity check](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#case/8) |

Use the **Weekly plan CSV** on the study plan to make a spreadsheet for your chosen modules. Each row has a module-week number and links to the lesson or project and a related activity. Schedule electives separately if time is limited.

## A 25-minute workshop

Each lab has a [workshop](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#workshops). Choose the relevant link on the lesson page or in the weekly CSV. Use a device for each pair or print the matching page in the [student book](../public/output/pdf/lifestack-investigations.pdf). Its QR code opens the workshop. For a session without connectivity, download the offline course on each device beforehand. For a paper-only class, also print the two panels from the [teaching notes](../public/output/pdf/lifestack-teaching-notes.pdf) and cover the explanation.

Try [The endpoint hides a cycle](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#workshop/feedback). This works well after [delays and oscillation](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lesson/systems-4).

| Time | What students do | What to ask |
| --- | --- | --- |
| 0–4 min | Predict in writing before opening either trial. | Which setting changes and which stays fixed? |
| 4–13 min | One student opens trial A and the other reads the table. Swap roles for B. | Which ticks could you compare if the final errors are identical? |
| 13–20 min | Draw both traces, mark zeros and write a claim supported by two readings. | After a zero, does the error stay there? |
| 20–25 min | Run the additional test. Read the teaching notes and revise the claim. | What does the comparison depend on besides the delay? |

A useful response to “both controllers work because both ended at zero” is “circle the first zero on each trace and show me the next two readings.” Give credit for identifying what stayed fixed, using actual observations and describing a limit of the model. A student can mark a workshop complete independently. The checkmark is a record of participation.

**Sharing.** Choose **Copy public link** to send the activity alone. Choose **Download my responses** to save one Markdown report, then read it before handing it in. On a shared computer, use separate browser profiles. The next person using the same profile can see the stored responses.

## A 50-minute classroom session

Use [Sampling and stripes](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/sampling). The film, lab and code each present a different representation of the same problem.

1. **0–5 minutes.** Draw four bright stripes and place four sensors. Ask for two predictions before displaying any readings.
2. **5–12 minutes.** Play [The invisible stripes](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/stripe) with captions. Pause before the explanation. Ask which two scenes might give a matching sensor record.
3. **12–25 minutes.** In pairs, use four cycles, zero phase and four sensors. Save that trial. Try eight sensors at 0° and again at 90°. Keep the first prediction and the observations side by side.
4. **25–35 minutes.** In [the contrast exercise](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#code/senses), identify the phase unit. Explain why the 90° slider setting becomes π/2 in the function. Compare the four tests with the readings.
5. **35–45 minutes.** Give each group a 32-unit budget in [the artificial retina case](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#case/3). Ask for one design that stays within the budget on all its test scenes.
6. **45–50 minutes.** Ask each person to name a condition the class did not test. Revisit these limits next week.

## What counts as a good report?

Each [project](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#projects) has a four-part rubric. Score each dimension from 0 to 2 with a reason. A 2 means someone else can check the evidence. A 1 means evidence is incomplete. A 0 means it is absent. Use these examples when comparing submissions.

| Dimension | Evidence worth two points | A useful peer question |
| --- | --- | --- |
| Biological reasoning | Connects the result to a specific mechanism and gives a boundary of the analogy. | Which part of the living system does this rule leave out? |
| Computation | Shows input, units and an independently calculated case. | What happens at a limiting value? |
| Interpretation | Compares a prediction with a result and a competing explanation. | What observation would change your answer? |
| Reproduction | Includes settings or a replay link, source, labeled output and enough steps to repeat the comparison. | Could I recreate this number from the report alone? |

Ask a peer to try a replay link and compare one row of the exported CSV with the result shown in the lab. Retain the original answer when you revise.

## A 40-minute investigation with real data

Show [Where to draw the line](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/iris) and pause before the cutoff moves. Have students predict what happens to the two error counts. Give each pair the [iris measurements](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/iris) or [the CSV](../public/data/iris.csv). One student chooses a rule, the other audits its mistakes. Start with virginica as the target and petal length as the measurement. Have both students write down which mistake matters most before seeing the results.

| Time | Question | Evidence to collect |
| --- | --- | --- |
| 0–8 min | What counts as a hit? | A petal at least 5 cm long is flagged. A hit is a flagged virginica. Count the 50 target flowers and the 100 others. |
| 8–18 min | What is the cost of moving the cutoff to 5.5 cm? | At 5 cm the rule finds 44 of 50 and flags two others. At 5.5 cm it finds 28 and flags no others. Identify the three target flowers sitting exactly on the new line. |
| 18–28 min | What does the rule cost if missing a target counts twice as much as a false alarm? | At 5 cm the cost is 2 × 6 + 2 = 14. At 5.5 cm it is 2 × 22 + 0 = 44. A different cost rule can change which threshold the pair chooses. |
| 28–40 min | Where would you test the chosen rule next? | Describe how to select new flowers and record errors. Explain how the observed species mix affects the fraction of flags that are true hits. |

Ask one pair to defend the lower cutoff and another to defend the higher one. A student who wants to avoid every false alarm in this sample can choose 5.5 cm. A student who prioritizes finding as many targets as possible may choose a lower cutoff. Keep the [dataset citation and version](../public/data/iris.md) with the calculation. The [paired workshop](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#workshop/iris) has a shorter version for class.

## Build a portfolio for peer review

Open [My biology portfolio](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#portfolio) and choose one project from any year. The selection can grow to four. Use the reflection prompt to revisit an assumption from a different subject. Ask for a single question that connects the selected projects.

Suppose a student asks **“When do the same observations fit different stories?”**

| Year | Project | A claim the class can challenge |
| --- | --- | --- |
| 1 | [Reconstruct a lineage](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#project/development) | “One region became two between frames. A division fits, but a change in the image boundary could also explain the split.” |
| 2 | [Compare spike codes](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#project/neural) | “I counted four spikes in each one-second window. Both rates are 4 Hz. My decoder discarded the time between spikes, so it lost the difference between a burst and even spacing.” |
| 3 | [Measure a wing from pixels](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#project/imaging) | “The edge moved when I changed the threshold. I would apply both thresholds to the original cell images before committing to a branch in the tree.” |
| 4 | [Test a four-species tree](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#project/phylogeny) | “Removing one uncertain character gives two trees with the same score. I would show both and check how the uncertain feature was measured.” |

Ask the reviewer to reproduce one calculation, name one rival explanation and suggest a measurement that would distinguish it. Have the author revise a sentence in response. A recorded model trial can be attached using **Replay link**. The portfolio holds a copy of its settings. To remove that link, choose **No replay** in the editor.

**Review portfolio** shows the projects, your new text, the selected settings and the closing reflection. The closing reflection stays in the export when you switch projects. Check it for details about a project you left out. Expand **Review exact Markdown** to inspect what will be copied or downloaded. The preview address alone opens the reader’s own browser data. Use the reviewed text or printout to share your work.

Changing the selection preserves earlier drafts in this browser, the private journal and the JSON backup. Existing reports, study notes, scores and program source stay separate from the shareable portfolio. LifeStack never posts on your behalf.

## Study records and accessibility

- The dashboard counts distinct problems solved. Repeated practice does not inflate a total. Concept checks enter spaced review and alternate with the related scenario after correct answers. A miss brings the same kind of question back. Application mistakes enter a separate retry queue. Flashcard self-ratings apply to the current practice session.
- Use **Aa** for larger lesson text, focus mode to hide the chapter column, the speed selector for speech, and **/** or **Ctrl/⌘ K** to search. The lab controls work by keyboard. A data table accompanies every quantitative lab. The atlas supplies a text clue for each identification question.
- Save an individual project report to share selectively. It includes the related lab trials. Check its contents before posting. The full journal and JSON backup may contain private notes. Save these privately.
- A teacher cannot see students’ progress through this site. Students decide what to hand in. A workbook score is a self-assessment. Check a learner’s reasoning in addition to the test results.
- Use the [community page](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#community) for a public outline or share privately using your course’s normal submission process. A public question can include a course or trial link without naming a student.
