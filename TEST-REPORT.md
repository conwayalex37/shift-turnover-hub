# v3.0 release checks

Local checks completed on December 31, 2026. These checks used synthetic notes and accounts. No live project or production account was accessed.

| Area | Passed locally |
| --- | --- |
| Browser | Chromium navigation across all eight sections at 1440, 1024 and 390 pixels. Sidebar, top and dock controls. Classic, Workspace and Focus. Panel ordering, folding, hiding, width and dark mode after reload. |
| Posting | All 44 site names, multi-site splitting, equipment subheadings, correction, reordering, post only, blank posts, explicit priorities, editable rules, context exceptions, submit and immediate Overview. Compared approved entry markup to the published and historical rows. |
| Draft | Two Chromium sessions with separate member IDs edited the same shift concurrently and converged. Both contributors appeared. Duplicate publishing was rejected. Checked local reload, comments, version restoration, attachment preview and direct publication of rich headings and tables. |
| Follow-ups | Create and link to issue, complete, snooze, pause, resume, inspect history and close linked issue. Database checks included weekday recurrence across a year boundary, assignment checks and invalid schedule changes. |
| Management | Role checks, required acknowledgement, replies, amendment, fresh acknowledgement, withdrawal and restoration. Simulated notifications and roster receipts. |
| History and sites | Calendar boundaries, multiple posts, quick/full view, previous dates, active-only, pinning, search by log ID, issue detail, update, resolution, reopening and preservation of original posts. |
| Attachments and reading | Image and text previews, DOCX text extraction, two-page PDF engine, ordered steps, captions, reordering, expansion and amended guides. Checked print styles, speech controls using a test voice and unsupported speech fallback. |
| Storage | Local error handling, rollback and cross-tab changes. Fresh SQL installation and migration of a v2.9 test database containing a post and team members. Checked private preferences, standing reminder controls, membership, stale edits and duplicate draft tokens. |
| Timing | Tested both Arizona reminder windows, midnight and the outgoing night shift date. Checked the overdue review timer. |
| Optional AI | Transpiled the Edge Function and exercised allowed and denied origins, membership checks, classification and procedure response handling with mocked requests. |

The team tests connected the browser to the supplied SQL using an embedded PostgreSQL test environment and simulated authentication and storage schemas. The actual Supabase service, hosted object storage, GitHub Pages publishing, live OpenAI results, operating-system notification delivery, physical audio, printers and long-running multi-shift load still require a pilot. Other browsers and assistive technologies were not comprehensively tested.

An initial capture of the restored workspace exceeded a five-second screenshot timeout. The local and team browser runs completed with a longer capture allowance. The tests measured functional behavior only.

Keep the existing operational communication and escalation channels active while validating the deployed system. The hub does not control equipment, monitor telemetry or guarantee alert delivery.
