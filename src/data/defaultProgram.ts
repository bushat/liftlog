import type { Program, AppData } from '../types'

/**
 * The user's current 5-day split with target set/rep info.
 * Updated to support showing planned volume in the logging UI.
 */
export const DEFAULT_PROGRAM: Program = {
  id: 'program-5day-v1',
  name: '5-Day Split (Hypertrophy + Stability)',
  days: [
    {
      id: 'day-1-push',
      name: 'Day 1: Push',
      order: 1,
      exercises: [
        { name: 'Bench Press (barbell or dumbbell)', targetSets: 4, targetReps: '8–12' },
        { name: 'Overhead Press (dumbbell or machine)', targetSets: 3, targetReps: '10–12' },
        { name: 'Incline Dumbbell Press', targetSets: 3, targetReps: '10–12' },
        { name: 'Lateral Raises', targetSets: 3, targetReps: '12–15' },
        { name: 'Face Pulls (band or cable)', targetSets: 3, targetReps: '12–15' },
        { name: 'Tricep Pushdowns', targetSets: 3, targetReps: '12–15' },
      ],
    },
    {
      id: 'day-2-pull',
      name: 'Day 2: Pull',
      order: 2,
      exercises: [
        { name: 'Pull-Ups or Lat Pulldown', targetSets: 4, targetReps: '8–12' },
        { name: 'Bent-Over Row', targetSets: 3, targetReps: '10–12' },
        { name: 'Single-Arm Dumbbell Row', targetSets: 3, targetReps: '10–12 per side' },
        { name: 'Rear Delt Flyes', targetSets: 3, targetReps: '12–15' },
        { name: 'Face Pulls', targetSets: 3, targetReps: '12–15' },
        { name: 'Bicep Curls', targetSets: 3, targetReps: '12–15' },
      ],
    },
    {
      id: 'day-3-legs',
      name: 'Day 3: Legs',
      order: 3,
      exercises: [
        { name: 'Squat variation (Back Squat, Goblet, or Leg Press)', targetSets: 4, targetReps: '8–12' },
        { name: 'Romanian Deadlift', targetSets: 3, targetReps: '10–12' },
        { name: 'Bulgarian Split Squats or Lunges', targetSets: 3, targetReps: '10–12 per leg' },
        { name: 'Calf Raises', targetSets: 3, targetReps: '12–15' },
        { name: 'Plank variations', targetSets: 3, targetReps: '20–45 sec' },
      ],
    },
    {
      id: 'day-4-upper-lite',
      name: 'Day 4: Upper Lite',
      order: 4,
      exercises: [
        { name: 'Push-Up variations', targetSets: 3, targetReps: '12–15+' },
        { name: 'Rows (seated or bent-over)', targetSets: 3, targetReps: '12–15' },
        { name: 'Overhead Press (light dumbbells)', targetSets: 3, targetReps: '12–15' },
        { name: 'Band Pull-Aparts + External Rotations', targetSets: 3, targetReps: '15 each' },
        { name: 'Face Pulls (light)', targetSets: 3, targetReps: '15' },
      ],
    },
    {
      id: 'day-5-lower-lite',
      name: 'Day 5: Lower Lite',
      order: 5,
      exercises: [
        { name: 'Single-Leg RDL or Step-Ups', targetSets: 3, targetReps: '12–15 per leg' },
        { name: 'Glute Bridge or Hip Thrust', targetSets: 3, targetReps: '12–15' },
        { name: 'Calf Raises (light)', targetSets: 3, targetReps: '15–20' },
        { name: 'Core circuit (Dead Bug + Bird-Dog + Side Plank)', targetSets: 3, targetReps: '3 rounds' },
      ],
    },
  ],
}

export const DEFAULT_SETTINGS: AppData['settings'] = {
  weightUnit: 'lbs',
}
