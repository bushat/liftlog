// ============================================
// LiftLog — Core Data Model
// Designed for clean persistence + future extensibility
// (see approved implementation plan for rationale)
// ============================================

export type SetLog = {
  id: string
  weight: number // stored as entered (lbs or kg per current settings)
  reps: number   // reps or seconds for time-based movements (planks)
  rpe: number    // 1-10
}

export type PerformedExercise = {
  exerciseName: string
  sets: SetLog[]
}

export type WorkoutSession = {
  id: string
  startedAt: string     // ISO
  completedAt: string   // ISO
  programId: string
  dayId: string
  dayName: string
  exercises: PerformedExercise[]
}

export type ProgramDay = {
  id: string
  name: string
  order: number
  exercises: ExerciseTemplate[]
}

export type ExerciseTemplate = {
  name: string
  targetSets: number
  targetReps?: string   // e.g. "8-12" or "10-12 per side"
}

export type Program = {
  id: string
  name: string
  days: ProgramDay[]
}

export type AppSettings = {
  weightUnit: 'lbs' | 'kg'
}

export type ActiveWorkout = {
  dayId: string
  startedAt: string
  exercises: PerformedExercise[]
}

export type AppData = {
  schemaVersion: 1
  currentProgramId: string
  programs: Record<string, Program>
  sessions: WorkoutSession[]
  settings: AppSettings
  activeWorkout?: ActiveWorkout
}
