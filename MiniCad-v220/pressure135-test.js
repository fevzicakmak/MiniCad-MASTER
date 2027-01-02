'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname + '/base68.js', 'utf8');
const start = source.indexOf('function pressure135(');
assert.ok(start >= 0, 'pressure135 missing');
const pressure = vm.runInNewContext(source.slice(start) + '\npressure135');
const loaded = Object.freeze({area:0.25, reactionKN:12.5, pressureKPa:50, state:'COMPRESSION'});
assert.equal(pressure(loaded),50);
assert.equal(pressure({...loaded, area:2, reactionKN:3, pressureKPa:1.5}),1.5);
assert.equal(pressure({...loaded, state:'OPEN', reactionKN:0, pressureKPa:0}),0);
for (const patch of [
  {area:0}, {area:-0.25}, {reactionKN:-1}, {pressureKPa:-50}, {pressureKPa:49},
  {state:'OPEN'}, {reactionKN:0,pressureKPa:0}, {state:'UNKNOWN'}
]) assert.throws(()=>pressure({...loaded,...patch}));
for (const field of ['area','reactionKN','pressureKPa'])
  for (const bad of [NaN,Infinity,-Infinity,undefined])
    assert.throws(()=>pressure({...loaded,[field]:bad}));
