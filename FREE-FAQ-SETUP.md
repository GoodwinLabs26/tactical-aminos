# Free store FAQ helper

This update replaces the AI-chat package and also works if that package was never installed. Install after the Contact Form and Affiliate updates.

The helper runs entirely in the browser: no AI API key, subscription, external AI service, new Firebase function or per-question API charge. Normal website hosting traffic remains part of the existing hosting service. Your other site features still use Firebase as before.

Customers can click Shipping, Payment, Discounts, Accounts, Returns and COAs for immediate answers, or type keywords. Unknown questions point to Mark. This is labelled Store FAQ helper, not AI. It cannot interpret all natural-language questions or resolve follow-ups like a language model. It cannot access orders, make changes or provide dosing/medical advice. Conversations stay in page memory until cleared or reloaded and are not sent to Mark.

Install the ZIP, run the tests, then hard-refresh http://localhost:8000/#contact . Test topic buttons, typed shipping/password/refund questions, Clear chat and Contact Mark. No Firebase deployment is needed for this helper.

The previous functions/chat-*.js files are overwritten with empty retired modules and the paid function export and frontend callable are removed. AI-CHAT-SETUP.md is superseded. This prevents future normal deployments from requiring an OpenAI key for this helper.

If you already deployed askStoreAssistant to Firebase, local source changes alone do not remove that remote function. Remove that specific unused function through Firebase before considering the paid integration fully retired. If you never deployed it, no remote cleanup is needed. Do not delete any other store functions or secrets.

After local review, publish:

```sh
git add app.js index.html styles.css firebase-service.js policies.html store-chat.js store-faq.js functions/index.js functions/chat-functions.js functions/chat-service.js functions/chat-knowledge.js tests/chat.test.js tests/ui.test.js AI-CHAT-SETUP.md FREE-FAQ-SETUP.md &&
git commit -m "Replace paid AI chat with free browser FAQ helper" &&
git push origin main
```

Maintain the answers and keywords in store-faq.js when store policies change. 116 automated tests passed and the widget was checked in the browser. No paid API calls were made.
