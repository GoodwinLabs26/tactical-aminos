import {groupProducts,selectVariant,selectCardArtworkVariant} from './catalog-view.js';
import {products as previewProducts,productPackageUnit} from './catalog.js';
import {productSale,productCurrentPriceCents,productPriceCents,isProductReady} from './product-availability.js';
import {loadProductCoa,resetCoaPreview} from './product-coa.js';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dollars=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
export function featuredGroups(records,member,now=Date.now()){
 const groups=groupProducts(member?records:previewProducts).filter(g=>g.variants.some(isProductReady));
 const priority=['r3','d2','nad','ghk-cu','recon-station','starter-pack'];
 return groups.sort((a,b)=>Number(b.variants.some(p=>productSale(p,now)))-Number(a.variants.some(p=>productSale(p,now)))||((priority.indexOf(a.id)+1)||99)-((priority.indexOf(b.id)+1)||99)||a.name.localeCompare(b.name)).slice(0,8);
}
export function coaLibraryRows(records,query=''){
 const q=query.trim().toLowerCase();
 return groupProducts(records).map(group=>({...group,variants:group.variants.filter(p=>p.published!==false&&p.coa&&[group.name,p.name,p.strength,p.coa.title,p.coa.lot].join(' ').toLowerCase().includes(q))})).filter(g=>g.variants.length).sort((a,b)=>a.name.localeCompare(b.name));
}
export function initHomeStorefront({openProduct}){
 let records=[],member=false,videoStarted=false,homeVisible=true;
 const video=$('homeHeroVideo'),control=$('homeVideoControl');
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 async function play(){if(typeof video.play!=='function')return;videoStarted=true;try{await video.play();}catch{control.textContent='Play animation';}}
 function refreshVideoLabel(){control.textContent=video.ended?'Replay animation':video.paused?'Play animation':'Pause animation';control.setAttribute('aria-label',control.textContent);}
 video.addEventListener('play',refreshVideoLabel);video.addEventListener('pause',refreshVideoLabel);video.addEventListener('ended',refreshVideoLabel);
 control.addEventListener('click',()=>{if(video.paused||video.ended){if(video.ended)video.currentTime=0;play();}else video.pause?.();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause?.();});
 const track=$('homeFeaturedProducts');
 for(const [id,direction] of [['homeFeaturedPrevious',-1],['homeFeaturedNext',1]])$(id).addEventListener('click',()=>track.scrollBy?.({left:direction*Math.max(track.clientWidth*.8,260),behavior:reduced()?'auto':'smooth'}));
 track.addEventListener('click',event=>{const button=event.target.closest('[data-featured-product]');if(button)openProduct(button.dataset.featuredProduct);});
 function render(){
  const groups=featuredGroups(records,member);
  $('homeFeaturedNote').textContent=member?'Current product sales appear first. Prices and availability are verified at checkout.':'Sign in to view current prices, availability, and product details.';
  track.innerHTML=groups.map(group=>{
   const saleVariant=group.variants.find(p=>productSale(p));
   const p=saleVariant||selectVariant(group),art=selectCardArtworkVariant(group,p),image=group.variantImages[art.id]||group.image,sale=member&&productSale(p),price=productCurrentPriceCents(p);
   const available=group.variants.some(p=>isProductReady(p)&&p.stockQuantity>0);
   return `<article class="home-product"><button class="home-product-art" data-featured-product="${esc(p.id)}" aria-label="View ${esc(group.name)}"><img src="${esc(image)}" alt="${esc(group.name)}" loading="lazy" width="1254" height="1254">${sale?'<span class="home-sale-tag">On sale</span>':''}</button><div><h3>${esc(group.name)}</h3><p>${esc(p.strength)}${group.variants.length>1?' · More strengths available':''}</p>${member?`<p class="home-product-price">${sale?`<del>${dollars(productPriceCents(p))}</del> `:''}<strong>${dollars(price)}</strong> <span>per ${productPackageUnit(p.id)}</span></p><p class="home-product-stock">${p.stockQuantity===0?'Out of stock':p.stockQuantity>0?'In stock':'Stock pending'}</p>`:'<p class="home-product-access">Member catalog</p>'}<button class="home-product-link" data-featured-product="${esc(p.id)}">${member?'View product':'Sign in to shop'}</button></div></article>`;
  }).join('')||(member?'<p>Products are loading. Open the catalog to refresh availability.</p>':'');
 }
 return {update(next,isMember){records=next;member=isMember;render();},viewChanged(view){homeVisible=view==='home';if(!homeVisible)video.pause?.();else if(!videoStarted&&!reduced()&&!document.hidden)play();}};
}
export function initCoaLibrary({getService,onRefresh}){
 let records=[],member=false,generation=0;
 function close(){resetCoaPreview();$('coaLibraryViewer').hidden=true;$('coaLibraryResult').replaceChildren();}
 function render(){
  const rows=member?coaLibraryRows(records,$('coaLibrarySearch').value):[];
  const count=rows.reduce((n,g)=>n+g.variants.length,0);
  $('coaLibraryStatus').textContent=!member?'Sign in and confirm member access to view reports.':count?`${count} available ${count===1?'report':'reports'}.`:records.length?'No reports match this search, or no COAs have been uploaded yet. Contact us for report availability.':'Loading product documentation…';
  $('coaLibraryGrid').innerHTML=rows.map(g=>`<article class="coa-library-card"><h2>${esc(g.name)}</h2>${g.variants.map(p=>`<div class="coa-library-report"><h3>${esc(p.strength||p.name)}</h3><p>${esc(p.coa.title)}${p.coa.lot?'<br>Batch / lot: '+esc(p.coa.lot):''}</p><button class="button button-outline" type="button" data-library-coa="${esc(p.id)}">View ${p.coa.mimeType==='image/png'?'PNG':p.coa.mimeType==='image/jpeg'?'JPEG':'PDF'} report</button></div>`).join('')}</article>`).join('');
 }
 $('coaLibrarySearch').addEventListener('input',render);
 $('coaLibraryClose').addEventListener('click',close);
 $('coaLibraryRefresh').addEventListener('click',async()=>{const button=$('coaLibraryRefresh'),token=generation;button.disabled=true;close();$('coaLibraryStatus').textContent='Refreshing reports…';try{const next=await onRefresh();if(member&&token===generation){records=next;render();}}catch{if(member&&token===generation)$('coaLibraryStatus').textContent='Unable to refresh reports. Please try again.';}finally{button.disabled=false;}});
 $('coaLibraryGrid').addEventListener('click',async event=>{
  const button=event.target.closest('[data-library-coa]');if(!button||!member)return;
  close();$('coaLibraryViewer').hidden=false;button.dataset.loadCoa=button.dataset.libraryCoa;
  $('coaLibraryViewer').scrollIntoView?.({block:'nearest',behavior:'auto'});
  await loadProductCoa(button,getService,$('coaLibraryResult'));
 });
 return {update(next,isMember){generation++;records=next;member=isMember;if(!member){close();$('coaLibrarySearch').value='';}render();},close};
}
