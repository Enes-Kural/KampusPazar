import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isEduTr } from './edu.ts';

test('accepts a university email address under .edu.tr', () => {
  assert.equal(isEduTr('  Ogrenci@Ogr.Gumushane.edu.tr  '), true);
});

test('rejects addresses outside the .edu.tr domain boundary', () => {
  assert.equal(isEduTr('student@gmail.com'), false);
  assert.equal(isEduTr('student@university.edu.tr.example.com'), false);
  assert.equal(isEduTr('not-an-email'), false);
});
