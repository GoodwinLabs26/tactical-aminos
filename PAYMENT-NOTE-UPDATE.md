# Clear payment notes for both methods

PayPal and Venmo customer payment emails, checkout instructions and newly saved order payment snapshots now say exactly:

DO NOT TYPE PEPTIDES OR NAMES OF PRODUCTS IN THE NOTES SECTION. Just type the word PIZZA.

The payment email highlights this instruction in a larger bold bordered notice. The pizza emoji was removed from these instructions. Payment accounts and totals are unchanged. Existing emails already sent cannot be changed, and installing/deploying this update does not resend them or modify past orders.

After extracting, build and test, then deploy functions:notifyNewOrder,functions:submitOrder. Commit/push these website files through the normal GitHub deployment to update checkout wording:

```sh
git add site-settings.js functions/order-service.js functions/email-templates.js tests/email.test.mjs PAYMENT-NOTE-UPDATE.md &&
git commit -m "Clarify PIZZA payment note for PayPal and Venmo" &&
git push origin main
```

116 automated tests passed, including both selected payment methods and matching checkout/email instructions. No email was sent during development.

## Contact import

Mark-December-Contacts.csv is a separate import file, not website source. Keep it out of GitHub. It contains 85 unique email addresses from the uploaded October and December lists; no duplicates, rejected addresses or known-typo flags were found. Format validation does not prove an address can receive email.

In the live admin page choose Promotions > Contacts · import and manage > Contact file. Select Mark-December-Contacts.csv. Confirm the permission checkbox only if these contacts agreed to promotional email; otherwise leave it unchecked and they are imported pending confirmation. Select Import contacts. Existing records and unsubscribes are preserved. Importing does not send email or create login accounts. I prepared the CSV but have not uploaded it into the live store.
