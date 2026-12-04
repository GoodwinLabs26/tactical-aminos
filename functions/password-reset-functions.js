import {onCall,HttpsError} from 'firebase-functions/v2/https';
import {defineSecret,defineString} from 'firebase-functions/params';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {CheckoutError} from './lib/checkout-core.js';
import {createPasswordResetService} from './password-reset-service.js';
const key=defineSecret('RESEND_API_KEY'),sender=defineString('SHIPPING_EMAIL_FROM');
const options={region:'us-central1',maxInstances:3,timeoutSeconds:30,memory:'256MiB',secrets:[key]};
import {resetEmailContent} from './password-reset-email.js';
function service(){const db=getFirestore(),store={get:async p=>{const d=await db.doc(p).get();return d.exists?d.data():null;},set:(p,v)=>db.doc(p).set(v),transaction:fn=>db.runTransaction(tx=>fn({get:async p=>{const d=await tx.get(db.doc(p));return d.exists?d.data():null;},set:(p,v)=>tx.set(db.doc(p),v)}))};
 const headers=()=>({Authorization:'Bearer '+key.value(),'Content-Type':'application/json'});
 return createPasswordResetService({store,auth:getAuth(),send:async({email,link},attempt)=>{const response=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{...headers(),'Idempotency-Key':'password-reset-'+attempt},body:JSON.stringify({from:sender.value(),to:[email],reply_to:'tacticalaminos@gmail.com',...resetEmailContent(link)})});if(!response.ok)throw Error('Provider rejected request');const result=await response.json();if(typeof result.id!=='string'||!result.id)throw Error('Unconfirmed');return result.id;},retrieve:async id=>{if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id))throw Error();const response=await fetch('https://api.resend.com/emails/'+encodeURIComponent(id),{headers:headers(),redirect:'error',signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error();return (await response.json()).last_event;}});
}
export const requestPasswordReset=onCall(options,async request=>{try{return await service().request(request.data,request.rawRequest.ip);}catch(error){if(error instanceof CheckoutError)throw new HttpsError(error.code,error.message);throw new HttpsError('unavailable','Unable to request a reset right now. Please try again shortly.');}});
export const adminPasswordReset=onCall(options,async request=>{try{if(request.data?.action==='status')return await service().status(request.auth?.uid,request.data);return await service().request(request.data,request.rawRequest.ip,request.auth?.uid||null);}catch(error){if(error instanceof CheckoutError)throw new HttpsError(error.code,error.message);throw new HttpsError('unavailable','Unable to complete the reset request. Check service configuration.');}});
