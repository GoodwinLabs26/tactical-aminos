// Preserve the chosen customer while filtering so typing never changes ownership.
export function matchingCustomers(customers,query='',selected=''){
 const words=String(query).trim().toLowerCase().split(/\s+/).filter(Boolean);
 return customers.filter(customer=>customer.id===selected||words.every(word=>`${customer.name||''} ${customer.email||''}`.toLowerCase().includes(word)));
}
