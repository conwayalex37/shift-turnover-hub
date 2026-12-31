# Shift Turnover Hub v2.9

This package adds the Sites workspace, Arizona shift reminders and a shared team option to v2.8. Start with fictional test posts.

## Choose your setup

**Local preview** works with the blank config.js supplied. Open index.html or replace the web files on your existing Pages site. You can try Sites, reminder timing, the inbox and local acknowledgements. Other devices will not receive local posts.

**Team mode** needs an approved Supabase project with the included database setup. A manager and an operator must both sign in to the same project for shared alerts. There is no default password. You can prepare this before updating GitHub.

## Turn on team mode

1. In a new, dedicated [Supabase project](https://supabase.com/dashboard), open the SQL Editor. Paste and run the unmodified contents of `setup/01-team.sql` once. This creates private records, a private file bucket, a team membership table and the functions the hub uses. It expects a new project.
2. Under Authentication, disable public signups and use your approved account provisioning process. Create an email/password user for each person, including a test manager and a test operator. Ensure the test accounts can sign in. The hub provides sign-in only. Account creation and password recovery are administered outside the hub.
3. Open `setup/02-member.sql` privately in the SQL Editor. Replace the example email, name and role with those of an existing Authentication user. Run it once per person. Use `manager`, `supervisor` or `operator`. Use unique names for the manager's receipt list. Rerunning it updates the person's role and reactivates the account. The last comment explains deactivation.
4. In the project's Connect dialog or API settings, copy the project URL and **publishable** key. Edit the two empty strings in `config.js`. The URL should look like `https://your-project-ref.supabase.co` with no trailing slash. The publishable key starts with `sb_publishable_`. Never put a secret key, service role key, password, access token or actual roster in this file. See [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys).
5. Replace the files in the same GitHub Pages publishing folder as before. Upload `index.html`, `styles.css`, `app.js`, `config.js`, `supabase.js` and `SUPABASE-LICENSE.txt` together. Keep the setup folder and edited SQL private. The ZIP itself is not a website. Keep your configured copy of config.js for future updates.
6. Refresh the existing URL after Pages deploys. Team mode must ask for sign-in and show **Team connected** after login. **Local preview** means the browser is working independently. Keep test and operational data separate. Check the project, member assignment and loaded config before posting if that label is unexpected.

The existing site directory is embedded in the web files and remains visible to anyone with repository or page access. Verify approval before publishing it. Team mode starts with its own records. Existing local records and files stay in their original browser and are not automatically uploaded. Keep a backup before changing deployments.

## At turnover

- **Management** is for directives, separate from shift posts. Managers and supervisors publish, amend, withdraw and restore notices. All active operators receive required notices. The audience field labels the subject site or ROC and does not limit who can read it. A directive stays in the alert list until that operator acknowledges its current version. Amending or restoring it starts a new review. Managers can expand the acknowledgement count to see who is still outstanding. The count uses the current active operator roster. New operators also see earlier standing notices.
- **Alerts** opens from the bell. Clearing recent activity leaves required acknowledgements and outstanding reminders in place. Informational and withdrawal notices can be marked read per browser. Only required acknowledgements are shared receipts. Managers should follow up directly on outstanding items. An acknowledgement does not establish comprehension.
- **Desktop alerts** are optional. Select the bell, choose Enable desktop alerts and allow notifications on each workstation. The desktop message uses generic wording. The hub must stay open and signed in. The team connection checks for updates about every 15 seconds and on focus. Device sleep, browser throttling, connectivity and notification settings can delay or suppress delivery. There is no email or closed-browser push service.
- **Shift reminders** run on Arizona time (America/Phoenix) using the workstation clock. Operators see a banner at 5:45 AM for the outgoing night shift and 5:45 PM for the outgoing day shift. The reminder runs until 6 or until the shift has any saved passdown, including a blank one. A night shift belongs to its starting date. During the reminder window, selecting the banner opens the outgoing shift's form. No schedule roster is assumed, so any operator signed in during that window is eligible.
- **Sites** lists eight locations initially, critical and open first. Search, select Open only, or expand the directory. Today, Yesterday, All dates and the date picker use report dates for posts and last-update dates for individual issues. Open issues outside the selected date are shown separately. Quick view shows short descriptions and expandable reports. Extended opens the full handovers and shows issue detail. On phones the selector stays above the feed.
- **Passdowns** accepts the report as written. Organize by site is optional and uses local text rules. Check the proposed site and issue match before submitting. Editing the source clears the previous preview. Confirm or resolve tracked items at the 12-hour review. Overdue issues stay open.
- **History** retains the calendar, Quick glance, Full view, original reports, site search and resolved issue list. Night shifts appear on the day they started.
- New attachments have a 10 MB total limit per post. Local mode uses IndexedDB. Team mode uses a private bucket shared by team members. A failed submission after a successful file upload can leave an unlinked file. Have the project administrator manage retention. The bundled client is @supabase/supabase-js 2.121.0.

## Verify before rollout

1. Use two separate browser profiles. Sign in as a supervisor in one and an operator in the other. Enable desktop alerts in the operator profile.
2. Publish a required test directive. Check the operator sees the bell and a banner, even after clearing recent activity. Open the alert, reply, then acknowledge it. Confirm the receipt on the supervisor's screen. Amend the text, verify it prompts again, then withdraw the test directive.
3. Post a fictional grouped handover. Verify the other account sees the same post and both sites. Check Yesterday and Today and open a file from the second account. Test the reminder near turnover with a shift that has no post.
4. Sign out when leaving a shared workstation. Validate access, backups, retention, provider limits and notification reliability with your administrator before using this as an operational channel. Keep existing critical communications in service during testing.

