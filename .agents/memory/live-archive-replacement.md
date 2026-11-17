---
name: Live archive replacement
description: Why preview archive edits must be verified separately on the published site.
---

Do not treat republishing or the development-data setup option as proof that an existing live archive was replaced.

**Why:** The user chose the preview poems for the published archive, but the production database retained the old poems after publishing guidance.

**How to apply:** Read production rows to verify the result. Agent production database access is read-only; use the documented production SQL console for user-run row edits rather than adding a reset endpoint or startup data replacement.
