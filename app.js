import {initHomeStorefront,initCoaLibrary} from './home-storefront.js';
import {initStoreChat} from './store-chat.js';
import {initContactForm} from './contact-form.js';
import {initSaleAnnouncements} from './sales-storefront.js';
import { loadProductCoa, resetCoaPreview } from './product-coa.js';
import { initAccountSettings } from './account-settings.js';
import {isProductReady,productPendingLabel,productPriceCents,productCurrentPriceCents,productSale} from './product-availability.js';
import { categories, products as previewProducts, productPackageUnit } from './catalog.js';
import { initCheckout } from './checkout-ui.js';
import { siteSettings } from './site-settings.js';
import { initCalculator } from './calculator.js';
import {groupProducts,matchingVariants,selectVariant,selectCardArtworkVariant} from './catalog-view.js';
const selectedVariants=new Map();

let products = siteSettings.previewCheckout ? previewProducts : [];
let checkoutController;
let accountSettings;
let homeController,coaController;

const $ = id => document.getElementById(id);
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
let service, serviceError, currentUser = null, profile = null, authMode = 'signin', sessionReady = false, busy = false, profileError = null, category = 'all';
let sessionGeneration = 0;
const views = ['home', 'auth', 'age', 'shop', 'about', 'contact', 'account', 'cart', 'calculator', 'coa'];
let wantedRoute = 'shop';
const firebaseReady = import('./firebase-service.js').then(module => {
  service = module;
  service.watchSession(async user => {
    // Form handlers finish profile writes before routing; ignore overlapping
    // profile loads from auth notifications while a form is being submitted.
    if (busy) { currentUser = user; return; }
    const generation = ++sessionGeneration;
    currentUser = user;
    profile = null;
    profileError = null;
    sessionReady = false;
    if (user) {
      try { profile = await service.getProfile(user); }
      catch (error) { profileError = error; }
    }
    if (generation !== sessionGeneration) return;
    sessionReady = true;
    updateAccount();
    if (!busy) route();
  });
  return module;
}).catch(error => {
  serviceError = error;
  sessionReady = true;
  if (['#shop','#account','#auth','#cart','#coa'].includes(location.hash)) route();
  return null;
});

