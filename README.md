# Shift Turnover Hub v3.0

The incoming operator opens **Overview** and reads the approved handover in one post. The heading shows the current Arizona shift. The post has its own date, shift, submitter and contributors. “Previous handover” means the current shift has yet to submit.

## Choose the installation that matches your site

| Current site | Before uploading |
| --- | --- |
| Local preview, trying the layout | Keep the included blank website/config.js. Use fictional notes. Changes and files remain in that browser profile. |
| Team connected on v2.9 | Back up the database, file bucket and published files. Keep the old configured config.js. Test PRIVATE/03-upgrade-v2.9.sql on a copy, then run it once in the project SQL Editor. Use the same project settings in website/config.js. |
| First shared installation | Follow the team setup below. A new Supabase project starts empty. Browser records stay local. |

**Publish only the contents of website/** to the folder that currently serves your GitHub Pages index.html. Keep index.html at that same level. Upload every script, stylesheet, font, icon and license together. Exclude PRIVATE, the ZIP, instructions and test files. You do not need to install Node or run a build.

Keep any existing public project URL and publishable key in config.js. Publishing the blank template by mistake switches the display to Local preview. Restore the configured file to reconnect. Never include a password, service-role key, API secret, roster or real handover in the public files. The supplied 44-site directory is embedded in app.js and visible to visitors and repository readers. Confirm the directory is approved for that audience. Use restricted hosting if the directory is private.

Wait for your Pages deployment to finish. Open your existing address, refresh and check the sidebar footer for **v3.0**. If you still see the previous build, check the published branch and folder, then hard refresh or open the existing URL with ?v=300h appended. Team mode should present sign-in and then **Team connected**. Have everyone reload at cutover. Avoid mixing old and new clients. Older clients cannot interpret the new record types.

## Team setup

1. Use a dedicated, approved Supabase project. For a fresh project run PRIVATE/01-team.sql once in the SQL Editor. Existing v2.9 projects use only the upgrade file in the table above. The scripts create private tables, synchronization functions and access checks. The fresh script also creates the attachment bucket and policies.
2. Disable open registration. Create individual email/password users in Authentication. For each person, edit a private copy of PRIVATE/02-member.sql with their email, name and role. Run it in the SQL Editor. The last comment shows how to deactivate access. Account creation, password resets, role changes and offboarding are administered outside the hub.
3. Use operator for each person who must acknowledge management communications. Supervisor, manager and admin can publish and revise communications, review acknowledgements, manage priority rules and set standing reminders. Admin has the same application privileges as manager. Each active member can read the team's operational posts and files. Audience labels help find information. They do not restrict access. Separate accounts keep acknowledgements attributable even when operators submit a shared report.
4. Set the two values in website/config.js to your HTTPS project URL ending in .supabase.co with no trailing slash and your public sb_publishable_ key. Leave the setting names unchanged. Only these public connection settings belong in this file.
5. Publish as described above. Verify with two distinct browser profiles before operational use. The team features require a working connection. Keep using the existing communications process during the pilot.

## Optional AI

The local site organizer, priority rules and step builder work without an API key. AI requires an approved external service and can incur costs. To enable it, deploy PRIVATE/organize-procedure.ts as the index.ts of a Supabase Edge Function named organize-procedure. Set ROC_ORIGIN to the exact deployed origin, such as https://example.github.io, with no repository path or trailing slash. Set OPENAI_API_KEY as a server-side secret. ROC_MODEL is optional. The function uses the Supabase project environment and verifies active membership using the user's bearer token. Check your project's function gateway settings against its token type and test with a signed-in member.

AI suggestions sends the parsed notes and site names after confirmation. The guide tool can send text, captions, filenames and optional file contents. Send only material authorized for that service. AI may be wrong. Compare each priority, site, value, warning and step to the source before publishing. The team can keep using the local controls if the function is unconfigured.

## Pilot checklist

- Sign in as supervisor and operator on separate profiles. Publish a fictional required ROC update with a sample file. Verify the alert, preview, comment, acknowledgement and receipt. Amend it, re-acknowledge and withdraw it.
- Have two operators edit the same live draft. Wait for “Shared · saved” before one person submits it. Confirm both names and the same approved text in Overview, Sites and History. Test a new attachment from the other account.
- Add a fictional recurring follow-up linked to an issue. Check the scheduled time and owner, complete one occurrence, then close the issue. Confirm that the schedule ends and history remains.
- Check the 5:45 reminder on a shift without a post. Confirm desktop permissions and voice playback on each workstation. In-app alerts, desktop notifications and posting are separate checks.
- Confirm access, backup coverage, data retention, usage limits and recovery with your administrator. Practice restoration on a copy before cutover. Roll back the web package and database together if needed. Preserve any new records before reverting.

See OPERATOR-GUIDE.md for controls and TEST-REPORT.md for what was verified.

PRIVATE/source contains optional developer sources for the bundled editor and file preview tools. The prebuilt website files are ready to upload.
