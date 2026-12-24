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
2. Remove duplicate addresses: `python3 jobs/dedupe.py build/export.csv`.
3. Find people with no recorded consent: `python3 jobs/check_consent.py build/deduped.csv`.
4. Run the tests: `python3 -m pytest -q`.
5. Load into the new table: `python3 jobs/load.py build/deduped.csv --table subscribers_v2`.
6. Rehearse the send: `python3 jobs/send_weekly.py --table subscribers_v2 --dry-run`.