function authError(error) {
  const messages = {
    'auth/invalid-credential': 'The email or password is incorrect. Please try again.',
    'auth/invalid-login-credentials': 'The email or password is incorrect. Please try again.',
    'auth/wrong-password': 'The email or password is incorrect. Please try again.',
    'auth/user-not-found': 'The email or password is incorrect. Please try again.',
    'auth/email-already-in-use': 'An account already uses that email. Sign in or reset your password.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Please use a stronger password that meets your Firebase password policy.',
    'auth/password-does-not-meet-requirements': 'Please use a stronger password that meets your Firebase password policy.',
    'auth/operation-not-allowed': 'Email/password sign-in is not enabled yet. Please contact Tactical Aminos.',
    'auth/unauthorized-domain': 'This website address needs to be authorized in Firebase Authentication.',
    'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
    'functions/unavailable': 'Unable to request a reset right now. Please try again shortly or contact Tactical Amino.',
    'functions/invalid-argument': 'Please enter a valid email address.',
    'functions/resource-exhausted': 'Too many attempts. Please wait before trying again.',
    'auth/network-request-failed': 'Unable to connect. Check your internet connection and try again.',
    'permission-denied': 'Your account is signed in, but the member profile could not be saved or read. Please contact Tactical Aminos.',
    'unavailable': 'The account database is temporarily unavailable. Please try again.'
  };
  return messages[error?.code] || 'Account service unavailable. Check your connection and reload the page.';
}
function message(id, text, success = false) {
  $(id).textContent = text;
  $(id).classList.toggle('success', success);
}
function showView(view) {
  for (const key of views) $(key + 'View').hidden = key !== view;
  document.querySelectorAll('[data-route]').forEach(link => link.classList.toggle('active', link.dataset.route === view));
  const titles = { home: 'Research. Innovation. Results.', auth: 'Member access', shop: 'Research catalog', about: 'About', contact: 'Contact', account: 'My account', age: 'Member confirmation', cart:'Cart & checkout', coa:'Lab results / COAs', calculator:'Research calculator' };
  document.title = `Tactical Aminos | ${titles[view]}`;
  homeController?.viewChanged(view);
  if(view!=='coa')coaController?.close();
  if (view === 'cart') checkoutController?.render();
  if (view === 'account') checkoutController?.loadHistory();
}
function route() {
  const key = location.hash.slice(1) || 'home';
  if (['shop', 'account', 'cart', 'coa'].includes(key)) {
    wantedRoute = key;
    if (!sessionReady) { showView('auth'); message('authMessage', 'Connecting to your account…'); return; }
    if (!currentUser) { showView('auth'); message('authMessage', serviceError ? authError(serviceError) : ''); return; }
    if (!profile?.ageConfirmed) { showView('age'); message('ageMessage', profileError ? authError(profileError) : ''); return; }
  }
  if (key === 'auth' && currentUser && sessionReady) {
    showView(profile?.ageConfirmed ? 'account' : 'age');
    if (profileError) message('ageMessage', authError(profileError));
    return;
  }
  showView(views.includes(key) ? key : 'home');
}
function updateAccount() {
  resetCoaPreview();
  $('memberNav').hidden = !currentUser;
  $('accountButton').textContent = currentUser ? 'My account ↗' : 'Member sign in ↗';
  $('signOutButton').hidden = !currentUser;
  $('accountName').textContent = profile?.name || currentUser?.displayName || 'member';
  $('accountEmail').textContent = currentUser?.email || '';
  checkoutController?.updateSession(currentUser, profile);
  updateHomeAndReports();
  if(!currentUser)$('productDialog').close();
  accountSettings?.updateSession(currentUser);
}
function setAuthMode(mode) {
  authMode = mode;
  const signup = mode === 'signup';
  $('authHeading').textContent = signup ? 'Your next discovery.' : 'Welcome back.';
  $('authIntro').textContent = signup ? 'Create your member account. No application required.' : 'Sign in to access your account and the catalog.';
  $('signInTab').classList.toggle('active', !signup);
  $('signUpTab').classList.toggle('active', signup);
  for (const id of ['nameField', 'confirmField', 'ageField']) $(id).hidden = !signup;
  $('fullName').required = signup;
  $('confirmPassword').required = signup;
  $('ageConfirmed').required = signup;
  for (const id of ['fullName', 'confirmPassword', 'ageConfirmed']) $(id).disabled = !signup;
  $('password').autocomplete = signup ? 'new-password' : 'current-password';
  $('submitButton').textContent = signup ? 'Create account →' : 'Sign in →';
  $('resetPasswordButton').hidden = signup;
  message('authMessage', '');
}
function setBusy(value) {
  busy = value;
  for (const id of ['submitButton', 'signInTab', 'signUpTab', 'resetPasswordButton']) $(id).disabled = value;
  $('submitButton').textContent = value ? 'Please wait…' : authMode === 'signup' ? 'Create account →' : 'Sign in →';
}
async function requireService() {
  await firebaseReady;
  if (!service) throw serviceError;
  return service;
}
$('authForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  const name = $('fullName').value.trim(), email = $('email').value.trim(), password = $('password').value;
  if (authMode === 'signup' && !name) return message('authMessage', 'Please enter your full name.');
  if (authMode === 'signup' && password !== $('confirmPassword').value) return message('authMessage', 'Your passwords do not match.');
  if (authMode === 'signup' && !$('ageConfirmed').checked) return message('authMessage', 'Please confirm you are 21 or older and accept research-only access.');
  setBusy(true);
  message('authMessage', '');
  try {
    const api = await requireService();
    if (authMode === 'signup') {
      currentUser = await api.signup(name, email, password);
      profile = await api.confirmMembership(currentUser);
    } else {
      currentUser = (await api.login(email, password)).user;
      profile = await api.getProfile(currentUser);
    }
    profileError = null;
    sessionReady = true;
    $('password').value = '';
    $('confirmPassword').value = '';
    updateAccount();
    location.hash = wantedRoute;
    route();
  } catch (error) {
    sessionReady = true;
    updateAccount();
    message('authMessage', authError(error));
  } finally { setBusy(false); }
});
$('ageForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (!currentUser || !$('existingAgeConfirmed').checked || busy) return;
  const button = event.currentTarget.querySelector('button');
  busy = true;
  button.disabled = true;
  try {
    profile = await (await requireService()).confirmMembership(currentUser);
    profileError = null;
    updateAccount();
    location.hash = wantedRoute;
    route();
  } catch (error) { message('ageMessage', authError(error)); }
  finally { busy = false; button.disabled = false; }
});
$('resetPasswordButton').addEventListener('click', async () => {
  const email = $('email').value.trim();
  if (!email || !$('email').checkValidity()) return message('authMessage', 'Enter your email address above, then select Forgot your password.');
  setBusy(true);
  try {
    await (await requireService()).resetPassword(email);
    message('authMessage', 'If an account exists for that email, a password-reset link will be sent. Check your inbox and spam folder.', true);
  } catch (error) {
    if (error?.code === 'auth/user-not-found') message('authMessage', 'If an account exists for that email, a password-reset link will be sent.', true);
    else message('authMessage', authError(error));
  } finally { setBusy(false); }
});
$('signOutButton').addEventListener('click', async () => {
  try {
    await (await requireService()).logout();
    currentUser = null;
    profile = null;
    $('productDialog').close();
    updateAccount();
    location.hash = 'home';
    route();
  } catch (error) { showView('auth'); message('authMessage', authError(error)); }
});
$('accountButton').addEventListener('click', () => { location.hash = currentUser ? 'account' : 'auth'; route(); });
$('signInTab').addEventListener('click', () => setAuthMode('signin'));
$('signUpTab').addEventListener('click', () => setAuthMode('signup'));
$('passwordToggle').addEventListener('click', () => {
  const show = $('password').type === 'password';
  $('password').type = show ? 'text' : 'password';
  $('passwordToggle').textContent = show ? 'Hide' : 'Show';
  $('passwordToggle').setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  $('passwordToggle').setAttribute('aria-pressed', String(show));
});
document.querySelectorAll('[data-open-shop]').forEach(button => button.addEventListener('click', () => { location.hash = 'shop'; route(); }));
window.addEventListener('hashchange', () => { route(); window.scrollTo({ top: 0, behavior: 'instant' }); });

