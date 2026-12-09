import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {products,productFamilies,productPackageUnit} from '../catalog.js';
import {groupProducts} from '../catalog-view.js';
import {calculateQuote} from '../shared/checkout-core.js';
test('December products have exact prices, supplied photos, categories and confirmed starter contents',()=>{
 for(const [id,price,category,unit] of [['recon-station',20,'supplies','station'],['starter-pack',15,'supplies','pack'],['ara-290-10',49,'compounds','vial']]){
  const p=products.find(p=>p.id===id);assert.equal(p.price,price);assert.equal(p.category,category);assert.equal(p.pendingDetails,undefined);assert.equal(productPackageUnit(id),unit);
  const family=productFamilies.find(f=>f.variantIds.includes(id));assert.ok(fs.existsSync(new URL('../'+family.image,import.meta.url)));assert.ok(family.researchDisclaimer);assert.ok(groupProducts(products).some(g=>g.variants.some(p=>p.id===id)));
 }
 const starter=productFamilies.find(f=>f.id==='starter-pack');assert.match(JSON.stringify(starter),/32-gauge/);assert.match(JSON.stringify(starter),/100-unit/);assert.match(JSON.stringify(starter),/12/);
 assert.match(productFamilies.find(f=>f.id==='recon-station').researchDisclaimer,/not included/);
 assert.equal(products.find(p=>p.id==='ara-290-10').strength,'10mg');
});
test('new products can be quoted after stock is entered; zero stock remains unavailable',()=>{
 const seed=JSON.parse(fs.readFileSync(new URL('../functions/lib/catalog-draft.json',import.meta.url)));
 for(const id of ['recon-station','starter-pack','ara-290-10']){
  const product=seed.find(p=>p.id===id);assert.equal(product.published,true);assert.equal(product.stockQuantity,0);
  assert.throws(()=>calculateQuote({lines:[{productId:id,quantity:1}],promotion:'none'},[product],{enforceStock:true}),/stock/);
  assert.ok(calculateQuote({lines:[{productId:id,quantity:1}],promotion:'none'},[{...product,stockQuantity:2}],{}));
 }
});

import {confirmedStarterPatch} from '../functions/catalog-refresh.js';
test('starter refresh preserves stock, reservations, sales, revision and COA; retries are idempotent',()=>{
 const draft=JSON.parse(fs.readFileSync(new URL('../functions/lib/catalog-draft.json',import.meta.url))).find(p=>p.id==='starter-pack');
 const current={stockQuantity:37,reservedQuantity:2,revision:8,sale:{priceCents:1200},coa:{version:'report'},published:false,pendingDetails:['Needle type and quantity']};
 const patch=confirmedStarterPatch(draft,current);assert.ok(patch);const merged={...current,...patch};
 for(const field of ['stockQuantity','reservedQuantity','revision','sale','coa'])assert.deepEqual(merged[field],current[field]);
 assert.equal(merged.published,true);assert.deepEqual(merged.pendingDetails,[]);assert.equal(confirmedStarterPatch(draft,merged),null);assert.equal(confirmedStarterPatch({...draft,id:'other'},current),null);
});
