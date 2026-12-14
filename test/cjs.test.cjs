const { test } = require('node:test')
const assert = require('node:assert/strict')
const { JSDOM } = require('jsdom')

globalThis.document = new JSDOM('<!doctype html><body></body>').window.document

test('require returns the library', () => {
  const toastr = require('../mini-toastr.js')
  assert.equal(typeof toastr.init, 'function')
  toastr.init().success('hi')
  assert.equal(document.querySelectorAll('.mini-toastr__notification').length, 1)
})