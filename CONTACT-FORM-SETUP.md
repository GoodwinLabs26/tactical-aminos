# Contact form

Install after the product sales and affiliate updates. No Firestore rule or index changes are needed. Uses the existing RESEND_API_KEY secret and SHIPPING_EMAIL_FROM sender setting.

Deploy functions:sendContactMessage after building and running the tests. Then open http://localhost:8000/#contact with your local server running. Submit one test message and check tacticalaminos@gmail.com, including spam. Reply should address the email supplied in the form. This sends a real message to Mark, even from localhost. No automated customer confirmation email is sent.

Typical response time: 0–2 hours. Name, email, subject and message are required. No sign-in required. The endpoint has server-side field limits, a honeypot and a limit of three new messages per network address per 15 minutes. Repeated attempts at the same unchanged submission reuse the email provider's idempotency key, with a 23-hour retry cutoff. Failed messages retain their text. Success means the provider accepted the message, not proof of inbox delivery. Invalid submissions and delivery errors do not claim success.

contactLimits and contactReceipts are server-only collections protected by existing catch-all deny rules. They store hashed identifiers, payload fingerprints, timestamps and status, not message bodies or raw IP addresses. This release does not add CAPTCHA or a dashboard inbox. Mark reads and replies using email.

After a successful local email test:

```sh
git add app.js index.html styles.css firebase-service.js contact-form.js functions/index.js functions/contact-functions.js functions/contact-service.js tests/contact.test.js CONTACT-FORM-SETUP.md &&
git commit -m "Add contact form and confirmed response time" &&
git push origin main
```

112 automated tests passed. Development did not send any live email.
