export function initContactForm({getService}){
 const $=id=>document.getElementById(id);let pending=false,request=null;
 $('contactForm').addEventListener('submit',async event=>{
  event.preventDefault();if(pending)return;
  const fields={name:$('contactName').value,email:$('contactEmail').value,subject:$('contactSubject').value,message:$('contactMessage').value,website:$('contactWebsite').value};
  const signature=JSON.stringify(fields);if(request?.signature!==signature)request={signature,id:crypto.randomUUID()};
  pending=true;$('contactSubmit').disabled=true;$('contactStatus').textContent='Sending your message…';
  try{const result=await(await getService()).sendContactMessage({...fields,requestId:request.id});if(result.sent!==true)throw Error('Delivery could not be confirmed.');$('contactStatus').textContent='Your message has been sent. Typical response time: 0–2 hours.';$('contactForm').reset();request=null;}
  catch(error){$('contactStatus').textContent=error.message||'Unable to send. Please try again or email tacticalaminos@gmail.com.';}
  finally{pending=false;$('contactSubmit').disabled=false;}
 });
}
