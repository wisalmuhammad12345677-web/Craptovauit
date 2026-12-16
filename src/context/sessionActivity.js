export function createActivityEntry(activity, id) {
  if (activity?.status && activity.status !== 'Success') {
    throw new TypeError('Only successful operations can be recorded.')
  }
  const operation = activity?.operation
  if (operation !== 'Encryption' && operation !== 'Decryption') {
    throw new TypeError('Unsupported activity operation.')
  }
  const fileSizeBytes = activity.fileSizeBytes
  const timestamp = new Date(activity.timestamp)
  if (!Number.isSafeInteger(fileSizeBytes) || fileSizeBytes < 0 || !Number.isFinite(timestamp.getTime())) {
    throw new TypeError('Invalid activity details.')
  }
  const filename = Array.from(String(activity.filename || 'file').split(/[\\/]/u).pop())
    .filter((character) => character.codePointAt(0) >= 0x20 && character.codePointAt(0) !== 0x7f)
    .join('').slice(0, 255) || 'file'
  const mimeType = String(activity.mimeType || 'Unspecified file type').slice(0, 127)
  return { id, filename, operation, fileSizeBytes, timestamp: timestamp.toISOString(), status: 'Success', mimeType }
}

export function activityReducer(state, action) {
  if (action.type === 'activity/add' && action.activity?.status === 'Success') return [action.activity, ...state]
  if (action.type === 'activity/clear') return []
  return state
}

export function summarizeActivity(activities) {
  return activities.reduce((summary, activity) => {
    if (activity.status !== 'Success') return summary
    summary.totalOperations += 1
    if (activity.operation === 'Encryption') {
      summary.encryptedFiles += 1
      summary.encryptedBytes += activity.fileSizeBytes
    } else if (activity.operation === 'Decryption') {
      summary.decryptedFiles += 1
    }
    return summary
  }, { encryptedFiles: 0, decryptedFiles: 0, encryptedBytes: 0, totalOperations: 0 })
}

export function createWeeklyActivity(activities, now = new Date()) {
  const dates = Array.from({ length: 7 }, (_, offset) => {
    const day = new Date(now)
    day.setHours(0, 0, 0, 0)
    day.setDate(day.getDate() - (6 - offset))
    return day
  })
  return dates.map((day) => {
    const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`
    const counts = { encrypted: 0, decrypted: 0 }
    for (const activity of activities) {
      if (activity.status !== 'Success') continue
      const timestamp = new Date(activity.timestamp)
      if (`${timestamp.getFullYear()}-${timestamp.getMonth()}-${timestamp.getDate()}` !== key) continue
      if (activity.operation === 'Encryption') counts.encrypted += 1
      if (activity.operation === 'Decryption') counts.decrypted += 1
    }
    return { day: new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(day), ...counts }
  })
}
