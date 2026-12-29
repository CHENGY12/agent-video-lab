# Agent Video Lab

How much does a video improve when a code-writing agent sees its output and edits the program? Explore 486 silent four-second clips and the paired evidence behind them. The Chinese interface and embedded metadata also work offline. Open `index.html` in a browser with H.264 support.

[Interactive comparison](index.html) · [Nine-page paper](report.pdf) · [中文摘要](summary-zh.md) · [36-second reel](reel.mp4) · [Overleaf project](overleaf.zip) · [Source and reproduction package](reproduce.zip)

## Scope

| Experiment | Evaluation units | Clips |
| --- | ---: | ---: |
| T2V-CompBench, PhyGenBench, VideoPhy, TC-Bench | 33 purposefully selected prompts, two masked model reviewers | 99 |
| EvalCrafter | All 50 text-labeled rows, 10 development and 40 test | 150 |
| Timed corner shots | 3 development, 12 initial test, 48 fresh layouts | 237 |

The separate [VBench snapshot](data/vbench.json) is reported for context. Its 6,610 dimension-level records cover 4,590 distinct videos. Seeds are not revision rounds. No cross-benchmark aggregate is used.

## Findings

Checklist performance rose from 187/198 to 196/198 individual decisions. Five prompt-level gains came from VideoPhy. The only loss was sensitive to frame sampling. On the 40 text test cases, full-frame OCR passed all five time points on 8, 18 and 19 clips. The post hoc reading experiment changed location, deskewing, scale and segmentation, with much higher results. For the 48 fresh shots, the four controllers succeeded within two frames on 12, 36, 36 and 48 layouts.

These are task-aware procedural animations. The authors knew the prompts. The experiment uses customized checks and does not supply official leaderboard scores, blind human judgments or compute-matched causal estimates.

## Files

- [Data and checksums](data/checksums.csv) provide 486 independent file digests and decoded metadata. [Clip data](data/clips.csv) connect them with their respective evaluation units.
- [Original reviews](data/reviews.json) and [post hoc full-frame review](data/dense-reviews.json) retain separate judgments. [Source snapshots](data/references.json) identify the benchmark inputs.
- [Paired estimates](data/statistics.json) include per-interval win, tie and loss counts, plus paired percentile intervals. The reproduction archive includes the original render scripts for each version, presentation order, prompt references, assessment records and analysis scripts.
- [Open in Overleaf](overleaf.html) submits the LaTeX archive using the [official import form](https://www.overleaf.com/devs). The site has no account sign-in or server component.

See each benchmark's original sources for applicable terms. Prompt references belong to their respective datasets. The video examples were rendered for this study.
