# PROMPTS.md: AI Usage Log

**SHOWSHIFT · Klymb AI Hackathon 2026 · Problem 3: The Crisis Manager**
**Prompt owner:** Anushka Jha

This log records the prompts I wrote to steer AI models while planning SHOWSHIFT, and the decisions those prompts changed.

## How to read this log

- Prompts are **lightly edited for grammar and clarity**. Their intent and constraints are unchanged.
- Only **my own requests, corrections and supplied requirements** appear as prompts. Long AI-written briefs and explanations are left out, so they are not mistaken for my words.
- Each **Outcome** line is my summary of what the model returned. It is not verbatim output.
- This file records the steering process. It does not certify implementation, testing or deployment.

## At a glance

| | |
|---|---|
| **Models used** | Claude Sonnet 5.5 (high and medium effort settings) · ChatGPT Go |
| **Used for** | Both models were used to plan and build SHOWSHIFT. ChatGPT: concept, branding, build briefs. Claude: judging-criteria review, visual direction |
| **Areas covered** | Product naming and identity · build-brief drafting · checking scope against the judging criteria · map and visual direction |
| **Not delegated** | Product direction, palette decisions, scope cuts, and every correction to the AI's wrong assumptions |

## Where my prompts changed the direction

| # | What the AI first gave me | What I changed | Result |
|---|---|---|---|
| 2, 3, 4 | A muted, minimal palette | Rejected it, asked for bold, then asked for high-end gradients and glass without the usual purple | A deep teal and champagne-gold direction with glass used selectively |
| 7 | A broad product with many features | Told it to add only what the judging criteria reward | Brief reorganised around reliable recovery logic, unseen-case performance, a coherent workflow and a polished deployment |
| 8, 9 | A product centred on one supplied case | Asked how fresh live cases would be scored | Configurable scenario inputs became a requirement |
| 12, 13, 14 | Patch-style fixes and an assumed GitHub connection | Demanded one complete brief that matches the real workspace | A self-contained brief with no remote-repository assumption |

---

## 1. Product concept and identity

### Prompt 1: Product and creative direction
> I want SHOWSHIFT to look unique and work well, not like a typical AI website. 3D interaction could be a strong part of it, but the whole site does not need to be 3D. Use 3D where it adds value, and make sure the 3D and non-3D parts complement each other.
>
> Tell me what we are building. I do not like the name "Festival OS", so change it. Define the workflow, the features we will actually build, and a brand identity board. Go maximalist; I want to experiment with the visual direction.

**Outcome (ChatGPT):** Proposed the name **SHOWSHIFT**, positioned it as a festival crisis-management and recovery platform, and outlined the user journey, core features, technical direction and a maximalist identity, with the 3D environment as the centrepiece beside a practical operations interface.

### Prompt 2: Tone down the first palette
> Everything looks great, but change the colour palette. It is too funky. I want something more minimalist and subtle, but not boring.

**Outcome (ChatGPT):** Moved to a muted, editorial palette with colour reserved for venue states, alerts and recovery paths.

### Prompt 3: Push back toward bold
> No, let us go maximalist. I want the colours to reach the user and really stand out. The palette should be bold and eye-catching.

**Outcome (ChatGPT):** Shifted to a saturated, high-contrast palette and a more expressive editorial identity.

### Prompt 4: Refine to a sophisticated treatment
> Keep the overall direction, but change the palette to sophisticated gradients and glassmorphism. Do not use the usual purple gradient. I want high-end, sophisticated colours.

**Outcome (ChatGPT):** Proposed a **"Midnight Lagoon"** direction: deep teal and petrol, champagne-gold highlights, emerald for recovered states, a restrained alert colour, and glass panels used selectively so they do not cover the 3D canvas.

---

## 2. Repository and build brief

### Prompt 5: Repository description
> I am creating a GitHub repository for SHOWSHIFT so I can transfer the project there. Give me a suitable repository description.

**Outcome (ChatGPT):** A concise description positioning SHOWSHIFT as an AI-powered festival crisis-management platform covering venue allocation, schedule reconstruction and recovery planning.

### Prompt 6: Build brief from the hackathon requirements
> I want a detailed master prompt for SHOWSHIFT that is aligned with the hackathon requirements and judging criteria. Use the requirements below as the source of truth. Explain exactly what we are building and what the product must do, then turn that into a detailed build prompt.

**Requirements I supplied:**

