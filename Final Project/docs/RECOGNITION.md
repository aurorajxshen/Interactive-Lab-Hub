# Action-specific recognition: implementation audit

[Report](../README.md) · [Source](../motion_live.py)

The default bridge launches `motion_live.py`. `--demo` explicitly selects a different, generic-motion exhibition program; do not use that mode for action-classification results. The classifier here is **rule-based**, not a trained ML model. Thresholds are provisional values from development, not population-validated guarantees.

## Acquisition and validity

- Target loop: 25 Hz. Store actual sample timestamps; classification runs about every 0.5 s and state output about every 1 s.
- Acceleration units: m/s². Gyroscope units: rad/s; BNO raw gyro is converted from 16 LSB/degree/s with units register explicitly set.
- Four sensors read sequentially through one mux. Head and hand detectors are independent in logic, not on physically separate buses.
- Head command input is HF. HS is read/monitored but is not fused into a two-sensor head-direction decision.
- Both LH and RH must be valid for classifier hand updates. Pair timestamps must differ by at most 0.06 s.
- A gap above 0.12 s resets incomplete gestures/windows. Hand features require at least 30 rows and at least 1.8 s coverage within an approximately 2.05 s window; no interpolation across missing intervals.
- Invalid configuration, all-zero values, non-finite values and failed I/O invalidate the sensor. Recovery uses 0.5/1/2/5 s backoff, no permanent three-attempt disable, and five valid readings before reuse. Recovery can delay the shared loop.

## Head gesture rules

Three-sample gyro smoothing. Start an event above magnitude 0.6 rad/s; end after remaining below 0.35 rad/s for 0.16 s. Accept event durations 0.25–2.5 s. A recognized event imposes a 0.5 s cooldown.

| Command | Signed-axis pattern |
|---|---|
| Forward / `confirm` | X energy fraction > 0.75; X > 2.0 followed by X < -1.5 |
| Right / `next` | X fraction < 0.25; lateral `(gz-gy)/sqrt(2)` < -1.0 followed by > 0.7 |
| Left / `undo` | X fraction < 0.25; lateral > 1.0 followed by < -0.7 |

These axes describe the tested mounting; reversed or rotated placement can reverse or invalidate direction. They are not universal anatomical axes.

## Continuous hand-state rules

Features include right and left angular-velocity RMS, right acceleration-magnitude standard deviation, right Y-axis energy fraction, dominant-axis energy, and periodicity from normalized autocorrelation. Right data are resampled to the nominal grid using their timestamps; left angular strength summarizes supporting-hand activity. The `auto` path evaluates twist before stir before chop.

| Label | Current criteria |
|---|---|
| Idle | Right RMS < 0.18 and left RMS < 0.18 |
| Twist | Right RMS > 0.8; left RMS > 0.7; Y energy fraction > 0.55 |
| Stir | Right RMS > 1.7; periodicity > 0.45 |
| Chop | 0.35 < right RMS < 1.8; acceleration SD > 1.0; periodicity > 0.25; Y fraction > 0.45 |
| Unknown | No positive rule, insufficient evidence, or rejected data |

Positive labels require two consecutive votes. Idle and unknown clear immediately. Periodicity uses the demeaned dominant gyro signal with lags 5 through up to 25 samples, constrained by available window length. These rules do not count knife cuts or guarantee a distinct stirring/seasoning gesture for every person.

## Discrete events

**Twist stroke:** right Y exceeds ±1.0 rad/s; segment at reversal or quiet. Accept duration 0.08–1.6 s, directional integrated angle > 0.30 rad, peak > 1.5 rad/s, Y fraction > 0.55, and left RMS > 0.6. Opposite-direction accepted strokes within 2.5 s can form a `twist_cycle`. A cycle describes a pairing; do not add it to stroke counts as another independent dispense. Both directions may dispense on the team's grinder, and no mass calibration is implemented.

**Flip:** begin above angular magnitude 0.5 rad/s; finish below 0.3 for 0.45 s. Accept 0.6–8 s duration, Y fraction < 0.25, peak > 1.8 rad/s. Block repeats until a quiet reset. Flip is an event, not a persistent `hand_state` label; a slow flip below peak criteria may be missed.

## Web interpretation

The frontend matches classifier labels/events to the active recipe action and tool gate. This filtering reduces inappropriate feedback in unrelated steps; it is not additional proof that the classifier was correct. A forward nod/button remains the user's completion judgment. The system does not measure flour, oil, seasoning mass, pan temperature, or doneness. Manual overrides and recognition mode must be identified when evaluating results.

## Existing evidence and required validation

The [November 21 trace](../tests/2026-11-21-mixed-actions.md) includes correctly reported head events, a flip candidate and cutting feedback, but also four false twist strokes while the user was stirring. No held-out confusion matrix or population accuracy is available. Use independent video labels, mark sensor-invalid intervals, and report counts, denominators, failures, and participant interventions before making accuracy claims.
