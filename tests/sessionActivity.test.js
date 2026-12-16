import test from 'node:test'
import assert from 'node:assert/strict'
import { activityReducer, createActivityEntry, createWeeklyActivity, summarizeActivity } from '../src/context/sessionActivity.js'

const sessionEntries = [
  { id: 'a', filename: 'notes.txt', operation: 'Encryption', fileSizeBytes: 1200, timestamp: '2026-12-10T10:00:00.000Z', status: 'Success', mimeType: 'text/plain' },
  { id: 'b', filename: 'scan.png', operation: 'Decryption', fileSizeBytes: 800, timestamp: '2026-12-11T10:00:00.000Z', status: 'Success', mimeType: 'image/png' },
]

test('successful operations update session history and dashboard totals', () => {
  const state = sessionEntries.reduce((activities, activity) => activityReducer(activities, { type: 'activity/add', activity }), [])
  assert.deepEqual(state.map((activity) => activity.filename), ['scan.png', 'notes.txt'])
  assert.deepEqual(summarizeActivity(state), {
    encryptedFiles: 1,
    decryptedFiles: 1,
    encryptedBytes: 1200,
    totalOperations: 2,
  })
})

test('encryption and decryption records contain safe activity metadata', () => {
  const encrypted = createActivityEntry({ ...sessionEntries[0], password: 'secret', key: 'secret', plaintext: 'secret', salt: 'secret', iv: 'secret' }, 'new-encryption')
  const decrypted = createActivityEntry(sessionEntries[1], 'new-decryption')
  const state = activityReducer(activityReducer([], { type: 'activity/add', activity: encrypted }), { type: 'activity/add', activity: decrypted })
  assert.deepEqual(state.map(({ operation }) => operation), ['Decryption', 'Encryption'])
  for (const entry of state) {
    for (const field of ['password', 'key', 'plaintext', 'salt', 'iv']) assert.equal(field in entry, false)
  }
})

test('failed operations cannot be added or included in statistics and chart', () => {
  const failed = { ...sessionEntries[0], status: 'Failed' }
  assert.throws(() => createActivityEntry(failed, 'failed'), /Only successful/u)
  const state = activityReducer([], { type: 'activity/add', activity: failed })
  assert.deepEqual(state, [])
  assert.deepEqual(summarizeActivity([failed]), { encryptedFiles: 0, decryptedFiles: 0, encryptedBytes: 0, totalOperations: 0 })
  assert.equal(createWeeklyActivity([failed], new Date('2026-12-10T15:00:00.000Z')).reduce((total, day) => total + day.encrypted + day.decrypted, 0), 0)
})

test('empty activity produces zero dashboard totals and chart counts', () => {
  assert.deepEqual(summarizeActivity([]), { encryptedFiles: 0, decryptedFiles: 0, encryptedBytes: 0, totalOperations: 0 })
  assert.equal(createWeeklyActivity([], new Date('2026-12-11T15:00:00.000Z')).length, 7)
  assert.equal(createWeeklyActivity([], new Date('2026-12-11T15:00:00.000Z')).reduce((total, day) => total + day.encrypted + day.decrypted, 0), 0)
})

test('weekly dashboard chart counts activity on the matching day only', () => {
  const chart = createWeeklyActivity(sessionEntries, new Date('2026-12-11T15:00:00.000Z'))
  assert.equal(chart.length, 7)
  assert.equal(chart.reduce((total, day) => total + day.encrypted, 0), 1)
  assert.equal(chart.reduce((total, day) => total + day.decrypted, 0), 1)
})

test('session history can clear without persistence', () => {
  const state = sessionEntries.reduce((activities, activity) => activityReducer(activities, { type: 'activity/add', activity }), [])
  assert.deepEqual(activityReducer(state, { type: 'activity/clear' }), [])
})

test('activity entries retain only approved non-sensitive fields', () => {
  const entry = createActivityEntry({ ...sessionEntries[0], password: 'never retain', key: 'secret key', plaintext: 'private bytes', salt: 'secret salt' }, 'safe-id')
  assert.deepEqual(entry, { ...sessionEntries[0], id: 'safe-id' })
  assert.equal('password' in entry, false)
  assert.equal('key' in entry, false)
  assert.equal('plaintext' in entry, false)
  assert.equal('salt' in entry, false)
})
