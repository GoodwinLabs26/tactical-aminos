import {createHash} from 'node:crypto';
import {CheckoutError} from './lib/checkout-core.js';
const hash=value=>createHash('sha256').update(value).digest('hex');
export function validateContact(input={}){
 if(input.website)throw new CheckoutError('invalid-argument','Unable to send this message. Please email us directly.');
 const text=(key,max)=>{const value=String(input[key]??'').trim();if(!value||value.length>max||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value))throw new CheckoutError('invalid-argument','Please check your '+key+'.');return value;};
 const name=text('name',100),email=text('email',254),subject=text('subject',150),message=text('message',5000);
 if(/[\r\n]/.test(name+subject)||!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email))throw new CheckoutError('invalid-argument','Please check your name, email and subject.');
 if(!/^[a-zA-Z0-9-]{16,80}$/.test(input.requestId||''))throw new CheckoutError('invalid-argument','Refresh the page and try again.');
 return {name,email,subject,message,requestId:input.requestId};
}
export function createContactService({store,send,now=()=>Date.now()}){return {async submit(input,clientAddress){
 const contact=validateContact(input),time=now(),owner=hash(String(clientAddress||'unknown')),key=hash(owner+':'+contact.requestId),fingerprint=hash(JSON.stringify(contact));
 const receiptPath='contactReceipts/'+key,ratePath='contactLimits/'+owner;
 const repeated=await store.transaction(async tx=>{
  const receipt=await tx.get(receiptPath),rate=await tx.get(ratePath);
  if(receipt){if(receipt.fingerprint!==fingerprint)throw new CheckoutError('already-exists','This message changed. Please start a new message.');if(receipt.sent)return true;if(time-receipt.createdAt>23*3600000)throw new CheckoutError('failed-precondition','Please refresh and send a new message.');return false;}
  const count=rate&&time-rate.startedAt<15*60000?rate.count:0;
  if(count>=3)throw new CheckoutError('resource-exhausted','Please wait 15 minutes before sending another message, or email tacticalaminos@gmail.com.');
  tx.set(ratePath,{startedAt:count?rate.startedAt:time,count:count+1});tx.set(receiptPath,{fingerprint,createdAt:time,sent:false});return false;
 });
 if(repeated)return {sent:true};
 await send(contact,'contact-'+key);
 await store.transaction(async tx=>{const receipt=await tx.get(receiptPath);tx.set(receiptPath,{...receipt,sent:true});});
 return {sent:true};
 }};}
