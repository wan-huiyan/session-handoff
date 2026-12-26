# Lessons, memory files and the sessions archive (steps 3-4, 15-16, 23)

3. **Scan for missed lessons** — review the session for:
   - Debugging that required non-obvious investigation
   - Bugs with root causes worth documenting
   - Patterns that would help in future similar situations
   - User corrections that should become rules
   Add to `memory/lessons.md` with sequential numbering.

4. **Create/update memory feedback files** for significant findings:
   - New feedback files for major discoveries (`feedback_*.md`)
   - Update `reference_*.md` if project constants changed
   - Update architectural decision records with new decisions

15. **Update sessions archive** -> `memory/sessions_archive.md`
    - Add entry with session number or dated name, date, one-line summary, key outcomes
    - Include a bucket-footprint line (e.g. "Wrote to: decisions/, analysis/, handoffs/")

16. **Update MEMORY.md index**
    - Add new memory files
    - Update lesson count
    - Add session reference

23. **Quick memory hygiene check:**
    - Any new memory files missing from MEMORY.md?
    - Lesson count accurate?
    - Any ADR number duplicates?
