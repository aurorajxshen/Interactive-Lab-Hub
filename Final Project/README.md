# Recipe in Motion

### A wearable, touch-free guide to making a scallion egg pancake

**Course:** Cornell Tech — Developing & Designing Interactive Devices, Fall 2026
**Team:** Jianing Li (`jl4837`), Aurora Jiaxin Shen (`js3996`), Tzu-Yao Chang (`tc845`)
**Individual repository:** Aurora Jiaxin Shen (copy of the shared team report from [Jianing's repository](https://github.com/jianingli189/Interactive-Lab-Hub/tree/Fall2026/Final%20Project)) · **Report updated:** December 9, 2026 · **Copied:** December 14, 2026

Recipe in Motion combines wearable motion sensing, an instrumented utensil station, and an interactive recipe. A novice cook can keep their hands on the task, confirm progress with head gestures, receive feedback about cooking movements, and see which utensil to pick up or return. We narrowed a broad exploration of movement-based interaction to one complete recipe so that the physical actions, interface, and feedback could be developed together.

> **Documentation status:** The implementation and technical-development record are archived below. Final product, process, and showcase photographs and the demonstration video are now included. Original student sketches and the written human-participant test results are still to be inserted. **ADD MEDIA / ADD RESULTS** blocks identify missing material; they are not evidence that a test has been completed.

**Quick links:** [Start the complete system](docs/RUNNING.md) · [Wiring and assembly](docs/HARDWARE.md) · [Recognition implementation](docs/RECOGNITION.md) · [User-test worksheet](docs/USER_TESTS.md) · [Media checklist](assets/README.md) · **[▶ Demo video](https://drive.google.com/file/d/1g60sNzt-y7SpzYdWzCEP49GR8kQY58Lc/view?usp=sharing)** · [Final showcase photos & videos (Drive)](https://drive.google.com/drive/folders/110BAjvY2zxIKSemKljA0ATdehYTL2eOX?usp=sharing)

![The complete Recipe in Motion setup at the final showcase: wearable gown with head and hand sensors, chef's hat, Raspberry Pi, utensil station, and the recipe interface on the laptop](assets/product/produtc1.jpg)

<sub>The final showcase setup: the sensor-instrumented gown and gloves, chef's hat, Raspberry Pi, utensil station (right), and the recipe interface on the laptop.</sub>

## 1. Project selection: problem, motivation, and experience

Following a cooking tutorial can require switching attention between food, tools, and a screen. Touch input becomes inconvenient when hands are occupied, wet, or covered in ingredients. For a beginner, a second difficulty is knowing what comes next: which tool to use, what action to perform, and whether the interface accepted an input.

Our design question was: **How can deliberate body commands and naturally occurring cooking movements work together without taking control away from the cook?** Head gestures provide explicit commands. Hand signals provide action evidence. Utensil presence adds context. The interface keeps these signals distinct: a movement animation is not a claim that food is cooked or that an ingredient has been measured.

The intended user is a novice following a single, structured recipe at a prepared station. This is a tethered course prototype, not an everyday consumer kitchen product. The wearable form, cables, and dependence on station layout remain constraints to evaluate with users.

### Intended interaction

| User action | System response | Boundary |
|---|---|---|
| Nod forward | Mark the current action complete; show completion feedback and a sound cue | An explicit user judgment, not automatic food inspection |
| Nod right | Enter the next action after the required completion/return conditions | Prevent accidental skips |
| Nod left | Undo completion or return to a previous action | A recovery path for an unintended command |
| Pick up the highlighted tool | Show pickup feedback when its station reports a valid absence transition | Detects presence at a known station, not arbitrary tool identity |
| Chop, stir, twist, or flip | Show matching movement feedback when recognized in the relevant step | Classifier outputs are candidates, not guaranteed truth |
| Return the tool | Acknowledge the valid return transition within the current step | Does not verify safe blade orientation or burner state |
| Finish the recipe | Show a session memory with recorded timing and interaction information | Stored locally in this browser, not a cloud account |

## 2. Updated project plan

### Big idea and scope

The initial idea was a wearable sensing toolkit for active commands and incidental movement across different activities. After feedback to design around a concrete task, we focused on a scallion egg pancake. The final scope is one interactive recipe, four wearable sensing modules, five utensil stations, a screen, and visual/audio feedback. The working implementation uses interpretable rules rather than a trained machine-learning classifier.

### Timeline

Dates below distinguish planned milestones from implementation records. The exhibition date and any later participant sessions should be filled from the team's actual records.

| Period | Plan or recorded development |
|---|---|
| November 11 — planned | Select a direction and agree on the project idea |
| Week of November 16 — development discussion | Compare IMUs, sensor placement, multiplexer connections, and possible flex/proximity inputs |
| November 21 — archived test | Collect and inspect head/hand events; record the mixed-action test linked in Section 7 |
| November 22–23 — integration | Connect the recipe interface, motion bridge, and teammate's MQTT utensil publisher; add state validity checks, recovery, and explicit manual controls |
| November 30 — operation | Consolidate restart instructions for two Pis and a laptop |
| December 7 — interface iteration | Integrate the teammate's Sarah voice recordings, with exact-text matching and browser-speech fallback |
| Early December — planned exhibition | **ADD RESULTS:** actual date, setup, participants, and changes made after testing |
| December 9 — documentation | Assemble this individual-repository report, code archive, reconstruction diagrams, and media placeholders |

### Parts and materials

| Quantity | Component | Role / status |
|---:|---|---|
| 2 | Raspberry Pis with separate appropriate power supplies and storage | Wearable acquisition and utensil acquisition; motion Pi identified as Pi 5 Model B |
| 2 | TCA9548A-compatible eight-channel I²C multiplexers | Isolate same-address sensors on each Pi |
| 2 | LSM6DS3-family accelerometer/gyroscope breakouts | Left hand and forehead; current logged identity `0x6A` selects the TR-C driver |
| 1 | BNO055 breakout | Right hand, accelerometer and gyroscope data in IMUPLUS mode |
| 1 | MSA311 breakout | Right temple, acceleration only |
| 4 | APDS9960 proximity breakouts | Chopsticks, knife, spatula, and salt stations |
| 1 | VCNL4040 proximity breakout | Pepper station |
| 1 | Laptop, browser, and network access | Recipe screen, development server, SSH forwarding |
| As needed | Qwiic/STEMMA QT cables, Pi adapters, insulated connections, mounting materials | Exact adapter SKU, cable lengths, and enclosure dimensions: **ADD BUILD DETAILS** |
| 1 set | Pan, spatula, chopsticks, knife, board, bowl, measuring spoon, salt/pepper grinders | Physical recipe props; spoon is not proximity-instrumented |
| Per session | Scallion, egg, water, flour, salt, optional pepper, oil | Pre-portioned ingredients; quantities are in `recipeConfig.ts` |

Flex sensors, ADCs, NFC tool tags, and general-purpose activity recognition were considered but are **not required by the archived final implementation**. We do not include them in the final wiring diagram or claim that they were deployed.

### Fall-back plan

The interface retains explicit buttons for completion, next/undo, tool pickup/return, and motion preview. A facilitator-assisted interaction can therefore be documented without pretending it was sensed. Record every intervention during a user test. Head and hand pipelines are separate, so a hand fault need not invalidate an otherwise valid head event, although shared-bus delays can affect timing.

A separate exhibition prototype, `motion_demo.py`, accepts generic movement plus recipe/tool context and supports single-hand degradation. It is retained as a clearly identified development alternative. **The primary submission and default bridge path use `motion_live.py`, which performs action-specific classification.** Results from the simplified alternative or preview buttons must not be reported as classifier accuracy. The [startup guide](docs/RUNNING.md) starts the classifier without `--demo`.

## 3. Original exploration of ideas — student work only

**ADD ORIGINAL WORK:** Upload the team's own initial conceptual sketches and handwritten notes to [assets/original-ideas](assets/original-ideas/README.md). Identify the author and date of each item. This section is intentionally reserved for student-created material because the course prohibits AI assistance for initial exploration.

Suggested evidence slots, to be filled only with existing authentic work:

- **Sketch A:** original wearable or input/output concept — author/date: **TO ADD**.
- **Sketch B:** alternative scenario or form-factor comparison — author/date: **TO ADD**.
- **Notes C:** the team's own early movement/feedback mapping — author/date: **TO ADD**.

The technical diagrams later in this report were generated from the implemented system for documentation. They are **not** presented as original ideation sketches.

## 4. Design development and iterations

### From a sensing toolkit to one cooking task

Our early discussions considered head, hand, and wrist inputs in cooking, exercise, and other hands-occupied situations. The instructor encouraged a concrete scenario: what is being cooked, which moments need touch-free input, and what people will physically do during the class demonstration. This shifted the design from a general gesture controller toward a step-by-step cooking interaction.

The recipe contains contrasting movements: repeated cutting, periodic stirring, discrete grinder twists, and a potentially slow spatula flip. Preparing ingredients and putting tools back are embedded in those actions rather than treated as separate headline tasks. All stirring uses chopsticks in the final recipe.

**Development photos**

<table><tr><td width="50%" valign="top"><img src="assets/process/IMG_6034.jpg" alt="Wiring the wearable IMU chain to the Pi and checking the raw sensor stream on the laptop." width="100%"><br><sub>Wiring the wearable IMU chain to the Pi and checking the raw sensor stream on the laptop.</sub></td><td width="50%" valign="top"><img src="assets/process/IMG_6240.jpg" alt="Assembling the hand sensors onto disposable gloves." width="100%"><br><sub>Assembling the hand sensors onto disposable gloves.</sub></td></tr></table>
<table><tr><td width="50%" valign="top"><img src="assets/process/IMG_6241.jpg" alt="First full wearable test: head and hand sensors worn while the interface runs." width="100%"><br><sub>First full wearable test: head and hand sensors worn while the interface runs.</sub></td><td width="50%" valign="top"><img src="assets/process/IMG_6478.jpg" alt="Testing hand-motion recognition against the “Stir until smooth” step." width="100%"><br><sub>Testing hand-motion recognition against the “Stir until smooth” step.</sub></td></tr></table>

### Decisions driven by implementation and feedback

| Earlier approach or observed issue | Revision | Evidence / remaining limitation |
|---|---|---|
| Tutorial playback as the main output | Build a recipe with explicit action states, tool feedback, and a session memory | Archived React state machine and recipe configuration |
| Several possible tools for stirring | Standardize stirring on chopsticks | Current `actionTools` and recipe copy |
| Tool-return instructions as separate recipe actions | Embed pickup and return in the relevant cooking step | `UtensilPanel` and recipe reducer |
| Completion and navigation could be confused | Separate forward-confirm from right-next; keep left-undo | Head events and reducer tests |
| Utensil notification was far from the illustration | Place feedback near the cooking scene and provide manual recovery | `CookingScreen` and `UtensilPanel` |
| IMUs sometimes reset or stop producing valid data | Inspect configuration, reject invalid samples, clear incomplete windows, and attempt bounded-backoff recovery | Recovery tests and recorded I/O faults; long-term reliability is still unproven |
| A channel-selection error could leave the bus locked | Release the lock on errors and impose a lock-wait timeout | `safe_mux.py` and its tests |
| Configuration checks repeatedly switched the mux | Read a small register group under one channel selection | `read_regs` and register-batching test |
| Repeated failures led to 30-second waits | Retry after 0.5, 1, 2, then 5 seconds; verify five good samples | `sensor_recovery.py`; retries do not repair a persistent electrical fault |
| Browser voice sounded mechanical | Add prerecorded ElevenLabs Sarah clips from the teammate repository | Exact text matching; changed instructions fall back to browser speech |

The wiring investigation also found a deformed mux connector and a high-resistance extension connection in the team's earlier tests. Correcting those connections helped, but later intermittent errors remained. We therefore distinguish a recovered reading from proof that the underlying communication problem has been eliminated.

## 5. Final interaction and recipe

The screen presents one action at a time with a large illustration, short instruction, progress feedback, and an explicit completion control. Inputs are interpreted against the active action, not a previewed step. A fresh, valid tool transition can acknowledge pickup or return. Manual fallback controls remain identifiable.

| Stage | Prepared task / reference amount | Input and feedback | Completion criterion |
|---|---|---|---|
| Chop | Half a scallion, supplied in sections; cut into thin rings | Knife pickup; cutting feedback; knife return | Cook confirms that chopping is finished |
| Mix ingredients | 1 egg, 45 mL water, 3 level 15 mL scoops of flour | Separate instructions; spoon handled within adding flour | Explicit confirmation; no weighing or scoop sensor |
| Season | 2 salt-grinder twists; optionally 2 pepper twists | Correct grinder pickup, twist candidates, return feedback | User confirms; twist counts are not calibrated mass |
| Stir | Chopsticks; about 30 seconds, then inspect batter | Stir feedback and active-feedback time | Cook checks for dry flour/lumps and confirms or continues |
| Add scallion | Add chopped scallion; stir about 5–10 seconds | Chopsticks for stirring, pickup/return inside the action | User confirmation |
| Prepare pan | 2.5 mL oil into the unheated pan, then heat and pour batter | Oil is a confirmation-only action; reference preheat timing | User confirms each action |
| First side / flip | Reference first-side interval about 90–120 seconds | Visual cooking cues; spatula pickup and flip candidate feedback | Cook checks the pancake and confirms the flip |
| Finish | Reference second-side interval about 45–60 seconds; turn heat off and plate | Reference timer, explicit heat-off and plating controls | User confirms; no temperature or doneness sensing |

These quantities and times are prototype recipe parameters, not measured sensor outcomes. The tool station does not detect a hot pan or verify that a burner is off.

### Visual, audio, and memory outputs

The screen uses movement feedback for chopping, stirring, twisting, and flipping; completion marks and sound distinguish accepted commands from ongoing motion. Sarah recordings are bundled with the site and require no runtime voice API key. Fifteen of the nineteen current action texts match the available recordings; four changed instructions use browser speech so that spoken content does not contradict the recipe.

The final memory view derives a recipe timeline, active-feedback durations, pauses, and interaction history from the session. It stores records in browser `localStorage`. These are interface records, not independently measured food quality, hand accuracy, or tool safety. Clearing browser storage or changing origin/device can remove or separate the record.

![Cooking the scallion egg pancake while wearing the hand sensors](assets/product/product2.jpg)

<sub>The finished system in use: flipping the pancake with the spatula while wearing the hand sensors.</sub>

> **ADD MEDIA — Interface screenshots:** pickup feedback, a recognized movement, completion, and session memory can still be added in `assets/product/`.

## 6. Technical architecture and reproducibility

![Two-Pi system architecture and laptop interface](assets/diagrams/system-architecture.png)

[Editable SVG](assets/diagrams/system-architecture.svg) · [Diagram source](scripts/draw_documentation.py)

The wearable Pi reads four mux channels in one sequential acquisition loop. `motion_live.py` produces newline-delimited JSON events; diagnostics use stderr. The bridge starts that child process, normalizes teammate MQTT state, and sends server-sent events to the browser. A Mac SSH tunnel connects local port 18765 to bridge port 8765. Vite serves the webpage on port 5173. MQTT and SSE are different links: a working sensor printout alone does not prove either network path is connected.

![Sensor wiring and channel map](assets/diagrams/sensor-wiring.png)

[Editable SVG](assets/diagrams/sensor-wiring.svg) · [Pin-level reference and assembly notes](docs/HARDWARE.md)

The diagram documents logical connections and a reference Pi-to-Qwiic adapter route. The exact physical adapter and enclosure must be confirmed by the final assembly photos. Each mux channel carries 3.3 V, ground, SDA, and SCL; it is not a chain of all sensors on one unisolated address. The two Pis communicate over the network, not by joining their I²C lines.

### Recognition implementation

![Independent head and hand recognition, faults, and interface interpretation](assets/diagrams/interaction-pipeline.png)

The submitted classifier is a transparent heuristic implementation. It does not contain a trained Random Forest or learned time-series model. Head gestures use signed angular-velocity patterns and a cooldown. Hand classification uses approximately two seconds of valid, time-aligned left/right readings, angular-velocity RMS, acceleration variation, axis-energy fractions, and autocorrelation-based periodicity. A separate event segmenter allows slower flips, and twist strokes retain direction.

`unknown` is a valid output. Invalid sensor states stop affected classification and clear incomplete windows. The classifier requires both hands; the separate exhibition alternative has a different single-hand policy. Exact thresholds, units, timing rules, and code references are in [RECOGNITION.md](docs/RECOGNITION.md).

### Archive and reproduction entry points

| Purpose | Source |
|---|---|
| Action-specific classifier | [motion_live.py](motion_live.py) |
| Hardware initialization / guided capture | [motion_capture.py](motion_capture.py) |
| Fault recovery / mux lock handling | [sensor_recovery.py](sensor_recovery.py), [safe_mux.py](safe_mux.py) |
| Bridge and MQTT normalization | [sensor_bridge.py](bridge/sensor_bridge.py), [utensil_mqtt.py](bridge/utensil_mqtt.py) |
| Teammate utensil publisher | [pi-utensils](pi-utensils/) |
| Recipe, amounts, text, action/tool mapping | [recipeConfig.ts](src/config/recipeConfig.ts) |
| State transitions / manual overrides | [recipeState.ts](src/state/recipeState.ts), [UtensilPanel.tsx](src/sensors/UtensilPanel.tsx) |
| Message validation / action routing | [protocol.ts](src/sensors/protocol.ts), [sensorAdapter.ts](src/sensors/sensorAdapter.ts) |
| Visual patterns and motion scenes | [illustrations](src/illustrations/), [components](src/components/), [styles.css](src/styles.css) |
| Voice assets and playback | [public/voice](public/voice/), [useVoiceGuidance.ts](src/voice/useVoiceGuidance.ts) |
| Session record | [recipeMemory.ts](src/memory/recipeMemory.ts) |
| Dependencies | [requirements.txt](requirements.txt), [bridge requirements](bridge/requirements.txt), [utensil requirements](pi-utensils/requirements.txt), [package-lock.json](package-lock.json) |
| Tests / historical events | [tests](tests/), [examples](examples/), [bridge fixtures](bridge/fixtures/) |

**To recreate the system:** follow [HARDWARE.md](docs/HARDWARE.md), then [RUNNING.md](docs/RUNNING.md). The latter includes first-time installation, deployment to both Pis, all four terminal commands, MQTT credentials supplied at runtime, browser URL, diagnostics, and safe shutdown. Do not run two motion readers against the same bus. No password is committed.

## 7. Testing, observations, and iteration evidence

### Recorded technical interaction test

The archived [November 21 mixed-action record](tests/2026-11-21-mixed-actions.md) links the [JSON output](examples/mixed_session_20261121.jsonl). The developer performed the actions and later confirmed their intended sequence. This is a developer test, not a substitute for testing with independent human participants.

| Evidence from that run | What it supports | What it does not establish |
|---|---|---|
| Four reported head events: confirm → undo → next → confirm | Those events matched the developer's reported sequence | Population-level accuracy or false-positive rate |
| One flip candidate and a cutting interval | Those actions were detected in that session | Every slow flip or individual knife stroke is recognized |
| During actual continuous stirring, 4 twist-stroke candidates and 1 paired twist-cycle candidate were emitted | Stirring/twisting confusion is a real limitation | The cycle is not an additional independent dispensing event |
| Last reported loop rate 25.01 Hz; zero reported read failures in this short run | Communication worked during this specific trace | Long-term stability or independent per-sensor sampling precision |

Later integration logs showed intermittent hand-sensor communication failures, configuration loss, and successful as well as failed recovery attempts. These observations motivated lock cleanup, batched configuration reads, explicit validity, and shorter recovery backoff. Automated tests exercise these software paths; they cannot certify the hardware connection or eliminate BNO055/mux compatibility issues.

### Software checks

The archive includes tests for protocol handling, utensil message normalization, tool gates, recipe transitions, head/hand routing, mux lock cleanup, recovery scheduling, and the separately labeled exhibition alternative. The documented commands in [RUNNING.md](docs/RUNNING.md) reproduce the Python tests, TypeScript checks, and production build. Passing synthetic tests is not reported as human usability evidence.

### Human user tests — evidence to add

**ADD RESULTS:** Participant count, dates, real photographs/video, tasks, observations, verbatim feedback, and before/after design changes have not yet been supplied for this report. No participant scores, quotations, or success rates are invented here.

The [user-test worksheet](docs/USER_TESTS.md) provides a proposed protocol and an empty evidence table. Use it to organize actual sessions, adapting it to what really happened rather than retroactively claiming a prescribed procedure was followed.

| Round | Real participant / context | Task and observed behavior | Feedback | Resulting revision | Evidence |
|---|---|---|---|---|---|
| **TO ADD** | Anonymous ID; date; cooking experience | Actual task, mistakes, facilitator interventions | Verbatim quote or labeled paraphrase | What changed and how it was retested | Photo/video timestamp |

Useful measurements include unintended head commands per minute, missed commands, classifier confusion against video labels, false utensil transitions, manual intervention counts, and completion time. Report denominators and invalid-data intervals. Do not interpret the recipe's stored animation time as independently verified stirring duration.

**Final showcase**

<table><tr><td width="50%" valign="top"><img src="assets/user-tests/team1.jpg" alt="The team with the cooking station at the final showcase." width="100%"><br><sub>The team with the cooking station at the final showcase.</sub></td><td width="50%" valign="top"><img src="assets/user-tests/IMG_8935.jpg" alt="Showcase visitors with the pancakes they made using Recipe in Motion." width="100%"><br><sub>Showcase visitors with the pancakes they made using Recipe in Motion.</sub></td></tr></table>

The [demonstration video](#8-demonstration-and-testing-video) shows the system being used end to end.

## 8. Demonstration and testing video

**[▶ Watch the demonstration video (Google Drive)](https://drive.google.com/file/d/1g60sNzt-y7SpzYdWzCEP49GR8kQY58Lc/view?usp=sharing)**

Additional raw clips and photos from the final showcase: [Final showcase folder](https://drive.google.com/drive/folders/110BAjvY2zxIKSemKljA0ATdehYTL2eOX?usp=sharing). Notes on the footage are in [assets/video/README.md](assets/video/README.md).

The video should make the input/output connection visible: a participant picks up a tool, performs an action, sees feedback, confirms with a nod, returns the tool, advances, and recovers from an incorrect input. Include both the physical apparatus and the interface. Label any manual overrides and the recognition mode. A screen recording or animation alone does not document interaction with a human participant.

Suggested edit: brief problem/setup → one complete interaction loop → all three head commands → selected hand/tool interactions → one recovery example → session memory → observed limitation and next iteration. This is a proposed shot list, not a description of footage already recorded.

## 9. Reflection and next steps

A central lesson was that intent, action evidence, and completion are different kinds of information. Giving them separate roles made the interaction easier to reason about: head gestures express intent, the hand classifier supplies evidence, and the user retains the final completion judgment. Tool context can protect the interface from an irrelevant candidate, but it does not improve the classifier's underlying accuracy.

Reliability also changed the design priorities. Communication failures required explicit invalid states and recovery, not just adjusted recognition thresholds. A recoverable prototype is more useful than one that silently treats missing data as stillness, but repeated recovery is not an acceptable substitute for a stable sensing system.

Next steps are to complete and document human tests, quantify confusion on held-out sessions and users, verify placement repeatability, resolve recurrent I²C failures, and evaluate whether the wearable burden is justified by the interaction benefit. Session-memory metrics also need to be checked against actual user observations before being interpreted as cooking performance.

**ADD REFLECTION AFTER USER TESTS:** What surprised users? Which feedback changed the team's assumptions? Which revision improved an observed problem? Cite the relevant session and video timestamp.

## 10. Contributions and acknowledgements

| Member | Recorded responsibilities and implementation focus |
|---|---|
| Jianing Li | Head-sensor investigation; wearable acquisition/debugging, action-event integration, Pi-to-web operation, and this individual-repository archive |
| Aurora Jiaxin Shen | Hand-sensor testing contribution; recipe webpage and visual/audio interaction implementation |
| Tzu-Yao Chang | Hand-sensor testing contribution; utensil proximity sensing and network publisher |
| All three | Wearable form/placement discussion, recipe interaction design, and integration; **ADD** final verified division of assembly, user testing, video, and report work |

The project draws on the course's Raspberry Pi, sensing, and distributed-interaction labs; Adafruit sensor libraries; and SparkFun/Qwiic conventions. Web and utensil source contributions are archived in this repository, with upstream references to Aurora's original web prototype (archived in [`recipe-in-motion/`](recipe-in-motion/) in this repository, V0.1–V0.2, Nov 20–23) and [Tzu-Yao's sensors](https://github.com/ctyaaaaao/Interactive-Lab-Hub/tree/Fall2026/final_project/sensors). Voice generated with ElevenLabs (Sarah); matching recordings are bundled from the teammate project.

ChatGPT/Codex assisted with software implementation/debugging, integration, report editing, and the code-derived technical diagrams. This assistance does not supply the student-only initial exploration material or replace actual user testing. Each member must retain the final deliverables in their own lab repository; this copy is Aurora's individual-repository submission.

![The Recipe in Motion team at the final showcase](assets/user-tests/team2.jpg)

<sub>The team at the final showcase.</sub>

## Submission checklist

- [x] Updated plan, motivation, scope, materials, and fall-back plan.
- [x] Action-specific source code and implementation details archived in this repository.
- [x] Reproduction/startup guide and generated technical diagrams.
- [x] Documented development iterations and available historical test evidence.
- [ ] Original student sketches and notes (no AI assistance).
- [x] Final physical build and interface photographs.
- [ ] Actual human-participant test execution, feedback, and resulting iteration.
- [x] Working demonstration/testing video link with real participants.
- [ ] Confirm final team contributions and exhibition date.
- [ ] Copy the completed deliverables to every team member's individual lab repository.
