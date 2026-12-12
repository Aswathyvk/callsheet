const test = require('node:test');
const assert = require('node:assert');
const c = require('./core.js');

test('toTime', () => {
  assert.equal(c.toTime('9:30pm'), '21:30');
  assert.equal(c.toTime('12am'), '00:00');
  assert.equal(c.toTime('25:00'), '');
});
test('byTime sorts without changing input', () => {
  const a = [{ time: '10:00' }, { time: '07:00' }];
  assert.equal(c.byTime(a)[0].time, '07:00');
  assert.equal(a[0].time, '10:00');
});
test('parseScenes keeps good lines, reports bad', () => {
  const r = c.parseScenes('Sc 4A, INT. Kitchen, 9:30\nno time here');
  assert.deepEqual(r.scenes, [{ no: '4A', desc: 'INT. Kitchen', time: '09:30' }]);
  assert.equal(r.skipped.length, 1);
});
test('share link round trip, non-English text', () => {
  const s = c.normalise({ location: 'കണ്ണൂർ', cast: [{ name: 'A', time: '07:00' }] });
  assert.deepEqual(c.decode(c.encode(s)), s);
});