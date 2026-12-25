---
number: 40
title: 3 a.m.
kind: release
question: If this breaks at 3 a.m., what do you check first?
why: Whoever is on call will not have today's context.
good: The `import_runs` table. If the newest row has no end time, the job died half way and is safe to run again.
weak: Check the logs.
art: candle
picture: A candle in its holder at night, without its flame.
---
