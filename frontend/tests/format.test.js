import test from 'node:test'
import assert from 'node:assert/strict'
import { clock, day, errorMessage, fullName, money } from '../src/utils/format.js'

test('workplace dates and clocks use the configured timezone', () => {
  assert.equal(day('2026-01-01'), '1 Jan 2026')
  assert.match(clock('2026-01-01T19:30:00Z', 'Asia/Kolkata'), /1:00/)
  assert.equal(clock(null, 'UTC'), '–')
})
test('names handle profiles and unlinked admins', () => {
  assert.equal(fullName({first_name: 'Test', last_name: 'Person'}), 'Test Person')
  assert.equal(fullName({email: 'test@example.org'}), 'test@example.org')
})
test('payroll preserves decimal strings for display', () => {
  assert.match(money('253.40'), /253\.40/)
})
test('validation messages and network failures are readable', () => {
  assert.equal(errorMessage({response:{data:{detail:[{msg:'Invalid date'}]}}}), 'Invalid date')
  assert.match(errorMessage(new Error()), /try again/)
  assert.match(errorMessage({config:{url:'/session'},response:{status:404}}), /session endpoint/)
  assert.equal(errorMessage({config:{url:'/employees/me'},response:{status:404,data:{detail:'No profile'}}}), 'No profile')
})
