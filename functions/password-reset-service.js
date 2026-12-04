import {createHash,randomUUID} from 'node:crypto';
import {CheckoutError} from './lib/checkout-core.js';
export const RESET_PUBLIC_MESSAGE='If an account exists for that email, a password-reset link will be sent. Check Inbox and Spam. If it does not arrive, contact Tactical Amino.';
const hash=value=>createHash('sha256').update(value).digest('hex');
export function resetEmail(value){const email=typeof value==='string'?value.trim().toLowerCase():'';if(email.length>254||!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email))throw new CheckoutError('invalid-argument','Enter a valid email address.');return email;}
export function validateResetLink(link){let url;try{url=new URL(link);}catch{throw Error('Invalid reset link');}if(url.origin!=='https://tactical-aminos.firebaseapp.com'||url.pathname!=='/__/auth/action'||url.searchParams.get('mode')!=='resetPassword'||!url.searchParams.get('oobCode'))throw Error('Invalid reset link');return link;}
export function createPasswordResetService({store,auth,send,retrieve,now=()=>Date.now(),id=()=>randomUUID()}){
 async function authorize(uid){if(!uid)throw new CheckoutError('unauthenticated','Sign in as an admin.');const admin=await store.get('config/admin');if(admin?.uid!==uid&&!(Array.isArray(admin?.additionalUids)&&admin.additionalUids.includes(uid)))throw new CheckoutError('permission-denied','Admin access required.');}
 return {authorize,async request(input,address,adminUid){
  if(adminUid!==undefined)await authorize(adminUid);
  const email=resetEmail(input?.email),time=now(),target=hash(email),path='passwordResetStatus/'+target;
  const allowed=await store.transaction(async tx=>{const ipPath='passwordResetLimits/'+hash(String(address||'unknown')),targetPath='passwordResetLimits/target-'+target,globalPath='passwordResetDaily/'+new Date(time).toISOString().slice(0,10);const [ip,account,daily]=await Promise.all([tx.get(ipPath),tx.get(targetPath),tx.get(globalPath)]);const ipCount=ip&&time-ip.startedAt<3600000?ip.count:0,targetCount=account&&time-account.startedAt<3600000?account.count:0;
   if(ipCount>=10||targetCount>=3||(account&&time-account.lastAt<60000)||(daily?.count||0)>=200)return false;
   tx.set(ipPath,{startedAt:ipCount?ip.startedAt:time,count:ipCount+1});tx.set(targetPath,{startedAt:targetCount?account.startedAt:time,lastAt:time,count:targetCount+1});tx.set(globalPath,{count:(daily?.count||0)+1});return true;
  });
  if(!allowed){if(adminUid!==undefined)throw new CheckoutError('resource-exhausted','Please wait before sending another reset. Limit: one per minute, three per hour per account.');return {message:RESET_PUBLIC_MESSAGE};}
  let user;
  try{user=await auth.getUserByEmail(email);}catch(error){if(error.code!=='auth/user-not-found')throw error;}
  if(!user||user.disabled||!user.providerData?.some(p=>p.providerId==='password')){if(adminUid!==undefined)throw new CheckoutError('failed-precondition','No active password-sign-in account was found for this address.');return {message:RESET_PUBLIC_MESSAGE};}
  const attempt=id();await store.set(path,{status:'preparing',requestedAt:time,attempt,uid:user.uid});
  try{const link=validateResetLink(await auth.generatePasswordResetLink(user.email));const providerId=await send({email:user.email,link},attempt);await store.set(path,{status:'accepted',requestedAt:time,attempt,uid:user.uid,providerId});return adminUid!==undefined?{message:'Resend accepted the reset email. This is not confirmation of inbox delivery. Use Check delivery status next.',status:'accepted'}:{message:RESET_PUBLIC_MESSAGE};}
  catch(error){await store.set(path,{status:'unconfirmed',requestedAt:time,attempt,uid:user.uid});if(adminUid!==undefined)throw new CheckoutError('unavailable','Reset email delivery was not confirmed. Check Resend before retrying.');return {message:RESET_PUBLIC_MESSAGE};}
 },async status(uid,input){await authorize(uid);const email=resetEmail(input?.email),record=await store.get('passwordResetStatus/'+hash(email));if(!record)return {status:'none',message:'No reset has been sent through this new service for this address.'};let event=record.status;
  if(record.providerId){try{event=await retrieve(record.providerId);}catch{return {status:record.status,requestedAt:record.requestedAt,message:'Resend accepted the message, but delivery details could not be retrieved. Check it in the Resend dashboard; the API key may be send-only.'};}}
  const allowed=['sent','delivered','delivery_delayed','bounced','failed','complained','suppressed','opened','clicked','accepted','preparing','unconfirmed'];if(!allowed.includes(event))event='accepted';
  return {status:event,requestedAt:record.requestedAt,message:event==='delivered'?'Recipient mail server accepted the message; inbox placement is not guaranteed.':event==='bounced'||event==='suppressed'||event==='failed'?'Delivery failed or was suppressed. Review the message in Resend.':'Latest reset email status: '+event+'. Check the Resend dashboard for details.'};
 }};
}
