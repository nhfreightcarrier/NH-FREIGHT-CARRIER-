NH FREIGHT CARRIER – Document Expiry Alert (Starter)

HOW TO RUN
1. Extract this ZIP file.
2. Open the extracted folder in VS Code.
3. Open index.html using Live Server (recommended) or double-click index.html.
4. Add vehicles, expiry dates, and Owner/Staff mobile numbers.

WHAT WORKS IN THIS STARTER
- Dashboard counts and upcoming/expired document list
- Add, edit, delete vehicle records
- Six document types: TAX, FITNESS, INSURANCE, POLLUTION, PERMIT, NATIONAL PERMIT
- Add multiple Owner and Staff recipient numbers
- Export vehicle/document data as CSV
- Four-reminder schedule is displayed: 7, 3, 1 and 0 days

IMPORTANT LIMITATION
This is a browser-based starter. Data is stored in this browser's localStorage and is not yet shared between devices. It does NOT send real SMS. Live SMS requires a server-side database/API, a daily scheduler (e.g. n8n), an SMS gateway, and applicable Indian DLT setup/approvals. Never put an SMS API secret in app.js or other browser-side code.

NEXT DEVELOPMENT STEP
Connect a secure backend/database and n8n daily workflow. The workflow should check each document's expiry date, send each of the four reminders once per document-renewal cycle to all active recipients, and save SMS delivery status/history. When a document is renewed, update the expiry date and reset the reminder cycle.
