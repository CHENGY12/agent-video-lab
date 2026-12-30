# Agent Video Lab

## Study 07 · Per-prompt production in progress

[Screening room](https://chengy12.github.io/agent-video-lab/production/) · [Progress report](https://github.com/CHENGY12/agent-video-lab/blob/study-07-data/report.pdf) · [Data and Overleaf source](https://github.com/CHENGY12/agent-video-lab/tree/study-07-data) · [Selected original movies](https://github.com/CHENGY12/agent-video-lab/releases/tag/study-07)

4,550 briefs were registered for fresh four-second 720p renders. Each returned submission is eligible for up to ten edits. The independent visual editor sees the current movie and brief without downstream scores or review history. The dashboard separates produced, reviewed, accepted and unresolved cases. Early paired results include development work and unfinished cases. The six fixed examples are illustrative. See the timestamped data branch for partial coverage, comparisons with the earlier pipelines, and separately labelled public model records.

## Can an independent reviewer fix a video in ten revisions?

[Study 06 screening room](https://chengy12.github.io/agent-video-lab/inspection/) · [Report](inspection/report.pdf) · [Overleaf source](inspection/overleaf.zip) · [All submissions](https://github.com/CHENGY12/agent-video-lab/releases/tag/study-06) · [Scores and replay](https://github.com/CHENGY12/agent-video-lab/releases/download/study-06/scores.zip)

The agent saw the brief and current film. It was blind to the benchmark rules, previous versions, ratings and revision count. It accepted 86 drafts and 136 later cuts. The 4,328 remaining films reached ten edits. We kept their last cuts in every applicable test and released [7,551 unresolved findings](inspection/unresolved.csv.gz). The 48,350 submissions use graphics code, shared assets, some prompt annotations and a library of revision strategies. The producer sometimes revisits earlier procedural footage. No diffusion model generated the submitted films.

An independent AI compared 80 anonymized pairs from drafts flagged for subject or motion problems. It preferred 19 final versions and 20 drafts, with 41 ties. In a separate sample, another AI accepted only four of 40 previously approved films and requested edits to 28. Eight were uncertain. Both checks are exploratory and lack human ground truth. Compare a [recovered spinner](https://chengy12.github.io/agent-video-lab/inspection/?id=M0041#studio), a [lost ink pour](https://chengy12.github.io/agent-video-lab/inspection/?id=M0287#studio) and a [mistaken approval](https://chengy12.github.io/agent-video-lab/inspection/?id=V0538#studio). Open a video archive directly in the screening room to play every version in that suite. Files stay on your device.

## When should a video agent change tools?

[Eight paired examples](scale/examples.mp4) · [Blind comparisons](https://chengy12.github.io/agent-video-lab/scale/blind.html) · [Study 05 screening room](https://chengy12.github.io/agent-video-lab/scale/) · [Report](scale/report.pdf) · [Overleaf source](scale/overleaf.zip) · [Data](scale/data.zip) · [Render kit](scale/render-kit.zip) · [Full movies](https://github.com/CHENGY12/agent-video-lab/releases/tag/study-05)

A four-pass CG rerun produced 18,200 movies from 4,550 prompts. Another 13,679 alternatives test per-case selection. Seven custom reshoots revisit visible failures. The page synchronizes the previous final, R0–R3 and the automatic choice for every prompt. Published systems use archived evidence. The hand-tuned cases remain separate from the main experiment.


## How close can code get to live action?

[Screening room](https://chengy12.github.io/agent-video-lab/realism/) · [Revised edit](realism/cut.mp4) · [Four-way comparison](realism/compare.mp4) · [Report](realism/report.pdf) · [Reproduction kit](realism/render-kit.zip)

Four hand-tuned 3D studies revisit prompts from VideoPhy, EvalCrafter, VideoPhy-2 and PhyGenBench. Each has a basic render, a detailed pinhole view, a camera treatment and a previous 2D control. Two additional edits respond to visual feedback. The renderer uses code, scanned assets and procedural simulation without diffusion or source footage.

In 60 stills matched for resolution and sample cap within scene, the mean CLIP photograph-versus-render contrast rose by 19.26 units with detailed lighting and surfaces, then by 7.90 with the camera treatment. The units are 1,000 times a cosine difference. The pairwise model chose the camera treatment over the old animation on all four prompts. Eight of 24 comparisons were order-sensitive. These selected shots supply no human ratings or benchmark-wide estimate.

## Diffusion models and the code renderer

[Explore the comparisons](https://chengy12.github.io/agent-video-lab/evidence/#diffusion) · [Report, pages 13–15](https://chengy12.github.io/agent-video-lab/evidence/report.pdf#page=13) · [Paired differences](evidence/contrasts.csv) · [Published scores and sources](evidence/paper-scores.csv)

On the same 579 VideoPhy-2 prompts, the revised program passed both automatic tests on 11, compared with 84–114 for five published diffusion models. Among 154 object interactions, the program passed none. The interactive panel lets you inspect matched successes and failures for each comparison. A separate check pairs human and automatic labels on 2,895 identical reference clips. The program has no human labels.

Explicit layouts score higher than several published T2V-CompBench baselines. The code can read selected task annotations, and generation conditions differ. The paper tables, same-prompt comparisons and same-video judge audit are reported separately.

## Study 03 · Which improvements survive a change of evaluator?

[Interactive comparisons](https://chengy12.github.io/agent-video-lab/evidence/) · [Updated paper](evidence/report.pdf) · [中文实验摘要](evidence/summary-zh.md) · [Open in Overleaf](https://www.overleaf.com/docs?snip_uri=https%3A%2F%2Fchengy12.github.io%2Fagent-video-lab%2Fevidence%2Foverleaf.zip) · [Code and score tables](evidence/evidence.zip) · [New videos](https://github.com/CHENGY12/agent-video-lab/releases/tag/study-03)

The official VideoCon-Physics evaluator scored all 344 VideoPhy prompts across four revisions. Semantic adherence went up 6.05 points, while physical commonsense went down 2.48. With the VideoPhy-2 AutoEval model, only 11 of 591 revised animations passed both checks. An initial set of 98 scenes without planned foreground subjects or text received perfect physical scores, yet failed every semantic check.

The [scorecard](evidence/summary-zh.md) gives denominators and omissions for each benchmark. The analyses distinguish full automatic evaluators, ported components, a local replacement judge, released row-level data, and literature values. There is no single cross-protocol ranking.

The new chapter also includes same-code evaluation of 3,200 public GenAI-Bench clips, a paired counting stress test, temporal controls and 1,796 synchronized pairs. Every score is tied to its original test set or stated subset. No external model clips or weights are included.

## Study 02 · Four revisions

[Interactive study](https://chengy12.github.io/agent-video-lab/) · [11-page report](full/report.pdf) · [中文摘要](full/summary-zh.md) · [Open in Overleaf](https://www.overleaf.com/docs?snip_uri=https%3A%2F%2Fchengy12.github.io%2Fagent-video-lab%2Ffull%2Foverleaf.zip) · [Full-resolution clips](https://github.com/CHENGY12/agent-video-lab/releases/tag/full-v1)

Four Codex sessions authored animation programs for five public prompt collections. The authors reviewed selected frames and changed shared code between four complete renders. The site puts the four versions of every row on the same timeline. Open index.html offline in a browser with H.264 playback, or follow a case such as [K0261](https://chengy12.github.io/agent-video-lab/#case-K0261) or [T0050](https://chengy12.github.io/agent-video-lab/#case-T0050).

## Study 02 · Full input coverage

| Collection | Rows rendered | Original prompts retained | Four versions | Mean score change on original rows |
| --- | ---: | ---: | ---: | ---: |
| T2V-CompBench | 1,400 | 1,399 | 5,600 | +0.207 |
| PhyGenBench | 160 | 160 | 640 | +0.191 |
| VideoPhy, distinct captions | 344 | 344 | 1,376 | +0.047 |
| TC-Bench, text to video | 150 | 150 | 600 | +0.142 |
| EvalCrafter | 700 | 623 | 2,800 | +0.168 |
| Total | 2,754 | 2,676 | 11,016 | +0.173 |

The round-blind six-frame Qwen2.5-VL-3B-Instruct judge gave an average expected match score of 2.434, 2.491, 2.569 and 2.607 out of four. The paired mean gain was 0.173 with a 95% row bootstrap interval of [0.145, 0.202]. The median gain was 0.026. Scores fell on 1,102 original rows. The VideoPhy interval includes zero.

These are task-aware, stylized programs developed on the public inputs, including selected annotations. We report 78 substitutions separately. The comparison uses local evaluation protocols, together with two reproduced EvalCrafter CLIP components. It does not establish official leaderboard results or generalization to unseen prompts.

- [Per-clip scores and hashes](full/data/videos.csv), [paired intervals](full/data/summary.json), [category breakdown](full/data/categories.json) and [raw local inference records](full/data/raw.jsonl)
- [Two masked model reviews of 60 clips](full/data/reviews.json), [OCR output](full/data/ocr.json) and [preview checks](full/data/preview-checks.json)
- [Renderer, model evaluation and replay package](full/reproduce.zip), [report sources](full/overleaf.zip) and [master archive checksums](full/data/SHA256SUMS)
- [Noto Emoji artwork](https://github.com/googlefonts/noto-emoji/tree/3f09871afd5de7289104b2feb6192f5c196af32a/2D/svg), rasterized and partly recolored, with its [Apache 2.0 license](full/Noto-Emoji-LICENSE.txt)

## Study 01 · Pilot and separate VBench snapshot

How much does a video improve when a code-writing agent sees its output and edits the program? Explore 486 silent four-second clips and the paired evidence behind them. The Chinese interface and embedded metadata also work offline. Open `pilot.html` in a browser with H.264 support.

[Interactive comparison](pilot.html) · [Nine-page paper](report.pdf) · [中文摘要](summary-zh.md) · [36-second reel](reel.mp4) · [Overleaf project](overleaf.zip) · [Source and reproduction package](reproduce.zip)

### Scope

| Experiment | Evaluation units | Clips |
| --- | ---: | ---: |
| T2V-CompBench, PhyGenBench, VideoPhy, TC-Bench | 33 purposefully selected prompts, two masked model reviewers | 99 |
| EvalCrafter | All 50 text-labeled rows, 10 development and 40 test | 150 |
| Timed corner shots | 3 development, 12 initial test, 48 fresh layouts | 237 |

The separate [VBench snapshot](data/vbench.json) is reported for context. Its 6,610 dimension-level records cover 4,590 distinct videos. Seeds are not revision rounds. No cross-benchmark aggregate is used.

### Findings

Checklist performance rose from 187/198 to 196/198 individual decisions. Five prompt-level gains came from VideoPhy. The only loss was sensitive to frame sampling. On the 40 text test cases, full-frame OCR passed all five time points on 8, 18 and 19 clips. The post hoc reading experiment changed location, deskewing, scale and segmentation, with much higher results. For the 48 fresh shots, the four controllers succeeded within two frames on 12, 36, 36 and 48 layouts.

These are task-aware procedural animations. The authors knew the prompts. The experiment uses customized checks and does not supply official leaderboard scores, blind human judgments or compute-matched causal estimates.

### Files

- [Data and checksums](data/checksums.csv) provide 486 independent file digests and decoded metadata. [Clip data](data/clips.csv) connect them with their respective evaluation units.
- [Original reviews](data/reviews.json) and [post hoc full-frame review](data/dense-reviews.json) retain separate judgments. [Source snapshots](data/references.json) identify the benchmark inputs.
- [Paired estimates](data/statistics.json) include per-interval win, tie and loss counts, plus paired percentile intervals. The reproduction archive includes the original render scripts for each version, presentation order, prompt references, assessment records and analysis scripts.
- [Open in Overleaf](overleaf.html) submits the LaTeX archive using the [official import form](https://www.overleaf.com/devs). The site has no account sign-in or server component.

See each benchmark's original sources for applicable terms. Prompt references belong to their respective datasets. The video examples were rendered for this study.
