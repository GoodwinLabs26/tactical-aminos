# December product update

Adds Ultimate Recon Station ($20, Supplies), ARA-290 10mg ($49, Compounds), and updates the existing starter-pack SKU to Tactical Aminos Research Starter Pack ($15, Supplies): one 10mL BAC vial plus twelve 32G 1mL/100-unit syringes. Uses the three supplied photos and product descriptions. The station's displayed disclaimer explicitly excludes the supplies pictured.

1. Extract the ZIP in the existing project root.
2. Run npm run build:functions and node --experimental-vm-modules --test tests/*.test.*.
3. Deploy firebase deploy --only functions:initializeDraftCatalog --project tactical-aminos.
4. Keep your local server running, visit http://localhost:8000/admin.html, sign in, and click Initialize draft catalog once. This creates only missing SKUs, refreshes the confirmed starter metadata, and leaves all existing stock, store checkout settings, sales, orders and COAs unchanged. Retry is safe.
5. Under Inventory, enter the actual quantities for the Recon Station and ARA-290; both new SKUs begin at zero. Verify the Starter Pack's existing count and adjust if needed. Starter packs have their own stock count; this update does not automatically deduct the separate BAC-water SKU when a starter pack sells.
6. Visit http://localhost:8000, refresh, and inspect all three products, their descriptions, prices, photos and cart totals.
7. Commit and push the changed/new files to publish the storefront through the existing connected deployment. No new secrets, dependencies or Firestore rules are needed.

The admin initializer label still says Initialize draft catalog because it is the existing tool; its updated result accurately reports created/updated records and preserved settings. No existing product is reset to 100. ARA-290 strength is taken from the supplied 10mg label. No new medical guidance has been added.
