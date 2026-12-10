import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import path from 'node:path';
import {memberCoaMetadata} from '../functions/coa-metadata.js';
async function setup(){
 const elements=new Map(),calls={play:0,pause:0,scroll:0};
 const element=id=>({id,innerHTML:'',textContent:'',value:'',hidden:false,paused:true,ended:false,dataset:{},listeners:{},clientWidth:1000,addEventListener(type,fn){this.listeners[type]=fn;},setAttribute(){},replaceChildren(){this.innerHTML='';},scrollBy(){calls.scroll++;},pause(){this.paused=true;calls.pause++;this.listeners.pause?.();},async play(){this.paused=false;calls.play++;this.listeners.play?.();}});
 for(const id of ['homeHeroVideo','homeVideoControl','homeFeaturedProducts','homeFeaturedPrevious','homeFeaturedNext','homeFeaturedNote','coaLibrarySearch','coaLibraryClose','coaLibraryRefresh','coaLibraryGrid','coaLibraryStatus','coaLibraryViewer','coaLibraryResult'])elements.set(id,element(id));
 const doc={hidden:false,getElementById:id=>elements.get(id),addEventListener(){}};
 const context=vm.createContext({console,document:doc,window:{matchMedia:()=>({matches:false})},Date,Intl,Map,Set,Object,Number,String,URL:{revokeObjectURL(){}},Blob,Uint8Array,atob});
 const root=path.resolve(new URL('..',import.meta.url).pathname),modules=new Map();
 async function load(file){if(modules.has(file))return modules.get(file);const m=new vm.SourceTextModule(await fs.readFile(file,'utf8'),{context,identifier:file});modules.set(file,m);return m;}
 const module=await load(path.join(root,'home-storefront.js'));await module.link((specifier,parent)=>load(path.resolve(path.dirname(parent.identifier),specifier)));await module.evaluate();
 return {api:module.namespace,el:id=>elements.get(id),calls};
}
test('home previews hide prices before membership and show authoritative member sales afterward',async()=>{
 const {api,el}=await setup();let opened;
 const home=api.initHomeStorefront({openProduct:id=>opened=id});home.update([],false);
 assert.match(el('homeFeaturedProducts').innerHTML,/Sign in to shop/);assert.doesNotMatch(el('homeFeaturedProducts').innerHTML,/\$[0-9]/);
 const now=Date.now();const records=[{id:'r3-30',name:'TA-3RT',strength:'30mg',priceCents:20000,published:true,stockQuantity:4,sale:{enabled:true,priceCents:16500,startsAtMs:now-1000,endsAtMs:now+100000,allowAdditionalDiscounts:false}}];
 home.update(records,true);assert.match(el('homeFeaturedProducts').innerHTML,/165\.00/);assert.match(el('homeFeaturedProducts').innerHTML,/200\.00/);assert.match(el('homeFeaturedProducts').innerHTML,/On sale/);
 home.update([],false);assert.doesNotMatch(el('homeFeaturedProducts').innerHTML,/165\.00/);
});
test('hero plays once and holds the ending until replay; leaving pauses playback',async()=>{
 const {api,el,calls}=await setup();const home=api.initHomeStorefront({openProduct(){}});home.viewChanged('home');await Promise.resolve();assert.equal(calls.play,1);
 el('homeHeroVideo').ended=true;el('homeHeroVideo').paused=true;el('homeHeroVideo').listeners.ended();assert.equal(el('homeVideoControl').textContent,'Replay animation');home.viewChanged('home');assert.equal(calls.play,1);
 el('homeVideoControl').listeners.click();await Promise.resolve();assert.equal(calls.play,2);assert.equal(el('homeHeroVideo').currentTime,0);home.viewChanged('shop');assert.equal(calls.pause,1);
});
test('COA library searches actual uploaded metadata, escapes input and clears on sign-out',async()=>{
 const {api,el}=await setup();const records=[{id:'r3-30',name:'TA-3RT',strength:'30mg',published:true,coa:{title:'Report <script>',lot:'LOT-42',mimeType:'application/pdf'}},{id:'r3-20',name:'TA-3RT',strength:'20mg',published:true,coa:null}];
 assert.equal(api.coaLibraryRows(records,'lot-42')[0].variants.length,1);assert.equal(api.coaLibraryRows(records,'20mg').length,0);
 const library=api.initCoaLibrary({getService:async()=>({}),onRefresh:async()=>{}});library.update(records,true);
 assert.match(el('coaLibraryGrid').innerHTML,/&lt;script&gt;/);assert.match(el('coaLibraryStatus').textContent,/1 available report/);
 library.update([],false);assert.equal(el('coaLibraryGrid').innerHTML,'');assert.equal(el('coaLibraryViewer').hidden,true);assert.match(el('coaLibraryStatus').textContent,/Sign in/);
});
test('member COA metadata excludes storage keys, bytes and admin details',()=>{
 const result=memberCoaMetadata({title:'Analysis',lot:'B1',mimeType:'image/png',version:'secret-version',chunks:8,base64:'SECRET',uploadedBy:'admin'});
 assert.deepEqual(result,{title:'Analysis',lot:'B1',mimeType:'image/png'});assert.equal(memberCoaMetadata(null),null);assert.equal(memberCoaMetadata({title:'Bad',mimeType:'text/html'}),null);
});
