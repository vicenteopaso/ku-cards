---
number: 7
title: Interface change
kind: triggered
trigger: interface
question: Who already calls this, and what breaks for them?
why: Your tests cover your side of the call. Theirs find out in production.
good: `GET /orders` no longer returns `total`. The mobile app reads it. I found that by searching our repositories and cannot see partner code.
weak: It is backwards compatible.
art: telephone
picture: A candlestick telephone without its receiver.
---
