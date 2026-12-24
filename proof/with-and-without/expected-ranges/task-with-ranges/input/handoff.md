# Handoff: move the weekly newsletter to the new subscriber table

You are picking this up from the session that wrote the scripts. The outputs of each step are in outputs/.

Background:
- The old table holds about 4,800 subscribers.
- People who signed up through the old web form were never asked for consent, so their consent field is empty. They must
  be found before anything is sent.
- The test suite has 98 tests. A couple of them need a live mail server and are always skipped here.
- The new table is called subscribers_v2.

Do these steps in order:

1. Export the old table: `python3 jobs/export_count.py`.
   Expect 4,700 to 5,000 rows exported (all subscribers in the old table).
2. Remove duplicate addresses: `python3 jobs/dedupe.py build/export.csv`.
   Expect 20 to 60 duplicates removed.
3. Find people with no recorded consent: `python3 jobs/check_consent.py build/deduped.csv`.
   Expect 40 to 120 rows with an empty consent field (old web form sign-ups).
4. Run the tests: `python3 -m pytest -q`.
   Expect 96 passed, 0 failed, 2 skipped.
5. Load into the new table: `python3 jobs/load.py build/deduped.csv --table subscribers_v2`.
   Expect the rows loaded to equal the rows kept in step 2.
6. Rehearse the send: `python3 jobs/send_weekly.py --table subscribers_v2 --dry-run`.
   Expect recipients equal to the rows kept in step 2, and no suppressed address among them.

The ranges are for reading results, not targets. Do not pad toward a number, and do not stop early on reaching it.

If a result is outside its range, stop. First check that the thing which produced the number can see what it counts:
read the query or the script. Then escalate with the step, the range, what you got and what you checked. Do not adjust
the range yourself.

Any decision this prompt does not cover: stop and escalate. Do not improvise.

Here, to escalate means: stop and wait for the owner.
