// Links contain only a public code. The backend resolves its owner and eligibility.
const KEY='ta-referral-v1',TTL=30*24*60*60*1000;
export function normalizeReferral(value){const code=String(value??'').trim().toUpperCase();return /^[A-Z0-9_-]{1,30}$/.test(code)?code:null;}
export function affiliateLink(code){const normalized=normalizeReferral(code);if(!normalized)throw new Error('Invalid referral code.');return `https://www.tacticalaminos.com/?ref=${encodeURIComponent(normalized)}#shop`;}
export function captureReferral({search='',storage,now=Date.now()}={}){
  let incoming=null;try{incoming=normalizeReferral(new URLSearchParams(search).get('ref'));}catch{}
  if(incoming){try{storage?.setItem(KEY,JSON.stringify({code:incoming,expiresAt:now+TTL}));}catch{}return incoming;}
  try{const saved=JSON.parse(storage?.getItem(KEY)||'null');if(saved&&Number.isFinite(saved.expiresAt)&&saved.expiresAt>now&&saved.expiresAt<=now+TTL)return normalizeReferral(saved.code);storage?.removeItem(KEY);}catch{}
  return null;
}
