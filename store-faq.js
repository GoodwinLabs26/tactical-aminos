// Approved store answers. Keep in sync with policies.html and checkout rules.
export const faqKnowledge={
 greeting:{question:'Hello, help, what can you answer?',answer:'Hi! I’m the Tactical Aminos FAQ helper. I can help with shipping, payment, discounts, accounts and store policies. For personal order help, use Contact Tactical Amino.',links:[{label:'Contact Tactical Amino',href:'/#contact'}]},
 shipping:{question:'Shipping cost, carrier, destinations, delivery speed',answer:'We ship within the United States using USPS Ground Advantage. Shipping is $8 per order. Orders are prepared after payment is confirmed. Delivery estimates are not guarantees; contact Tactical Amino for a specific shipping timeframe.',links:[{label:'Shipping policy',href:'/policies.html#shipping'}]},
 payment:{question:'How to pay, payment instructions, Venmo, PayPal, payment confirmation',answer:'Choose Venmo or PayPal at checkout. Your order email contains instructions for the method you selected. Do not pay before receiving those instructions. An order confirmation is not a payment receipt. Tactical Amino verifies payment before preparing your order.',links:[{label:'Payment policy',href:'/policies.html#shipping'},{label:'Contact Tactical Amino',href:'/#contact'}]},
 tracking:{question:'Where is my order, tracking, delivery status, missing parcel',answer:'When Tactical Amino marks a paid order shipped, a shipping email is sent with USPS tracking. Tracking may take time to update. I cannot access your order or check its status. Contact Tactical Amino with your order number for personal order or missing-delivery help.',links:[{label:'Contact Tactical Amino',href:'/#contact'},{label:'My account',href:'/#account'}]},
 discounts:{question:'First order 10 percent, referral links, sales, codes, stacking',answer:'Eligible first orders receive 10% off when First order is selected at checkout. Use one promotional option: first-order savings or a code. An affiliate link can select its code automatically when you add items. Individual sales may exclude additional discounts. Shipping is not discounted. The cart verifies eligibility and shows your actual savings.',links:[{label:'Shop and current prices',href:'/#shop'}]},
 accounts:{question:'Create account, login, reset password, change email, saved shipping address',answer:'Create an account or sign in through My account. Member access requires age 21+ and acceptance of the research-only terms. Use Forgot password on sign-in to reset your password. In My account you can change email or password, save a shipping address to prefill checkout, and view your orders. Imported mailing-list contacts still need to create an account.',links:[{label:'My account',href:'/#account'}]},
 returns:{question:'Cancellation, refund, returns, damaged or incorrect items, address changes',answer:'Contact Tactical Amino promptly with your order number for cancellation or address changes. Unpaid orders can be canceled. For paid orders that have not shipped, contact Tactical Amino to arrange cancellation and a refund. For damaged, incorrect or missing items, include details and photos when available. Do not return products without contacting Tactical Amino first. Opened or used products are not accepted for change-of-mind returns.',links:[{label:'Returns and refunds policy',href:'/policies.html#returns'},{label:'Contact Tactical Amino',href:'/#contact'}]},
 coa:{question:'Certificate of analysis, lab report, batch, lot number',answer:'Open a product and select its COA tab to view an available report for that strength. Check the lot and batch information. A COA applies to the identified tested sample; it does not guarantee a different batch or authorize human or animal use. Contact Tactical Amino if a report is missing or you need help matching a lot.',links:[{label:'Browse products',href:'/#shop'},{label:'Contact Tactical Amino',href:'/#contact'}]},
 catalog:{question:'Product prices, stock, availability, recommendations, accessories, current sales',answer:'The catalog shows current available strengths and prices. Active sales appear beside regular prices, and the cart verifies stock, prices and discounts before you submit. I cannot confirm live inventory or pricing here. Please check the catalog or contact Tactical Amino about a specific listing.',links:[{label:'Shop',href:'/#shop'},{label:'Contact Tactical Amino',href:'/#contact'}]},
 research:{question:'Dosing, reconstitution, injection, medical advice, safety, treatment, effects, human or animal use',answer:'Products are offered solely for lawful laboratory research and are not intended for human or animal use. I cannot recommend a product, dose, injection or reconstitution instructions, or provide medical advice. For personal health questions, speak with a qualified healthcare professional.',links:[{label:'Product terms',href:'/policies.html#terms'}]},
 privacy:{question:'Personal data, privacy, delete account, chat data',answer:'See our privacy policy for account and order data. FAQ questions are matched to store answers in your browser. Do not enter passwords, payment information or personal health details. This helper does not send your questions to an AI service, access customer records, save a conversation to your account, or send it to Tactical Amino. Use the contact form to reach him.',links:[{label:'Privacy policy',href:'/policies.html#privacy'},{label:'Contact Tactical Amino',href:'/#contact'}]},
 contact:{question:'Human, Tactical Amino, support, email, response time, complaint, affiliate payouts, rewards, crypto',answer:'Contact Tactical Amino at tacticalaminos@gmail.com or use the contact form. Typical response time: 0–2 hours. I cannot change orders, verify payments, issue refunds, arrange affiliate rewards or promise features that are not available.',links:[{label:'Contact Tactical Amino',href:'/#contact'}]},
 unknown:{question:'Unrelated topic or insufficient information',answer:'I don’t have a verified answer to that. I can help with store FAQs, or you can contact Tactical Amino for more specific help. Typical response time: 0–2 hours.',links:[{label:'Contact Tactical Amino',href:'/#contact'}]}
};
export function faqReply(ids){
 const selected=Array.isArray(ids)&&ids.length&&ids.length<=2&&ids.every(id=>typeof id==='string'&&Object.hasOwn(faqKnowledge,id))?[...new Set(ids)]:['unknown'];
 const topics=selected.includes('research')?['research']:selected;
 return {answer:topics.map(id=>faqKnowledge[id].answer).join('\n\n'),links:[...new Map(topics.flatMap(id=>faqKnowledge[id].links).map(link=>[link.href,link])).values()],topics};
}

