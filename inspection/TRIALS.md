# Synthetic review record

The fixed protocol `independent-visual-editor-1.0` reviewed 24 distinct clip-and-brief combinations twice in isolated scratch queues. These are development fixtures based on seven short animations. They do not represent an independent estimate of accuracy on real footage. The cube description accepts a die as a cube when no other appearance was specified.

| Expected result | Accepted | Returned for edits | Wrong decisions |
| --- | ---: | ---: | ---: |
| Suitable for delivery | 5 | 0 | 0 |
| Needs revision | 0 | 19 | 0 |
| Unique cases | 5 | 19 | 0 |
| Both passes together | 10 | 38 | 0 |

Checks on both passes verified the expected decision, digest status, 48 decoded pictures, 47 adjacent frame comparisons, 17 visual responses, and valid time ranges on all findings. Only declined items had findings. A subsequent restart left the existing results untouched.

| Trial IDs, zero-based | Principal expected result |
| --- | --- |
| 0, 6, 11, 14, 16 | Accept the intended slide, static single die, static dice pair, moving cube or bouncing ball |
| 1, 12, 13, 17, 20, 21 | Wrong object, including same-color substitutions |
| 2, 19 | Action missing from a held picture |
| 3, 23 | Unmotivated drift, including a 110 px upward shift |
| 4, 22 | Discontinuity with a 50 px jump detected around 1.33–1.67 s |
| 5 | Two subjects where three are specified |
| 7, 18 | Incorrect color |
| 8 | Direction reversed |
| 9, 15 | Straight translation in place of rotation |
| 10 | Flat illustration supplied for a photographic request |

An early development version returned a valid slide because it misread “single” as an action. It also added an erroneous action finding to a close-up. Those two text parsing mistakes were corrected before fixing the protocol. A model-only action judgment sometimes inferred rotation even on sliding dice. The fixed protocol uses tracked internal motion to check that inference. Unavailable or damaged video was tested separately in four cases, all correctly returned for edits.

The final run used `bash run.sh 6 scratch/suite.py 0 12 48` from the review root. See `README.md` for the method, resource measurements and limitations. To check the fixed implementation, run `sha256sum --check app/protocol.sha256` from this directory's parent.
