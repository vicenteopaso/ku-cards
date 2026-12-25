---
number: 2
title: Data or schema change
kind: triggered
trigger: data
question: What happens to the data that already exists?
why: New rows follow the new rules. Old rows were written before anyone knew them.
good: `orders.status` is nullable, so the 40,000 old rows stay empty. The report page treats empty as open. I have not run the migration on a copy of production.
weak: The migration handles it.
art: table
picture: A cabinet of card drawers with a new column of blank ones.
---
