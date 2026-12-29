'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(__dirname + '/base68.js', 'utf8');
const start = source.indexOf('function momentText127(');
assert.ok(start >= 0);
const parts = vm.runInNewContext(source.slice(start) + '\nparts129');
for (const [direct, added, value, expected] of [
  [2.5, -4.25, -1.75, ['+2.5000', '-4.2500', '-1.7500']],
  [-3, 3, 0, ['-3.0000', '+3.0000', '0']],
  [-0, -1, -1, ['0', '-1.0000', '-1.0000']],
  [0.1, 0.2, 0.3, ['+0.1000', '+0.2000', '+0.3000']]
]) assert.deepEqual(Array.from(parts({direct, added, value})), expected);
assert.throws(() => parts({direct: 1, added: -2, value: 3}));
for (const key of ['direct', 'added', 'value'])
  for (const bad of [Infinity, -Infinity, NaN, undefined])
    assert.throws(() => parts({direct: 1, added: -1, value: 0, [key]: bad}));
