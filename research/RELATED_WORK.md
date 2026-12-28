# Related work

Read on 28 December 2026, before writing the report. The first three were read in full (main text, not every appendix). For the fourth, only the abstract was read. The summaries are in our own words.

## 1. What Gets Lost in a Handoff?

Zheng, Li, Zuccon and Koopman, December 2026. https://arxiv.org/abs/2612.16320

- AI agents summarised 200 research papers. Some summaries were written with one question in mind, others with none.
- A summary written for one question answered that question better and other questions worse. More words did not close the gap.
- The gap stayed through five handoffs in a row, tested on 50 papers.
- **What it means for us:** this is close to the cost of our fact list. Pointing an AI at some facts can push others out. We did not discover this trade-off.

## 2. Facts Without Rules

Wang, Goyal, Chandrasekharan and Sundaram, August 2026. https://arxiv.org/abs/2608.29028

- When AI agents wrote very short handoff notes (25 words), working facts such as times, names and decisions almost always survived. Phrases that limited how a fact may be used, such as who may see it, were often dropped.
- Between 25% and 39% of those limits were missing at 25 words, across three models. A larger model showed the same pattern.
- They tested one reason, that AI treats the limits as background, and their data did not support it.
- **What it means for us:** this is the closest match to the Clean Note Trap. A note can keep the working facts and quietly lose the part that protects someone. In their test, times were among the facts that survived. In our first test, the promised date was the one Gemini lost most. Our follow-up test did not confirm that as a rule. We must not claim to know why.

## 3. Agents Cannot Hand Over What They Have Not Yet Understood

Liu, November 2026. https://arxiv.org/abs/2611.18642

- AI agents played small puzzle worlds and passed on what they learned in 300-character notes. All six models did worse with notes than with their full history.
- On the hardest worlds, the biggest cause was writing each note only from the note before. For the two strongest models, letting the writer see the original record won back 44% to 83% of the loss. Changing only the instructions did little.
- **What it means for us:** passing on the original message may be a better fix than a list. We tested that on 29 December, and attaching the original did not clearly help our small model (`research/FINDINGS.md`). Our list is different from changing the instructions, because it carries the facts themselves.

## 4. Compress the Context, Keep the Commitments (abstract only)

Trukhina and Vashkelis, May 2026. https://arxiv.org/abs/2605.17304

- Proposes a format that lists what must survive when a chat is shortened, and a way to check it.
- **What it means for us:** the idea of carrying key facts in a checked list already exists.

## Added on 29 December, for the paper

We opened each page below on 29 December. We read only the abstracts, except number 7, where we also read the results section.

**5. LLM as a Broken Telephone.** Mohamed, Geng, Vazirgiannis and Shang, ACL 2025. https://arxiv.org/abs/2502.20258. They used repeated translation. Errors build up when a model keeps working on its own output. They say careful prompts can reduce this but not avoid it.

**6. The serial reproduction of an urban myth.** Ost, Udell, Dear, Zinken, Blank and Costall, Memory, 2022. https://doi.org/10.1080/09658211.2022.2059514. People passed on two stories through five retellings. Read through Europe PMC.

**7. Spot the BlindSpots.** Mayilvaghanan, Gupta and Kumar, 2025. https://arxiv.org/abs/2508.13124. Twenty models summarised 2,500 real contact centre calls. Named details, which include dates, identifiers and money, were covered least of all the kinds of content they measured. Their table and their text give different percentages for this, so we do not quote a number. They tested one summary for each call, not a chain.

**8. Changes in Medical Errors after Implementation of a Handoff Program.** Starmer and others, New England Journal of Medicine, 2014. https://doi.org/10.1056/NEJMsa1405556. Nine hospitals started a handover programme with a fixed checklist, training and observation. Medical errors fell by 23%. It compares before with after, and the checklist was one part of several. Read through Europe PMC.

## What we can and cannot claim

- **Not new:** handoffs lose information, some kinds of facts are lost more than others, and focusing on some facts can cost others.
- **What we add:** a small, open test on everyday customer complaints in English and Hinglish, with people and AI tools side by side, and a plain name for one pattern in it.
- One web search found nobody using the name "Clean Note Trap" for this. That is not proof.
