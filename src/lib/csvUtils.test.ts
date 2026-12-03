import { test } from 'node:test';
import assert from 'node:assert/strict';
import { neutralizeCsvValue, toCsvCell, buildCsv } from './csvUtils';

test('prefixes text that starts with a spreadsheet formula trigger', () => {
  assert.equal(neutralizeCsvValue('=HYPERLINK("http://x","y")'), `'=HYPERLINK("http://x","y")`);
  assert.equal(neutralizeCsvValue('+cmd|calc'), `'+cmd|calc`);
  assert.equal(neutralizeCsvValue('@SUM(A1)'), `'@SUM(A1)`);
  assert.equal(neutralizeCsvValue('-2+3'), `'-2+3`);
});

test('keeps real numbers and ordinary text unchanged', () => {
  assert.equal(neutralizeCsvValue(-5), '-5');
  assert.equal(neutralizeCsvValue('-5'), '-5');
  assert.equal(neutralizeCsvValue('-'), '-');
  assert.equal(neutralizeCsvValue('Mosnon TB 10X250'), 'Mosnon TB 10X250');
});

test('quotes cells and escapes quotes', () => {
  assert.equal(toCsvCell('a "b"'), '"a ""b"""');
  assert.equal(buildCsv([['x', '=1+1'], [null, 3]]), `"x","'=1+1"\n"","3"`);
});
