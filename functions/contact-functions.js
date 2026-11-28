import {onCall,HttpsError} from 'firebase-functions/v2/https';
import {defineSecret,defineString} from 'firebase-functions/params';
import {getFirestore} from 'firebase-admin/firestore';
import {CheckoutError} from './lib/checkout-core.js';
import {createContactService} from './contact-service.js';
const apiKey=defineSecret('RESEND_API_KEY'),sender=defineString('SHIPPING_EMAIL_FROM');
export const sendContactMessage=onCall({region:'us-central1',maxInstances:3,timeoutSeconds:30,memory:'256MiB',secrets:[apiKey]},async request=>{
 const db=getFirestore(),store={transaction:fn=>db.runTransaction(tx=>fn({get:async path=>{const d=await tx.get(db.doc(path));return d.exists?d.data():null;},set:(path,value)=>tx.set(db.doc(path),value)}))};
 const send=async(contact,key)=>{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+apiKey.value(),'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({from:sender.value(),to:['tacticalaminos@gmail.com'],reply_to:contact.email,subject:'Website contact: '+contact.subject,text:`Name: ${contact.name}\nEmail: ${contact.email}\n\n${contact.message}`})});
  if(!response.ok)throw Error('Delivery unconfirmed');const result=await response.json();if(!result.id)throw Error('Delivery unconfirmed');
 };
 try{return await createContactService({store,send}).submit(request.data,request.rawRequest.ip);}
 catch(error){if(error instanceof CheckoutError)throw new HttpsError(error.code,error.message);throw new HttpsError('unavailable','Delivery could not be confirmed. Please try again or email tacticalaminos@gmail.com.');}
});
