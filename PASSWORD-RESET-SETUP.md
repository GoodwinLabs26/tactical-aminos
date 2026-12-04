# Password reset delivery

This update routes website and admin-login password reset requests through the existing Resend sender. Firebase still generates and handles the secure reset link. Sending a request does not change a password, delete an account or affect orders. Firebase Console's own reset button still sends through Google; use the website recovery form for Resend delivery.

## Install and deploy

Unzip this update in the project root. Run the build and full test suite, then deploy `functions:requestPasswordReset,functions:adminPasswordReset` to project `tactical-aminos`. These functions reuse RESEND_API_KEY and SHIPPING_EMAIL_FROM; no OpenAI key or new email key is needed. Keep Resend click tracking disabled for the sending domain so sensitive reset links are not rewritten.

Before publishing the frontend, open http://localhost:8000/admin.html, sign in, select Customers, and use Password recovery. Enter the customer's existing Firebase Authentication email. Send password reset, then select Check delivery status. The customer opens the secure link and chooses their own password; test their sign-in afterward. Do not share reset links or passwords. If the runtime cannot generate a link, inspect its Firebase Authentication permissions rather than deleting the user.

Status 'accepted' means Resend accepted the request. 'Delivered' means the recipient mail server accepted it, not that it reached Inbox. A sending-only Resend API key may prevent retrieval; the form explains this and directs you to Resend's Emails dashboard. Check bounced/suppressed/failed messages there. Email delivery cannot be guaranteed by switching providers.

The public form deliberately gives the same answer for unknown, disabled and existing accounts. Admin requests are authorized against config/admin.uid and additionalUids. Requests are limited to one per minute and three per hour per address, ten per hour per requesting IP, and 200 per UTC day overall. Password reset URLs are not stored in Firestore, returned to browsers or logged by this code. Rate-limit/status collections remain private under the existing deny-by-default rules.

After testing locally, commit and push the included frontend and backend files to publish the website changes. No Firestore rules change is needed.
