'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(__dirname + '/base68.js', 'utf8');
const start = source.indexOf('function layout128(');
assert.ok(start >= 0, 'layout128 missing');
const layout = vm.runInNewContext(source.slice(start) + '\nlayout128');
function check(w, h, coords, minimum) {
  const points = coords.map(([cx, cy, half], i) => ({cx, cy, half, text: 'K' + i}));
  const labels = layout(points.map(p => ({...p})), w, h);
  assert.ok(labels.length >= minimum);
  assert.equal(new Set(labels.map(l => l.text)).size, labels.length);
  for (const [i, label] of labels.entries()) {
    const {x,y,cx,cy,half,text} = label;
    assert.deepEqual({cx,cy,half,text}, points.find(p => p.text === text));
    assert.ok(cx >= 0 && cy >= 0 && cx <= w && cy <= h, 'offscreen anchor');
    assert.ok(x >= half && x + half <= w && y >= 11 && y + 11 <= h, 'clipping');
    for (const prev of labels.slice(0,i))
      assert.ok(Math.abs(prev.x-x) >= prev.half+half || Math.abs(prev.y-y) >= 22, 'overlap');
  }
}
check(320,240,[[150,110,58],[165,112,58]],2);
check(320,240,[[-1,100,20],[321,110,20],[150,-1,20],[150,241,20]],0);
check(320,240,[[150,110,180]],0);
check(768,640,[[10,20,50],[755,605,55],[310,290,72],[335,300,58],[350,330,75]],2);
check(320,240,Array.from({length:20},(_,i)=>[140+i,100+i,55+i]),1);
