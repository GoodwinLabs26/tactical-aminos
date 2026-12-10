# Homepage and COA library update

Adds the new homepage using the supplied blue-strike MP4, a featured collection with current member pricing and sales, founder introduction, COA links, bulk savings, shipping/support details, and expandable FAQs. The animation plays muted once, holds its final frame, offers pause/replay, and respects reduced-motion preferences.

The existing catalog grid, member sign-in and checkout requirements remain in place. Lab results / COAs is a member page with product, strength and batch/lot search. Existing admin uploads populate it automatically. Reports still use the protected download service. No new database rules, secrets, dependencies, or live data edits are required.

## Install and test locally

Download this ZIP into Downloads. In the VS Code terminal:

```bash
cd ~/Projects/tactical-aminos &&
unzip -o ~/Downloads/Tactical-Homepage-COA-Library-Update.zip -d . &&
npm run build:functions &&
node --experimental-vm-modules --test tests/*.test.*
```

If your local server is not already running, use a separate terminal:

```bash
cd ~/Projects/tactical-aminos &&
python3 -m http.server 8000
```

Open http://localhost:8000/index.html?update=home-1#home and refresh.

- Check the homepage on desktop and phone. Play or replay the animation if your browser blocks autoplay.
- Signed out: Shop products and View COAs lead to the existing member sign-in flow.
- Signed in: featured cards use current prices; active sales appear first. Product details and the catalog retain their existing behavior.
- The homepage COA link and navigation item open the searchable report library. View reports, search strengths/lots, and test Refresh reports.
- To populate COA metadata when testing against the live Firebase backend, deploy the updated read-only memberCatalog function below. Until then the library cannot list existing reports, though individual product downloads continue to work.

## Publish after reviewing

Deploy the updated catalog response:

```bash
firebase deploy --only functions:memberCatalog --project tactical-aminos
```

Review git status, then commit these files using your normal GitHub publishing workflow. Include the new home-storefront files, both hero assets, functions/coa-metadata.js and the tests. Hosting must receive the new files alongside the modified files. If Firebase Hosting is your publishing method, use firebase deploy --only hosting --project tactical-aminos after committing.

This package has no preview mocks or customer data. Validation: Functions build, all 130 tests, git diff --check, desktop/phone layout review, and library filtering with fixture reports. Actual report downloads require your signed-in production account and existing uploaded reports.
