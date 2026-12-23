const assert = require('assert');
const { judge, summarize } = require('./logic.js');
assert.equal(judge({ kind: 'ipo', price: 20000, lockup: 5, pos: 'top', shares: 1 }).verdict, '제외');
assert.equal(judge({ kind: 'ipo', price: 20000, lockup: 35, pos: 'top', shares: 1 }).verdict, '청약');
assert.equal(judge({ kind: 'ipo', price: 5000, lockup: 35, pos: 'top', shares: 1 }).verdict, '제외'); // 5000*.25=1250<2000
assert.equal(judge({ kind: 'ipo', price: 20000, lockup: 35, pos: 'low', shares: 1 }).verdict, '제외');
assert.equal(judge({ kind: 'spac', price: 2000, shares: 10 }).verdict, '청약'); // 5000>=2000
const bad = [1, 2, 3].map(() => ({ kind: 'spac', openRet: 0.01 }));
assert.equal(judge({ kind: 'spac', price: 2000, shares: 10 }, bad).verdict, '보류');
const s = summarize([{ status: 'done', price: 2000, shares: 12, open: 3365 }, { status: 'done', price: 2000, shares: 1, open: 1900 }]);
assert.equal(s.n, 2); assert.equal(s.positive, 1); assert.equal(s.totalNet, (1365 * 12 - 2000) + (-100 - 2000));
console.log('ok');
const { due } = require('./validate.js');
const dd = { spacRecent: [{ listed: '2026-12-14' }], ipos: [
  { name: 'A', spac: false, sub: ['2027-01-13', '2027-01-14'], src: 'u' },
  { name: 'B', spac: false, sub: ['2027-02-02', '2027-02-03'], src: 'u' },
  { name: 'C', spac: false, sub: ['2027-01-13', '2027-01-14'], price: 1, lockup: 1, pos: 'top' },
  { name: 'S', spac: true, sub: ['2027-01-11', '2027-01-12'] }] };
assert.deepEqual(due(dd, '2026-12-23').map(x => x.name), []);            // 아직 이름
assert.deepEqual(due(dd, '2027-01-09').map(x => x.name), ['A', 'spacRecent']); // A는 청약 4일 전, 스팩 마지막 상장 14일 초과
assert.deepEqual(due(dd, '2027-01-09').find(x => x.name === 'A').need, ['price', 'lockup', 'pos']);
console.log('validate ok');