const matchers={
 research:/\b(dos(?:e|es|age|ing)|inject(?:ion|ions|ing)?|reconstitut\w*|side effects?|treat(?:ment)?|medical|pregnan\w*|safe to|human use|animal use|how (?:much|many) (?:should|do) i (?:take|use))\b/i,
 tracking:/\b(track(?:ing)?|where.{0,25}order|order status|missing (?:parcel|delivery)|package|parcel|arriv\w*)\b/i,
 returns:/\b(refund\w*|return\w*|cancel\w*|damag\w*|incorrect|wrong item|address (?:change|correction)|change (?:my |the )?address)\b/i,
 accounts:/\b(account|sign ?up|sign ?in|log ?in|password|forgot|saved address|change.{0,12}email|register\w*)\b/i,
 discounts:/\b(discount\w*|coupon\w*|promo\w*|code|first order|affiliate|referral|sale\w*|bulk|stack\w*)\b/i,
 shipping:/\b(ship(?:s|ping)?|postage|usps|deliver(?:y|ies)?|international|carrier)\b/i,
 payment:/\b(pay(?:ment|ments|pal)?|venmo|credit card|receipt|charged?|billing)\b/i,
 coa:/\b(coa\w*|certificate|analysis|lab report|batch|lot number)\b/i,
 privacy:/\b(privacy|personal data|delete.{0,15}account|chat data|store.{0,10}data)\b/i,
 contact:/\b(mark|human|contact|support|email|response time|complaint|reward\w*|crypto|payout\w*)\b/i,
 catalog:/\b(price\w*|stock|available|availability|product\w*|catalog|strength|accessor\w*|reta|bpc|mots|ghk|nad)\b/i,
 greeting:/^(hi|hello|hey|help|thanks|thank you)[!?.\s]*$/i
};
export function findFaqTopics(message){
 const text=String(message??'').trim().slice(0,1000);
 if(matchers.research.test(text))return ['research'];
 const found=Object.entries(matchers).filter(([key,pattern])=>key!=='research'&&pattern.test(text)).map(([key])=>key);
 // Specific requests take precedence over words such as email or shipping.
 if(found.includes('privacy'))return ['privacy'];
 if(found.includes('tracking'))return ['tracking'];
 if(found.includes('returns'))return ['returns'];
 return found.length?found.slice(0,2):['unknown'];
}
export function answerFaq(message){return faqReply(findFaqTopics(message));}
