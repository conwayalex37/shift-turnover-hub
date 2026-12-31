# Shift Turnover Hub v2.7

A browser-local handover board with five views. Upload the files as supplied. No build, package installation or keys are needed.

## Update your existing GitHub Pages site

1. Keep a copy of your current site files. Check that you are on the branch and in the folder your Pages site already uses.
2. Extract the ZIP. Replace `index.html`, `styles.css`, `app.js` and `README.md` together in that folder. Commit the four files together. Do not upload the ZIP itself.
3. After the deployment finishes, reload your existing Pages URL. The bottom of the sidebar should say **Local workspace · v2.7**. On a phone, open the menu to check.
4. If you still see the old version, check the deployment's commit and publishing folder, then hard-refresh the page. Keep your browser's site data intact.

The release reuses the previous passdown, issue, notification and layout storage keys. Visit the same URL in the same browser profile to see your earlier entries. Opening the downloaded HTML locally, using private browsing or changing devices can show an empty workspace.

## At turnover

- **Overview** shows the current shift's latest post first. If it has no post, a previous handover is labeled with its own date and shift. Day shift starts at 6 AM and night shift at 6 PM using the device clock. A night shift belongs to the date it started. Set all workstations to the intended time zone.
- **New passdown** accepts a report exactly as written, including a blank report. The original remains available under **Passdowns → Shift posts**. All shift posts can also be searched in **History**. A post assigned to another shift is saved under that shift.
- **Organize by site** is optional. It uses local text rules. Review the site, priority and action for each entry. Shared headings create independent entries. A suggested match updates the selected open issue if approved. Choose **Create new** for a distinct issue or **Post only** to exclude one from tracking. Changing the report text clears the preview. Organize again to regenerate it.
- **Open issues** shows tracked items. Confirming an item or posting a new issue note restarts its 12-hour review. Overdue issues stay open. Dragging to Must know also marks the item critical. Use the section and priority menus to set either independently. **Resolve** and **Close issue** retain records under **History → Resolved & closed**. Reopen from there if needed.
- **Sites** shows matching reports and issue details above the directory. Hover or focus for a preview, then click or tap to read the full record. Site dates use the issue update date or the original report date.
- **Management Updates** has a separate posting form for all sites, ROC or a specific site. Enter your display name in the sidebar. Required acknowledgements are tracked by name. Amending the instruction keeps the previous version and requests fresh acknowledgements. Marking an instruction no longer valid keeps a warning and stops reminders. Restoring it requests fresh acknowledgements if required. Replies stay with the directive.

## Quick check after uploading

Use made-up information in a separate test browser profile. Try this sample in **New passdown**.

```text
# OFF-SHIFT 12/31
- Avalon and Hanford: Practice briefing at 15:00.
  Bring the sample checklist.
- Lost Hills 1: Training materials available.
```

1. Choose **Organize by site**. Expect three entries, with the checklist included at both grouped sites. Submit and confirm one complete post appears in Overview. Refresh the page.
2. Confirm that the layout menu changes the display. Try Read aloud, Pause, Resume and Stop on a device with a speech voice.
3. Resolve only the Avalon entry. Verify Hanford remains open. Reopen Avalon in History.
4. Publish a separate ROC notice, reply, acknowledge and amend. Verify the old text is retained and the new version needs acknowledgement. Withdraw it and confirm that the warning remains.
5. Add a small test file to a post, reload and download it on the same device. Try a second tab in the same browser profile for local update notices.

## Boundaries

- Posts use localStorage. New file contents use IndexedDB, with a 10 MB limit per submission. Older filename-only entries cannot be recovered from their names. Browser storage can fill up or be cleared. Keep separate copies of important information.
- Same-browser tabs can refresh from local changes. There is no shared database, cross-device synchronization, email delivery, authentication, enforced manager permissions or central backup. Display names are self-entered. The organizer uses site names and text similarity. Read aloud uses the device's speech service.
- The site directory is included in the downloadable source. Check that the roster is approved for your repository's visibility. Use fictional posts for testing. Keep sensitive operations, files and credentials off public pages.
- For a live ROC rollout, use an approved shared backend with authenticated roles, protected attachments and retained history before relying on the hub for turnover.

