---
number: 3
title: New external service
kind: triggered
trigger: service
question: What happens when the service you now call says no?
why: It will be slow, refuse you or disappear, usually at the same time as something else.
good: If `api.stripe.com` times out we show the retry page and charge nothing. I did not test the rate limit response.
weak: Errors are handled.
art: plug
picture: A plug on its cable, reaching for a socket that is not there.
---
