---
number: 10
title: Swallowed error
kind: triggered
trigger: swallowed
question: Which failure will nobody hear about now?
why: An error that is caught and dropped looks exactly like success.
good: If `sendReceipt` fails we carry on and write a log line. Nobody watches that log, so a customer could wait for a receipt that never comes.
weak: Added error handling.
art: chain
picture: A chain with one link missing.
---
