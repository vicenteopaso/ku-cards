---
number: 6
title: New variable or secret
kind: triggered
trigger: env
question: What has to be set before this runs anywhere but here?
why: It works on the machine that already has the value. Every other machine finds out later.
good: `PAYMENTS_KEY` must exist in staging and production before the deploy. Without it the app stops at startup with a clear message.
weak: Added the config it needs.
art: setting
picture: A place laid with plate and fork. The knife is missing.
---