function vial(product) {
  const title = product.name.length > 19 ? 'RESEARCH BLEND' : product.name;
  return `<svg class="vial-illustration" viewBox="0 0 300 260" aria-hidden="true"><defs><linearGradient id="glass-${product.id}" x1="0" x2="1"><stop stop-color="#fff" stop-opacity=".35"/><stop offset=".3" stop-color="#fff" stop-opacity=".85"/><stop offset=".65" stop-color="#b3c8f0" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></linearGradient></defs><ellipse cx="150" cy="236" rx="65" ry="11" fill="#163987" opacity=".18"/><rect x="119" y="29" width="62" height="40" rx="8" fill="#a5b6d5"/><rect x="112" y="20" width="76" height="23" rx="5" fill="#1648ed"/><path d="M119 65q-19 13-19 35v117q0 13 13 13h74q13 0 13-13V100q0-22-19-35Z" fill="url(#glass-${product.id})" stroke="#bacce9" stroke-width="2"/><rect x="101" y="104" width="98" height="99" rx="3" fill="#fff"/><text x="150" y="123" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="900" fill="#1a2440">TACTICAL</text><text x="150" y="137" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" font-weight="900" fill="#1648ed">AMINOS</text><path d="M111 146h78" stroke="#1648ed"/><text x="150" y="167" text-anchor="middle" font-family="Arial,sans-serif" font-size="${title.length > 12 ? 9 : 17}" font-weight="900" fill="#151b2c">${escape(title)}</text><rect x="113" y="174" width="74" height="18" rx="3" fill="#1648ed"/><text x="150" y="187" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#fff">${escape(product.strength)}</text><rect x="101" y="199" width="98" height="10" fill="#133087"/></svg>`;
}
function productArt(group,product){
  const variantImage=group.variantImages[product.id];
  const image=variantImage||group.image;
  const label=variantImage?`${group.name} ${product.strength}`:group.name;
  return image?`<img class="product-photo" src="${escape(image)}" alt="Tactical Aminos ${escape(label)} product artwork" width="1254" height="1254" loading="lazy">`:vial(product);
}
function salePriceHtml(product){
  const regular=productPriceCents(product),sale=productSale(product),price=productCurrentPriceCents(product);
  return price===null?'Price pending':sale?`<del class="regular-price">${money(regular/100)}</del> <strong class="sale-price">${money(price/100)}</strong>`:money(price/100);
}
function stockLabel(product){if(!isProductReady(product))return productPendingLabel(product);return product.stockQuantity===0?'Out of stock':Number.isInteger(product.stockQuantity)?'In stock':'Stock pending';}
function strengthButtons(group,selected,dialog=false){
  if(group.variants.length<2)return '';
  return `<div class="variant-options" role="group" aria-label="Choose ${escape(group.name)} vial strength">${group.variants.map(product=>`<button type="button" class="variant-button ${selected.id===product.id?'selected':''}" data-variant-id="${escape(product.id)}" data-family-id="${escape(group.id)}" ${dialog?'data-dialog-variant="true"':''} aria-pressed="${selected.id===product.id}" aria-label="${escape(group.name)} ${escape(product.strength)}${!isProductReady(product)?' — '+productPendingLabel(product):product.stockQuantity===0?' — out of stock':''}">${escape(product.strength)}${!isProductReady(product)?`<small>${productPendingLabel(product)}</small>`:product.stockQuantity===0?'<small>Out of stock</small>':''}</button>`).join('')}</div>`;
}
function updateHomeAndReports(){
 const member=!!(currentUser&&profile?.ageConfirmed&&profile?.researchOnlyAccepted);
 homeController?.update(products,member);coaController?.update(products,member);
}
function renderProducts() {
  updateHomeAndReports();
  const query=$('productSearch').value.trim().toLowerCase();
  const filtered=groupProducts(products).map(group=>({group,matching:matchingVariants(group,{category,query})})).filter(({matching})=>matching.length);
  const sort=$('productSort').value||'name';
  const familyPrice=entry=>Math.min(...entry.group.variants.map(product=>productCurrentPriceCents(product)??Infinity));
  filtered.sort((a,b)=>sort==='price-low'?familyPrice(a)-familyPrice(b)||a.group.name.localeCompare(b.group.name):sort==='price-high'?familyPrice(b)-familyPrice(a)||a.group.name.localeCompare(b.group.name):a.group.name.localeCompare(b.group.name));
  $('productCount').textContent=`Showing ${filtered.length} ${filtered.length===1?'product':'products'}`;
  $('emptySearch').hidden=filtered.length!==0;
  $('productGrid').innerHTML=filtered.map(({group,matching})=>{
    const product=selectVariant(group,selectedVariants.get(group.id),selectedVariants.has(group.id)?group.variants:matching);selectedVariants.set(group.id,product.id);
    const prices=group.variants.map(variant=>productCurrentPriceCents(variant)).filter(value=>value!==null).map(value=>value/100),minimum=Math.min(...prices),maximum=Math.max(...prices);
    return `<article class="product-card ${group.image?'has-product-photo':''}" data-product-family="${escape(group.id)}"><button type="button" class="product-art product-art-link ${group.image?'has-photo':''}" data-product-id="${escape(product.id)}" aria-label="View ${escape(group.name)}">${productArt(group,selectCardArtworkVariant(group,product,matching))}</button><div class="product-copy"><p class="eyebrow">${escape(categories.find(item=>item.id===product.category)?.name||'Research compounds')}</p><h2><button class="product-name-link" data-product-id="${escape(product.id)}">${escape(group.name)}</button></h2><p class="shop-card-price">${group.variants.length===1?salePriceHtml(product):prices.length?money(minimum)+(minimum!==maximum?' – '+money(maximum):''):'Price pending'}</p>${group.variants.length>1?group.variants.filter(p=>productSale(p)).map(p=>`<p class="family-sale-price">${escape(p.strength)} sale: ${salePriceHtml(p)}</p>`).join(''):''}<p class="shop-card-options">${group.variants.length>1?`${group.variants.length} strength options`:escape(product.strength)||'Single option'}</p><button class="button product-select" data-product-id="${escape(product.id)}">Select options</button></div></article>`;
  }).join('');
  $('categoryButtons').innerHTML=categories.map(item=>`<button class="chip ${category===item.id?'selected':''}" data-category="${item.id}" aria-pressed="${category===item.id}">${escape(item.name)}</button>`).join('');
}
function productDetailSections(group){
  return (group.sections||[]).map(section=>`<section class="product-detail-section"><h3>${escape(section.title)}</h3><ul>${section.items.map(item=>`<li>${escape(item)}</li>`).join('')}</ul></section>`).join('');
}
function renderProductDialog(productId,quantity=1){
  resetCoaPreview();
  const group=groupProducts(products).find(item=>item.variants.some(product=>product.id===productId));if(!group)return;
  const product=group.variants.find(item=>item.id===productId);selectedVariants.set(group.id,product.id);
  const price=productCurrentPriceCents(product),sale=productSale(product),available=isProductReady(product)&&product.stockQuantity!==0;
  $('productDialogContent').innerHTML=`<div class="product-detail-top"><div class="dialog-art ${group.image?'has-photo':''}">${productArt(group,product)}</div><div class="product-purchase"><p class="eyebrow">TACTICAL AMINOS · RESEARCH CATALOG</p><h2 id="productDetailTitle">${escape(group.name)}</h2>${group.subtitle?`<p class="product-subtitle">${escape(group.subtitle)}</p>`:''}<p class="product-option-label">${group.variants.length>1?'Choose strength':escape(product.strength)||'Product option'}</p>${strengthButtons(group,product,true)}<p class="dialog-selected-price" aria-live="polite">${salePriceHtml(product)}<span>${escape(product.strength)}${product.strength?' · ':''}per ${productPackageUnit(product.id)}</span></p><p class="product-availability">${stockLabel(product)}</p><label for="detailQuantity">Quantity</label><div class="detail-quantity-control"><button type="button" data-detail-delta="-1" aria-label="Decrease quantity">−</button><input id="detailQuantity" type="number" min="1" max="100" step="1" value="1"><button type="button" data-detail-delta="1" aria-label="Increase quantity">+</button></div>${sale&&!sale.allowAdditionalDiscounts?'<p class="sale-exclusion-note">This sale price excludes first-order, code and bulk discounts.</p>':''}<div class="product-bulk-savings" ${sale&&!sale.allowAdditionalDiscounts?'hidden':''}><strong>Bulk savings</strong><div><span>5 of the same ${product.category==='supplies'?'item':'vial'}</span><b>10% off</b></div><div><span>10 of the same ${product.category==='supplies'?'item':'vial'}</span><b>20% off</b></div><p>5 distinct compounds qualify for 5% mixed savings. Discounts are calculated in your cart.</p></div><button class="button full-width product-detail-add" data-add-product="${escape(product.id)}" ${!available?'disabled':''}>${!isProductReady(product)?productPendingLabel(product):product.stockQuantity===0?'Out of stock':'Add to cart'}</button><p class="product-shipping-note">USPS shipping · $8 flat rate</p></div></div><section class="product-long-description"><div class="product-detail-tabs" role="tablist" aria-label="Product information"><button id="productDescriptionTab" type="button" role="tab" aria-selected="true" aria-controls="productDescriptionPanel" data-detail-tab="description">Description</button><button id="productDisclaimerTab" type="button" role="tab" aria-selected="false" aria-controls="productDisclaimerPanel" tabindex="-1" data-detail-tab="disclaimer">Disclaimer</button><button id="productCoaTab" type="button" role="tab" aria-selected="false" aria-controls="productCoaPanel" tabindex="-1" data-detail-tab="coa">COA</button></div><div id="productDescriptionPanel" role="tabpanel" aria-labelledby="productDescriptionTab"><h3>About ${escape(group.name)}</h3>${(group.descriptionParagraphs.length?group.descriptionParagraphs:[group.description||'Product description coming soon.']).map(paragraph=>`<p class="muted product-detail-description">${escape(paragraph)}</p>`).join('')}${group.researchTagline?`<p class="product-research-tagline">${escape(group.researchTagline)}</p>`:''}${group.researchDisclaimer?`<p class="product-research-disclaimer">${escape(group.researchDisclaimer)}</p>`:''}${productDetailSections(group)}</div><div id="productDisclaimerPanel" role="tabpanel" aria-labelledby="productDisclaimerTab" hidden><h3>Research use only</h3><p>For lawful laboratory research only. Not intended for human or animal use. Account access requires confirmation that you are 21 or older.</p></div><div id="productCoaPanel" role="tabpanel" aria-labelledby="productCoaTab" hidden><h3>Certificate of analysis</h3><p>Report for ${escape(product.name)} ${escape(product.strength)}. Check the batch/lot against your vial. A COA describes the tested sample and is not medical advice or a guarantee for a different batch.</p><button type="button" data-load-coa="${escape(product.id)}">Load product COA</button><div id="productCoaResult" role="status"></div></div></section>`;
  $('detailQuantity').value=quantity;
}
$('categoryButtons').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  category = button.dataset.category;
  renderProducts();
});
$('productSort').addEventListener('change',()=>renderProducts());
$('productSearch').addEventListener('input',()=>{selectedVariants.clear();renderProducts();});
$('productGrid').addEventListener('click',event=>{
  const variant=event.target.closest('[data-variant-id]');
  if(variant){selectedVariants.set(variant.dataset.familyId,variant.dataset.variantId);renderProducts();[...document.querySelectorAll('#productGrid [data-variant-id]')].find(button=>button.dataset.variantId===variant.dataset.variantId)?.focus();return;}
  const add=event.target.closest('[data-add-product]');
  if(add){checkoutController?.addItem(add.dataset.addProduct,1,add);return;}
  const button=event.target.closest('[data-product-id]');
  if(!button||!currentUser||!profile?.ageConfirmed)return;
  renderProductDialog(button.dataset.productId);$('productDialog').showModal();
});
$('closeProductDialog').addEventListener('click',()=>{resetCoaPreview();$('productDialog').close();renderProducts();});
function selectDetailTab(name){
  for(const [key,prefix] of [['description','productDescription'],['disclaimer','productDisclaimer'],['coa','productCoa']]){
    const selected=key===name,tab=$(prefix+'Tab');tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;$(prefix+'Panel').hidden=!selected;
  }
}
$('productDialogContent').addEventListener('keydown',event=>{
  const tab=event.target.closest('[data-detail-tab]');if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();const tabs=['description','disclaimer','coa'];const index=tabs.indexOf(tab.dataset.detailTab);const next=event.key==='Home'?tabs[0]:event.key==='End'?tabs[2]:tabs[(index+(event.key==='ArrowRight'?1:2))%3];selectDetailTab(next);$(next==='description'?'productDescriptionTab':next==='disclaimer'?'productDisclaimerTab':'productCoaTab').focus();
});
$('productDialogContent').addEventListener('click',event=>{
  const coaButton=event.target.closest('[data-load-coa]');if(coaButton){loadProductCoa(coaButton,requireService);return;}
  const tab=event.target.closest('[data-detail-tab]');if(tab){selectDetailTab(tab.dataset.detailTab);
   if(tab.dataset.detailTab==='coa'){
     const button=$('productCoaPanel').querySelector('[data-load-coa]');
     if(button)loadProductCoa(button,requireService);
   }
   return;}
  const step=event.target.closest('[data-detail-delta]');
  if(step){const input=$('detailQuantity');input.value=Math.max(1,Math.min(100,(Number(input.value)||1)+Number(step.dataset.detailDelta)));return;}
  const variant=event.target.closest('[data-dialog-variant]');
  if(variant){const quantity=$('detailQuantity').value;renderProductDialog(variant.dataset.variantId,quantity);[...document.querySelectorAll('#productDialogContent [data-variant-id]')].find(button=>button.dataset.variantId===variant.dataset.variantId)?.focus();renderProducts();return;}
  const button=event.target.closest('[data-add-product]');
  if(!button)return;
  if(checkoutController?.addItem(button.dataset.addProduct,Number($('detailQuantity').value),button)){resetCoaPreview();$('productDialog').close();renderProducts();}
});
$('productDialog').addEventListener('click', event => { if (event.target === $('productDialog')) $('productDialog').close(); });
$('year').textContent = new Date().getFullYear();
checkoutController = initCheckout({ products, getService: requireService, onCatalog: catalog => {
  products = catalog;
  renderProducts();
} });
if (!siteSettings.previewCheckout) {
  document.querySelector('.catalog-note').innerHTML='<strong>Member catalog</strong><span>Prices and availability are checked again when you submit your order.</span>';
}
homeController=initHomeStorefront({openProduct:id=>{
 if(!currentUser||!profile?.ageConfirmed||!profile?.researchOnlyAccepted){location.hash='shop';route();return;}
 renderProductDialog(id);$('productDialog').showModal();
}});
coaController=initCoaLibrary({getService:requireService,onRefresh:async()=>{const result=await (await requireService()).getLiveCatalog();return result.products;}});
accountSettings = initAccountSettings({ getService: requireService });
if (currentUser) accountSettings.updateSession(currentUser);
initCalculator();
setAuthMode('signin');
renderProducts();
route();

initSaleAnnouncements({getService:requireService,onRefresh:()=>checkoutController?.refreshCatalog?.()});

initContactForm({getService:requireService});

initStoreChat();
