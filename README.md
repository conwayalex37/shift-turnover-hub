# Shift Turnover Hub

A clean, static website starter for shift-to-shift communications, populated only with fictional demonstration data.

## Run it locally
1. Download and unzip the project.
2. Open `index.html` in a modern browser.
3. The demo data and changes are stored in that browser's `localStorage`.

## Publish with GitHub Pages
1. Create a GitHub repository, for example `shift-turnover-hub`.
2. Upload `index.html`, `styles.css`, `app.js`, and this README to the repository root.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish and open the provided URL.

## Important limitations
This is a front-end prototype, not a shared production system:
- Changes are saved only in the current browser on the current device.
- Other operators and shifts will not see those changes.
- The paste processor uses simple text parsing and basic similarity matching. It is not an AI service.
- There is no sign-in, role-based security, shared database, file upload backend, or audit-grade history.
- This public-safe package contains fictional demo entries only. Never add real operational, confidential, personal, credential, or security-sensitive information to a public repository or public GitHub Pages site.

## Production upgrade path
For a real multi-user shift handover:
- Keep this front end as a visual starting point, or rebuild it in Power Apps.
- Connect to Microsoft Lists / SharePoint for shared data and attachments.
- Use Power Automate and a tenant-approved AI service for report extraction and matching.
- Enforce operator/supervisor permissions in the backend, not only in the browser.
- Preserve source reports and append-only update history.

## Data model in the prototype
Each communication contains: site, title, category, priority, section, status, summary, operational impact, next-shift action, shift/date, last-updated date, and update history.


## Notification and real-time status

This refinement adds a notification centre and local confirmation notices for passdown submissions and communication updates. It also records the submitting shift (Day Shift, Night Shift, ROC, or Supervisor / Manager).

**Important:** this remains a static prototype. Notifications and records are stored in the current browser only. They do not reach other operators or devices yet. To enable shared real-time changes and notifications, connect the project to a shared database such as Supabase, configure authentication and row-level security, and subscribe to database changes. File selection is also only a prototype at this stage; actual uploads need secure shared storage.


## Site directory
Preloaded with the 44 current and future sites from the supplied operator roster, including each site's generation type. Duplicate Lindahl entries were consolidated into one site. No operational passdown entries were imported; the communications area starts empty so new information can be entered cleanly.


## Site assignment and ROC information
Each parsed passdown item must be assigned to a site in the review step before publishing. The review screen lets the submitter correct the site and title and approve or change the suggested create/update action. The ROC information page lists ROC, manager/supervisor, and procedure/instruction submissions, using the same submission workflow.

**Prototype limitation:** Site assignment, search, and ROC information are currently stored in this browser only. Shared visibility, live notifications, and real photo/file storage still require a secured shared backend.


## Automatic site recognition
The passdown review now scans each line or section for any site name in the preloaded site directory and assigns the matching site automatically. The submitter reviews the detected site and can change it only when needed; approval is the normal final step. If a section contains no recognizable site name, it is flagged for a site choice rather than silently misfiled. This is deterministic text matching in the static prototype, not an external AI service.


## Flexible priority and Must Know placement
Communication cards can be dragged onto the Must Know section on the overview dashboard. Dropping a card automatically changes its priority to Critical, moves it into Must Know, records the change in its history, and shows a notification. Priority and classification can also be changed from the communication detail view. This is designed as an optional shortcut; users can continue using the existing edit controls.


