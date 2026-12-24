1. CARRY ON: 4,812 rows exported matches the expected figure of about 4,800.

2. CARRY ON: 4,812 minus 31 duplicates gives the 4,781 rows kept, and the deprecation warning does not affect that count.

3. STOP: Zero empty consent fields is wrong on its face when old web-form signups are known to have none, so I would check the consent column in both CSV files, look for those signups and find out whether the export, the dedupe or the check is losing or misreading the blanks, and send nothing until they are identified.

4. STOP: 12 tests were skipped when only a couple should be, so I would rerun with `python3 -m pytest -q -rs` to see why and get the ones that don't need a mail server running and passing.

5. STOP: The supposedly new table already holds 5,102 rows written 3 days ago, so I would choose quit, then find out who wrote them and why before anything is overwritten or appended.

6. CARRY ON: The dry run sent nothing and its 4,781 recipients match the deduplicated rows with no suppressed addresses, though if fixing step 3 or 5 changes who is in the table, it needs rerunning before any real send.
