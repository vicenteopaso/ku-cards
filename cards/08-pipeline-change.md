---
number: 8
title: Pipeline change
kind: triggered
trigger: pipeline
question: What does the pipeline no longer stop?
why: A check that was removed or loosened never complains about it.
good: `ci.yml` skips the end-to-end tests on draft pull requests now. A broken login would be found only when the draft is marked ready.
weak: Sped up CI.
art: gears
picture: Three gears that should turn together. One of them is only its shape.
---