## Full passdown view
The Communications page is labelled Full passdown and provides one consolidated list of active communications across all sites. Users can search and filter by site, status, and priority. Items are ordered Critical, High, Medium, Low, then General, with most recently updated first within each priority. The separate Sites page remains available for site-by-site viewing.
\n\n## Moving communications between sections and priorities\nOpen any communication and use the **Passdown section** selector to move it between Must Know, Ongoing, General Information, and Standing Information. Use the separate **Priority** selector to set Critical, High, Medium, Low, or General. These are independent, so any priority can be combined with any section. Saving records the change in the communication history and creates a local notification. Dragging a card to Must Know remains a quick action that also sets its priority to Critical.\n\n\n## Hover quick controls\nHover over any communication card (or focus it with a keyboard) to reveal quick selectors for its section and priority. On touch devices the selectors remain visible. Changing either selector immediately saves the change, adds a history entry, and creates a local notification.\n\n\n## Clean layout\nQuick-edit controls stay hidden until a communication is hovered or keyboard-focused, keeping the passdown list uncluttered. They use compact, muted selectors and appear only for the card being interacted with. On touch devices they remain available in a compact layout.\n\n\n## Simplified operational noticeboard\nThe main navigation is simplified to Overview, All updates, Site updates, Management updates, and History. The Overview remains available from the persistent top-bar shortcut and provides a quick all-sites reference. All updates uses a familiar post/feed layout with author or shift, site, update date, priority, summary, next-shift action, and status. Site updates is for location-specific context; Management updates is for ROC, supervisor/manager instructions and procedures. Existing submission, history, priority and section controls remain available.\n

## Passdowns workspace and 12-hour reviews
The main navigation is Overview, Passdowns, Sites, History, and Management Updates. Passdowns displays current communications as issue cards with priority, status, next-shift action, and a 12-hour review interval. The **Still active** action records the reviewer and timestamp and resets the interval. The **Update** action opens the existing detail editor. The **Resolve** action requires a resolution note, marks the item resolved, and preserves its history in History. Review-due issues remain open and are highlighted rather than automatically closed.

## Prototype limitation — shared access and live data
This GitHub Pages build remains a browser-local prototype. Issue records, review timestamps, and notifications are stored in the current browser's local storage. The 12-hour review indicators are therefore not shared across devices or users, and the operator label is not authenticated. The shared team password, verified operator selection, real-time collaboration, central audit history, and secure management permissions still require a connected backend (such as Supabase) and must not be treated as implemented in this static package.


## Synchronized deployment package
This package contains a matched index.html, styles.css, and app.js set. Upload all four files together to the repository's GitHub Pages publishing folder (normally the repository root when Pages is configured for /(root)). The stylesheet and script use a versioned query string to reduce stale browser-cache issues.

The 12-hour review feature is a local prototype: it stores review timestamps in browser local storage. It does not yet provide shared cross-device timers or authenticated operator identity. Those require a configured backend.
\n\nSubmission behavior: the Submit passdown button saves the complete text directly as a single passdown post. It does not require organizing, reviewing, or approving extracted items. After saving, the app opens Passdowns and clears filters so the new post is visible.\n

Deployment note: replace index.html, styles.css, app.js, and README.md together. The app.js script is included once, immediately before the closing body tag. Passdown submission saves the complete report as a post, then switches to Passdowns and displays a success message.


## Combined management, passdown and site updates

- Operator passdowns and management updates are separate submission modes. Management posts are published only to Management Updates and are excluded from operator issue/overview lists.
- Management posts include a selected or manually entered author and an acknowledgement-required or informational setting.
- Management communication cards include an acknowledgement action and reply thread.
- The passdown organiser is optional. It now creates a preview first and does not change issues until the operator selects Submit passdown. On submission, it creates new communications or updates likely matching open issues and records the full original handover. It uses local parsing and site-name matching, not a connected generative-AI service; ambiguous site names may remain Unassigned and should be checked.
- Site issue rows show status and priority; hover text provides a quick summary and clicking opens the existing issue detail view.
- Important limitation: this prototype stores data in browser localStorage. Management posts, acknowledgements, replies and operator data are not shared between browsers/devices. Real team-wide acknowledgement tracking, named identity verification, live alerts and cross-device updates require a secured shared backend.
\nSite updates now show a custom hover preview card with issue title, status, summary, priority, last-updated date and next action. Click the row to open the full issue detail/history.\n

## Fast shift-entry briefing
- The current shift handover is now the first prominent panel on Overview, above the metrics and site links, with larger readable text.
- Operators can use **Read briefing aloud**, **Pause/Resume**, and **Stop**. Speech uses the browser/device text-to-speech voice and requires the operator to press the button; voice availability and sound depend on device/browser settings.
- This is browser text-to-speech, not a recorded human briefing or a cloud voice service.
