# When the next session runs on a cheaper model

A cheaper model tends to explain a surprising result away. Write down what it
should see before it starts, so a surprise stops the run. Add the following to
the next prompt.

Tested on a six-step invented task. Sonnet 5.6 and Opus 5.6 stopped and carried
on in the right places every time, with and without ranges. A smaller model did
not: 7.7 of 8 with ranges, 7.3 without (three runs a side, answers not
published). So treat this as cheap insurance for a long or unattended run, not
as a proven gain.

**1. An expected range beside each step.** Next to the step, not in a separate
list. Say where the number comes from and what it counts.

```
3. Run the export query.           Expect 35-50 rows (one per active account).
4. Run the test suite.             Expect 120 passed, 0 failed, 2 skipped.
5. Rebuild the summary page.       Expect the total to match step 3 within 1%.
```

Ranges are for reading results, not targets. Say so in the prompt: do not pad
toward a number, and do not stop early on reaching it. Where you can, add one or
two facts to spot-check ("row X must contain Y"), so a wrong run that lands in
range is still caught. Do not give run times as expectations.

**2. Stop when a result falls outside its range.** Write it in these words:

> If a result is outside its range, stop. First check that the thing which
> produced the number can see what it counts: read the query or the script. Then
> escalate with the step, the range, what you got and what you checked. Do not
> adjust the range yourself.

**3. Escalate what is not covered.** One line, also in these words:

> Any decision this prompt does not cover: stop and escalate. Do not improvise.

Say what "escalate" means here: which stronger model to start, or that the
session stops and waits for the owner. A new advisor starts with no memory of the
session, so the message to it must state the task, the choice and the evidence.

Before you hand over, search your prompt for "decide", "choose", "figure out",
"as needed" and "appropriate". Each one is a judgement you left to the cheaper
model: turn it into a rule or a range, or name it as a reason to escalate.
