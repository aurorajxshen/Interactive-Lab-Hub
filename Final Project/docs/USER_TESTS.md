# Human-user testing worksheet

[Back to report](../README.md)

**Status: proposed protocol / blank evidence worksheet.** This file does not assert that the following sessions occurred. Fill it with actual observations and dates; if a session used a different procedure, record that procedure instead.

## Questions

1. Can a novice distinguish forward-confirm, right-next, and left-undo?
2. Do tool pickup/return feedback and placement help users understand the current action?
3. Do hand feedback and audio help, distract, or imply more certainty than the sensor supports?
4. What happens when a movement is missed, an unintended command occurs, or a sensor is unavailable?
5. Is the wearable burden acceptable for the benefit in this task?

## Before a session

Record participant ID, consent for photos/video, cooking experience, date, code commit, browser, mode (`classifier`, `demo`, or manual), sensor placement, whether heat/sharp tools are used, task variant, and facilitator. Do not publish identifying information without permission. Start with a safe rehearsal; cooking safety remains the responsibility of the participant/facilitator, not the sensing system.

## Suggested task sequence

1. Introduce the station and let the participant try all three head commands.
2. Ask them to follow the recipe or a clearly specified subset, with real physical tools and ingredients/props.
3. Observe pickup, action, completion, return and next-step behavior without directing every action. Mark every hint or manual intervention.
4. Ask the participant to undo a deliberately completed step; do not hot-unplug sensors to create a failure.
5. Review the session memory and ask what its timing information means to them.
6. Ask open-ended questions: What was confusing? When did feedback help? Was any input tiring? What would you change? Which moments still needed a screen touch?

## Session record — duplicate for each real participant

| Field | Actual entry |
|---|---|
| Anonymous participant / date | **TO ADD** |
| Cooking experience / prior exposure | **TO ADD** |
| Commit / recognition mode / placement | **TO ADD** |
| Task, duration, heat or prop setup | **TO ADD** |
| Completed independently / with assistance | **TO ADD** |
| Manual button presses / facilitator interventions | **TO ADD** |
| Missed and unintended head commands | **TO ADD** |
| Hand labels versus independently observed action | **TO ADD** |
| Tool false transitions / missed transitions | **TO ADD** |
| Invalid-sensor intervals / recovery | **TO ADD** |
| Verbatim feedback (or explicitly labeled paraphrase) | **TO ADD** |
| Photos / video timestamp / permission status | **TO ADD** |

## Quantitative reporting

For head commands, retain ground-truth intended actions and unrelated natural movements. Report detected intended commands / attempted commands and unintended commands per observed minute. For hand classification, use human-labeled intervals and an agreed window/latency policy; report confusion rather than treating each repeated console line as a separate action. Report invalid-data coverage separately, without silently discarding failures. For one-off events, define matching tolerance and count true, missed, and extra events.

Measure end-to-end latency from video or synchronized timestamps if needed; the script's cycle duration is not the same thing. Tool station readings are presence measurements, not tool handling/safety measurements. Recipe memory is not an independent ground truth.

## Iteration record

| Observation and evidence timestamp | Interpretation | Change | Retest with whom / when | Result |
|---|---|---|---|---|
| **TO ADD** | **TO ADD** | **TO ADD** | **TO ADD** | **TO ADD** |

## Final synthesis to add to README

State what users actually understood, where the system failed or required assistance, which change addressed a documented problem, and what remains unresolved. Do not generalize from developer rehearsals to independent participants or infer user satisfaction from task completion alone.
