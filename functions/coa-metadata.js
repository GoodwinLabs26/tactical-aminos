// Member catalog reports expose display metadata only, never chunk locations or file bytes.
export function memberCoaMetadata(coa){
 if(!coa||typeof coa.title!=='string'||!['application/pdf','image/png','image/jpeg'].includes(coa.mimeType||'application/pdf'))return null;
 return {title:coa.title,lot:typeof coa.lot==='string'?coa.lot:'',mimeType:coa.mimeType||'application/pdf'};
}
