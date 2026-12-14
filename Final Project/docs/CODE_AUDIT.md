# Submission code audit — 2026-12-09

- Primary program: `motion_live.py`; bridge default without `--demo`. It implements distinct head direction rules, hand-state thresholds, twist segmentation and flip events. No trained model is claimed.
- `motion_demo.py` is a separate historical/exhibition alternative. Its movement/context path is labeled in protocol and frontend; it is not evidence for the primary classifier's accuracy. Kept for development provenance, not silently relabeled or erased.
- Human-test evidence is incomplete. Existing November 21 results and false positives remain in the archive.
- `motion_capture.py` supplies valid samples; `sensor_recovery.py` and `safe_mux.py` provide software recovery, not a guarantee of hardware stability.
- The single-hand fallback belongs to the exhibition alternative. Classifier mode still requires valid left/right samples.
- Head-direction classifier uses HF, not a fusion of HF and HS. HS remains monitored.
- Tool state includes validity, debounce and freshness checks. The UI may also accept explicitly labeled manual confirmation.
- Voice recordings from the teammate repository are included; exact text matching prevents old recordings from changing the recipe instruction. Runtime requires no voice service secret. Four current action texts lack matching recordings and fall back to browser speech.
- Python dependencies are version ranges, not an exact Pi environment freeze. Device-specific parameters, placement photos and powered full-system verification are still required for strict reproduction.
- Code tests validate software with mocks/replay; they are not substituted for user-test photos/video or hardware reliability evidence.

Documentation-only additions in this report preparation do not alter sensor thresholds or the recipe state machine. The previously requested local voice integration is included in this archive. See the actual commit diff for changes.
