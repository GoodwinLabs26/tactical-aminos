# Affiliate links

Install this update after the Product Sales update. No Firebase deployment or database migration is needed.

## Test locally

Admin > Discounts & referrals: create or edit a Referral code and choose the customer who receives credit. Copy affiliate link is available in the code list and Referrals view. General discount codes do not get affiliate buttons.

Copied links use the real website, for example https://www.tacticalaminos.com/?ref=MARK10#shop . For local testing, replace only https://www.tacticalaminos.com with http://localhost:8000 . Keep the rest of the link.

Use an existing active code. Open its local link, sign in or create an account, and add a product. The code should be selected and validated automatically. The cart explains that first-order discounts do not combine with the code. Shoppers may choose another discount or no discount.

The latest valid link is remembered in this browser for 30 days. Changing devices or browsers does not transfer it. When browser storage is blocked, it still works during the current page visit. A later referral link replaces the earlier code. Malformed links do not replace a remembered code.

The server checks code activity, dates, usage limits and sale exclusions. An unavailable code shows an error; shoppers can choose a different discount. Links never bypass sale exclusions. Referral credit remains attached to the code actually submitted and is counted once only when the order is marked paid. This does not add click tracking, affiliate payouts, or an affiliate account portal.

## Publish after checking

```sh
git add affiliate-links.js admin.js checkout-ui.js tests/affiliate-links.test.js tests/ui.test.js AFFILIATE-LINKS-SETUP.md &&
git commit -m "Add shareable affiliate links and automatic code selection" &&
git push origin main
```

107 automated tests passed. No live orders or emails were created during development.

## Search and cart confirmation

Use Find a registered customer to filter by name or email. The current selection is preserved. If more customer records are available, use Load more registered customers without leaving the form, then continue searching. Only registered customers can own referral codes. Imported mailing contacts must create an account first.

Referral links carry through signup and apply automatically after an item is added. A green cart message identifies the applied code and percentage; the order summary shows actual savings on eligible products. Customers may choose another promotion. Code validation failures remain visible and do not claim a discount was applied.
