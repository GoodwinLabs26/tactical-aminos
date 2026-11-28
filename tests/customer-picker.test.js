import test from 'node:test';
import assert from 'node:assert/strict';
import {matchingCustomers} from '../customer-picker.js';
const people=[{id:'1',name:'Jane Smith',email:'jane@example.com'},{id:'2',name:'John Smith',email:'john@elsewhere.com'},{id:'3',name:'Other',email:'other@example.com'}];
test('customer picker searches names and email case-insensitively across words',()=>{assert.deepEqual(matchingCustomers(people,' JANE EXAMPLE ').map(p=>p.id),['1']);assert.equal(matchingCustomers(people,'smith').length,2);assert.equal(matchingCustomers(people,'not here').length,0);assert.equal(matchingCustomers(people).length,3);});
test('search preserves selected owner even when not among search matches',()=>{assert.deepEqual(matchingCustomers(people,'john','1').map(p=>p.id),['1','2']);assert.equal(matchingCustomers([{id:'x'}],'x').length,0);});