| Area | Requirement |
|---|---|
| Festival setup | 5,000 attendees, 50 volunteers, 10 venues, 30 events |
| Initial planning | Generate a feasible starting timetable |
| Budget | Start with ₹5 lakh |
| Disruptions | Process a speaker cancellation, two venue closures and a sponsor withdrawal, in order |
| Completed events | Never modify them |
| Constraints | Respect venue capacity, staffing, time conflicts and budget |
| Event validity | Count an event as completed only when every requirement is met |
| Explainability | Explain event moves, cancellations and the reasoning behind them |
| Accounting | Track spending, remaining funds and volunteer allocation |
| Change log | Show the impact of every update |

**Outcome (ChatGPT):** A detailed build brief stressing feasibility validation, preserving completed events, applying the sponsor reduction once, processing disruptions sequentially, and keeping schedule, resource and budget changes explainable.

---

## 3. Judging criteria and scope

### Prompt 7: Rework the product around how it will be judged
> Look at how I will be graded and how the winner is selected. Reconsider the master prompt and add only what is necessary to perform well against the actual judging criteria. Do not add features just to make the product bigger.

**Outcome (Claude):** Reframed the build around the two evaluation layers, the operational challenge score and the overall winner-selection score. Prioritised reliable planning and recovery logic, performance on unseen cases, a coherent workflow, deliberate AI use and a polished live deployment.

### Prompts 8 and 9: Clarify the fresh live-case marks
> So, are the 20 points for the inputs entered by the user?
>
> They have given us the ₹5 lakh case, but for testing a new case, the judges need to be able to provide different inputs themselves, right?

**Outcome (ChatGPT):** Clarified that the points reward correct handling of new scenarios, not the act of entering inputs, and that judges need configurable inputs to test them. This made **configurable scenario inputs** a requirement, so the product is not a replay of one hardcoded festival.

---

## 4. Visual experience

### Prompts 10 and 11: Make the map and 3D a meaningful part of the product
> I do not like the existing website's visual direction. I want the map to look and move like the reference video I shared. The animations, camera movement and overall experience should be eye-catching and should support the areas the judges evaluate.
>
> The 3D interaction should be a strong part of the product, but the rest of the interface must complement it. The visual experience should not come at the cost of usability or functionality.

**Outcome (Claude, ChatGPT):** Recommended an immersive, tabletop-diorama festival map with purposeful camera movement and multiple perspectives. Animations were tied to real state changes (venue closures, event relocations, approvals) rather than added for decoration, while operational detail and controls stayed in a clear interface.

---

## 5. Correcting the build workflow

### Prompt 12: One corrected prompt, not another patch
> Correct the issues in the master prompt and give me the corrected prompt. Do not give me another small patch that I have to combine with the previous version. Give me one complete, corrected version.

**Outcome (ChatGPT):** Replaced the patch-style fixes with one consolidated brief covering technical requirements, judging criteria, features and development instructions.

### Prompt 13: Fix the GitHub assumption
> There is no repository connection available in the builder. I cannot connect the GitHub repository, so the prompt must not assume the builder can access or push to it. Correct the master prompt to reflect the actual workflow.

**Outcome (ChatGPT):** The builder works only with files in its own workspace. GitHub upload and deployment are handled separately by me.

### Prompt 14: Make the brief self-contained
> Correct the complete master prompt again, taking the actual workspace situation into account. I need one complete prompt that I can paste into the builder, not multiple sections I have to assemble myself.

**Outcome (ChatGPT):** A single paste-ready brief that treats the existing project files as the source and separates builder work from the upload and deployment tasks I handle.

---

## 6. Standing requirements

These came up repeatedly across my prompts.

- **Build a real product.** SHOWSHIFT must be more than a landing page or a dashboard.
- **Prioritise the recovery engine.** Visual polish must not replace the scheduling, feasibility and resource logic.
- **Respect the supplied challenge.** Use the festival setup, disruption order, budget and constraints from the hackathon brief.
- **Support fresh scenarios.** Do not hardcode the original ₹5 lakh case; judges must be able to supply different inputs.
- **Connect the 3D and the operations.** The environment should show real venue and event changes.
- **Explain decisions.** Moves, cancellations, resource changes and budget effects must be understandable.
- **Correct wrong AI assumptions.** For example, do not assume GitHub access that does not exist.
- **Prefer one complete brief** over fragments I have to merge.

---

## Scope and attribution

The long master prompts written by ChatGPT and Claude are not reproduced here. They contain extensive generated implementation detail and are not prompts I wrote. The outcome notes show the direction of each exchange. They do not claim that every suggestion was implemented or verified.
