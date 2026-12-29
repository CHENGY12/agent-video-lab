# Independent visual editor 1.0

This is an automated editorial review of each anonymous movie against its own brief. The protocol identifier is `independent-visual-editor-1.0`. The review uses a local Qwen2.5-VL-3B-Instruct model, decoded pictures and temporal evidence. No previous verdict, file naming convention, body of other briefs or external search contributes to a judgment.

## Running

Run from the directory containing `run.sh`. The first number selects the physical GPU. The worker takes the zero-based shard and total number of shards. For example, the first command waits for work on shard zero of four until `DONE` is present and the queue drains. The second processes currently pending items only, with a smaller batch and GPU footprint.

```sh
bash run.sh 6 app/worker.py 0 4 --keep 0 --batch 12
bash run.sh 6 app/worker.py 0 4 --keep 0 --batch 3 --once
```

Use one worker per shard. Each receipt belongs to `int(receipt[:8], 16) % shards`. Exclusive, auto-releasing file locks protect each item, even if two workers overlap. Only the worker holding the lock judges a pending receipt. A synced temporary result is atomically hard-linked to the final name with no replacement. Existing results are skipped on restart. Files in the formal inbox must adhere to the contract in `BRIEF.md`. In particular, place the complete movie first and publish the JSON last. Use a fresh receipt after repairing a rejected movie. No worker automatically changes a completed decision.

Omit `--keep` to keep the whole BF16 model resident. `--keep 0` leaves the vision encoder, tied embedding and final normalization on the GPU, streaming the language layers from CPU memory. Values through 36 keep that many language layers resident. The numerical precision and review rules are unchanged. `--threads` defaults to 2 for concurrent decoding and motion analysis. `--batch` defaults to 8. Visual inference retries a batch that exhausts CUDA memory in smaller groups. An unresolved system failure leaves the receipt pending for restart. On malformed receipt contents the worker raises an error instead of manufacturing an identity or a verdict.

## Evidence

1. Verify the digest against the bytes actually decoded. Require a single H.264 video stream at 512 by 288 and exactly 48 valid frames, spaced at one twelfth of a second to within 4 ms. The same bytes are used for hashing and decoding. Missing, corrupt, mismatched or incomplete movies get three attempts and then an explicit return for edits. A brief above 512 text tokens gets an explicit unreviewable result. No unavailable evidence silently passes.
2. Decode all frames in presentation order to RGB. Use source frames **0, 7, 13, 20, 27, 34, 40, 47** for the video model. These include the opening and closing pictures. Area-resize to 280 by 168. Normalize with the Qwen vision mean and standard deviation, patch in temporal pairs and spatial 14 by 14 groups, then use the model's standard spatial merge. The input has four temporal groups, a 12 by 20 pre-merge spatial grid and 240 merged visual tokens. Time positions use nominal 2 fps with one second per temporal pair, approximating the nonuniform frame choices. A reference check on a synthetic clip found identical BF16 pixels, text IDs and three-axis position IDs to the standard processor using that input.
3. The language model sees a system instruction to report only visible evidence. Seven questions see just the video and system instruction. They elicit a subject, style, count, color, activity, movement and apparent photographic quality. Ten additional questions separately see that video and the delimited brief. They test identity, appearance, quantity, action, overall match, whether movement is requested, setting and layout, contact, lettering and artifacts. The exact wording and constrained options are in `vision.py`. Literal chat delimiters in the brief are neutralized. A causal attention mask shares the common prefix and blocks each branch from reading any sibling. Each batch row is a separate movie with separate visual attention windows. Positions restart at the correct prefix length for each question. There is no cross-receipt text or cached conversational history.
4. For discrete answers the model's first-token logits are normalized **only over the listed options**. They are relative preferences and have no calibrated interpretation as accuracy. Subject, color and activity store the top three first-token completions across the vocabulary. These may be fragments. Only clearly weighted labels support the corresponding prose. A guessed activity alone cannot establish motion. No text sampling or temperature tuning is used.
5. Use all 48 images to inspect luminance and all 47 adjacent pairs to measure mean absolute change, changed area and freezes. Analyze grayscale at 256 by 144. A local median distinguishes spikes from sustained motion. For pairs with discernible change, track up to 150 corners with pyramidal Lucas–Kanade. Estimate global translation, zoom and rotation from consistent features spanning opposite borders. Subtract that transform when supported. Track median residual motion, spread, rigidity, reversals and atypical steps. Report displacements in original pixels, with positive x right and positive y down. Segments contain the first pair index, exclusive end, summed x and y displacements and path length. A spike index i denotes the transition from frame i to i + 1. Timed findings include a margin around a sudden change. Global findings span all four seconds.

## Decision rule and limitations

`ruling.py` freezes the decision rules and threshold values for this protocol. A finding returns a shot for revision, with a tag, interval, visible concern or unresolved evidence and a repair. Zero findings yields acceptance. Subject and appearance checks use both the conditioned model judgments and the independent observations. A confident count or color conflict needs support from the conditioned comparison. A missing action, camera-only movement in place of an articulated action, contradictory direction, unsupported drift, rigid translation masquerading as a pose change, abrupt jumps, poor attachment, surface problems and unreadable required text can each cause revision. Explicit style, locked camera, stationary subject, cuts and action cues modify the appropriate checks. A stationary illustration can pass if the brief allows it.

This is a small-model screen. Thin lines, small lettering, rare objects, fine anatomy, secondary subjects and events between sampled pictures are harder to identify. A first token can be incomplete, and a model can agree with a brief too readily or conflate an incorrect attribute with an incorrect object. Vision and flow can disagree. Motion tracks describe visible features and do not establish physical causality or identity. Textureless regions, occlusion, very fast motion, complex camera moves, several subjects moving independently or a subject that fills the borders can mislead tracking. Luma differences can miss changes between colors of similar brightness. Literal brief cues focus on English, with limited additional language coverage. Negation and ambiguous terms can cause errors. BF16 batched execution can slightly change borderline logits. Review these uncertainties when using the results.

## Verification outside the formal queue

The calibration scripts create original drawings in `scratch`. They never place trials in the formal inbox. From the review root, use a GPU with sufficient headroom and run the following commands to reproduce the fixtures and checks.

```sh
bash run.sh 6 scratch/sample.py
bash run.sh 6 scratch/more.py
bash run.sh 6 scratch/suite.py 0 12 48
bash run.sh 6 scratch/suite.py 0 3 12
bash run.sh 6 scratch/failure.py
bash run.sh 6 scratch/reference.py
```

The 24 synthetic trials included controlled slides and bounces, intentional stills, wrong objects of the same color, incorrect count, color and direction, a held frame during a required action, a simulated drift, a discontinuity and a requested rotation replaced by translation. They were used for development and do not estimate performance on other footage.

In a shared RTX 6000 Ada environment the 12-item run with zero language layers resident used 2,773 MiB peak allocated and 3,458 MiB peak reserved by PyTorch. Warm batches took approximately 2.62–2.66 s, including overlapped CPU analysis. The 3-item configuration used 2,221 and 2,488 MiB respectively and took 1.12–1.18 s per warm batch. These figures exclude the CUDA context and vary with prompt length and competing workloads. Full model residency was not benchmarked. Checks also covered resume without overwrite, independent shard assignment, mutual exclusion, missing and damaged movies, a mismatched digest and processor equivalence.
