import {answerFaq,faqReply,faqKnowledge} from './store-faq.js';
export function initStoreChat(){
 const $=id=>document.getElementById(id);let busy=false;
 function addMessage(role,text,links=[]){
  const article=document.createElement('article');article.className='chat-bubble chat-'+role;
  const label=document.createElement('strong');label.textContent=role==='user'?'You':'FAQ helper';article.append(label);
  const body=document.createElement('p');body.textContent=text;article.append(body);
  for(const link of links){if(typeof link.href!=='string'||!/^\/(?:#(?:contact|account|shop)|policies\.html#(?:shipping|returns|privacy|terms))$/.test(link.href))continue;const a=document.createElement('a');a.textContent=String(link.label||'Learn more');a.href=link.href;a.addEventListener('click',()=>$('storeChatDialog').close());article.append(a);}
  $('storeChatMessages').append(article);$('storeChatMessages').scrollTop=$('storeChatMessages').scrollHeight;
 }
 function welcome(){addMessage('assistant','Hi! Ask about shipping, payments, discounts or your account. For personal order help, contact Tactical Amino.');}
 $('openStoreChat').addEventListener('click',()=>{$('storeChatDialog').showModal();$('storeChatQuestion').focus();});
 $('closeStoreChat').addEventListener('click',()=>$('storeChatDialog').close());
 $('storeChatClear').addEventListener('click',()=>{if(busy)return;$('storeChatMessages').replaceChildren();$('storeChatStatus').textContent='';welcome();});
 $('storeChatSuggestions').addEventListener('click',event=>{const button=event.target.closest('[data-chat-question]');if(!button||busy)return;const topic=button.dataset.chatQuestion;if(Object.hasOwn(faqKnowledge,topic)){addMessage('user',button.textContent);const result=faqReply([topic]);addMessage('assistant',result.answer,result.links);}$('storeChatQuestion').focus();});
 $('storeChatForm').addEventListener('submit',async event=>{
  event.preventDefault();const message=$('storeChatQuestion').value.trim();if(busy||!message||message.length>1000)return;
  busy=true;for(const id of ['storeChatSend','storeChatClear','storeChatQuestion'])$(id).disabled=true;$('storeChatStatus').textContent='Finding a store answer…';addMessage('user',message);
  try{const result=answerFaq(message);if(typeof result.answer!=='string')throw Error();addMessage('assistant',result.answer,Array.isArray(result.links)?result.links:[]);$('storeChatQuestion').value='';$('storeChatStatus').textContent='';}
  catch{addMessage('assistant','Please contact Tactical Amino for help with that question. Typical response time: 0–2 hours.',[{label:'Contact Tactical Amino',href:'/#contact'}]);$('storeChatStatus').textContent='Your question is still in the box if you want to retry.';}
  finally{busy=false;for(const id of ['storeChatSend','storeChatClear','storeChatQuestion'])$(id).disabled=false;if($('storeChatDialog').open)$('storeChatQuestion').focus();}
 });
 welcome();
}
