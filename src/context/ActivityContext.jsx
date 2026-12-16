import { useMemo, useReducer } from 'react'
import ActivityContext from './activityStore.js'
import { activityReducer, createActivityEntry, createWeeklyActivity, summarizeActivity } from './sessionActivity.js'

export function ActivityProvider({ children }) {
  const [activities, dispatch] = useReducer(activityReducer, [])
  const value = useMemo(() => ({
    activities,
    addActivity(activity) {
      dispatch({ type: 'activity/add', activity: createActivityEntry(activity, globalThis.crypto.randomUUID()) })
    },
    summary: summarizeActivity(activities),
    weeklyActivity: createWeeklyActivity(activities),
  }), [activities])
  return <ActivityContext.Provider value={value}>{children}</ActivityContext.Provider>
}
