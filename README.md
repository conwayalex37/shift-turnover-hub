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
