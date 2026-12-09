// Refresh confirmed starter contents without touching live inventory, sales or COAs.
export function confirmedStarterPatch(product,current){
 if(product.id!=='starter-pack')return null;
 const patch={name:product.name,strength:product.strength,category:product.category,priceCents:product.priceCents,compoundKey:product.compoundKey,published:true,pendingDetails:[]};
 return Object.entries(patch).some(([key,value])=>JSON.stringify(current[key])!==JSON.stringify(value))?patch:null;
}
