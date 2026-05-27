import { useLocalStorage } from './useLocalStorage'
import type { AppData, WorkoutSession, ActiveWorkout, SetLog } from '../types'
import { DEFAULT_PROGRAM, DEFAULT_SETTINGS } from '../data/defaultProgram'

const STORAGE_KEY = 'liftlog:v1'

function createInitialData(): AppData {
  return {
    schemaVersion: 1,
    currentProgramId: DEFAULT_PROGRAM.id,
    programs: {
      [DEFAULT_PROGRAM.id]: DEFAULT_PROGRAM,
    },
    sessions: [],
    settings: DEFAULT_SETTINGS,
    activeWorkout: undefined,
  }
}

export function useWorkoutStore() {
  const [data, setData] = useLocalStorage<AppData>(STORAGE_KEY, createInitialData())

  // Normalize programs to always use the latest ExerciseTemplate shape
  // This handles users who have old data in localStorage from before the model change
  const normalizeProgram = (prog: any): any => {
    if (!prog) return DEFAULT_PROGRAM

    const normalizedDays = prog.days.map((day: any) => {
      const normalizedExercises = (day.exercises || []).map((ex: any) => {
        if (typeof ex === 'string') {
          return { name: ex, targetSets: 3 }
        }
        return ex
      })
      return { ...day, exercises: normalizedExercises }
    })

    return {
      ...prog,
      days: normalizedDays,
    }
  }

  const rawProgram = data.programs[data.currentProgramId] ?? DEFAULT_PROGRAM
  const program = normalizeProgram(rawProgram)

  const startWorkout = (dayId: string) => {
    const day = program.days.find((d: any) => d.id === dayId)
    if (!day) return

    // Support both old string[] and new ExerciseTemplate[] shapes for backward compat
    const exerciseNames = (day.exercises || []).map((ex: any) =>
      typeof ex === 'string' ? ex : ex.name
    )

    const active: ActiveWorkout = {
      dayId,
      startedAt: new Date().toISOString(),
      exercises: exerciseNames.map((name: any) => ({ exerciseName: name, sets: [] })),
    }

    setData({ ...data, activeWorkout: active })
  }

  const finishWorkout = () => {
    if (!data.activeWorkout) return

    const day = program.days.find((d: any) => d.id === data.activeWorkout!.dayId)
    const session: WorkoutSession = {
      id: crypto.randomUUID(),
      startedAt: data.activeWorkout.startedAt,
      completedAt: new Date().toISOString(),
      programId: data.currentProgramId,
      dayId: data.activeWorkout.dayId,
      dayName: day?.name ?? 'Unknown Day',
      exercises: data.activeWorkout.exercises,
    }

    const newSessions = [...data.sessions, session]

    setData({
      ...data,
      sessions: newSessions,
      activeWorkout: undefined,
    })

    return session
  }

  const cancelActiveWorkout = () => {
    setData({ ...data, activeWorkout: undefined })
  }

  // --- Set logging actions (core of the app) ---

  const logSet = (exerciseName: string, set: Omit<SetLog, 'id'>) => {
    if (!data.activeWorkout) return

    const newSet: SetLog = {
      id: crypto.randomUUID(),
      ...set,
    }

    const updatedExercises = data.activeWorkout.exercises.map((ex) => {
      if (ex.exerciseName === exerciseName) {
        return { ...ex, sets: [...ex.sets, newSet] }
      }
      return ex
    })

    setData({
      ...data,
      activeWorkout: {
        ...data.activeWorkout,
        exercises: updatedExercises,
      },
    })
  }

  const updateSet = (exerciseName: string, setId: string, updates: Partial<Omit<SetLog, 'id'>>) => {
    if (!data.activeWorkout) return

    const updatedExercises = data.activeWorkout.exercises.map((ex) => {
      if (ex.exerciseName === exerciseName) {
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...updates } : s)),
        }
      }
      return ex
    })

    setData({
      ...data,
      activeWorkout: {
        ...data.activeWorkout,
        exercises: updatedExercises,
      },
    })
  }

  const deleteSet = (exerciseName: string, setId: string) => {
    if (!data.activeWorkout) return

    const updatedExercises = data.activeWorkout.exercises.map((ex) => {
      if (ex.exerciseName === exerciseName) {
        return {
          ...ex,
          sets: ex.sets.filter((s) => s.id !== setId),
        }
      }
      return ex
    })

    setData({
      ...data,
      activeWorkout: {
        ...data.activeWorkout,
        exercises: updatedExercises,
      },
    })
  }

  // Get the most recent previous session for a given day (for comparison)
  const getPreviousSessionForDay = (dayId: string) => {
    return [...data.sessions]
      .reverse()
      .find((s) => s.dayId === dayId) ?? null
  }

  // Get all sessions for a specific day, sorted newest first
  const getSessionsForDay = (dayId: string) => {
    return [...data.sessions]
      .filter((s) => s.dayId === dayId)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
  }

  // Get a simple "best/last set" summary for an exercise in a session
  // Returns the last set performed for each exercise (good for quick week-over-week comparison)
  const getLastSetSummary = (session: any) => {
    return session.exercises.map((ex: any) => ({
      exerciseName: ex.exerciseName,
      lastSet: ex.sets.length > 0 ? ex.sets[ex.sets.length - 1] : null,
    }))
  }

  // Get week-over-week data for a specific day
  // Returns recent sessions with their "last set" summary
  const getWeekOverWeekForDay = (dayId: string, limit = 4) => {
    const sessions = getSessionsForDay(dayId).slice(0, limit)
    return sessions.map((session) => ({
      session,
      summary: getLastSetSummary(session),
      weekLabel: `Week of ${new Date(session.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
    }))
  }

  return {
    data,
    program,
    activeWorkout: data.activeWorkout,
    sessions: data.sessions,
    settings: data.settings,
    startWorkout,
    finishWorkout,
    cancelActiveWorkout,
    logSet,
    updateSet,
    deleteSet,
    getPreviousSessionForDay,
    getSessionsForDay,
    getWeekOverWeekForDay,
    getLastSetSummary,
  }
}
