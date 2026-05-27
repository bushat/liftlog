import { useState } from 'react'
import { Dumbbell, History } from 'lucide-react'
import { useWorkoutStore } from './hooks/useWorkoutStore'

type View = 'select' | 'logging' | 'history'

function App() {
  const [currentView, setCurrentView] = useState<View>('select')
  const [_selectedDay, setSelectedDay] = useState<string | null>(null)

  // Logging form state (which exercise is currently being logged)
  const [loggingExercise, setLoggingExercise] = useState<string | null>(null)
  const [formWeight, setFormWeight] = useState('')
  const [formReps, setFormReps] = useState('')
  const [formRpe, setFormRpe] = useState(8)

  // State for showing previous week comparison while logging
  const [showPreviousWeek, setShowPreviousWeek] = useState(false)

  const {
    data,
    program,
    activeWorkout,
    sessions,
    startWorkout,
    finishWorkout,
    cancelActiveWorkout,
    logSet,
    updateSet,
    deleteSet,
    getPreviousSessionForDay,
    getWeekOverWeekForDay,
    // getSessionsForDay, // available for future use
  } = useWorkoutStore()

  // Days come from the real program (seeded from defaultProgram.ts)
  const days = program.days
    .sort((a: any, b: any) => a.order - b.order)
    .map((day: any) => {
      const lastSession = [...sessions]
        .reverse()
        .find((s) => s.dayId === day.id)
      return {
        id: day.id,
        name: day.name,
        subtitle: day.exercises.slice(0, 3).map((ex: any) => ex.name).join(' • ') + (day.exercises.length > 3 ? '…' : ''),
        last: lastSession ? 'Recent' : 'Never',
      }
    })

  const handleStartDay = (dayId: string) => {
    startWorkout(dayId)
    setSelectedDay(dayId)
    setCurrentView('logging')
  }

  const handleFinish = () => {
    const saved = finishWorkout()
    setCurrentView('select')
    setSelectedDay(null)
    if (saved) {
      alert(`Workout saved! (${saved.exercises.length} exercises logged)`)
    }
  }

  const handleCancel = () => {
    cancelActiveWorkout()
    setCurrentView('select')
    setSelectedDay(null)
  }

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-bg/95 backdrop-blur border-b border-border px-5 py-4 flex items-center justify-between safe-bottom">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-accent flex items-center justify-center">
            <Dumbbell className="w-5 h-5 text-bg" />
          </div>
          <div>
            <div className="font-semibold text-2xl tracking-tight">LiftLog</div>
            <div className="text-xs text-text-muted -mt-1">5-Day Split</div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-text-muted">
          <button onClick={() => setCurrentView('history')} className="p-3 rounded-2xl hover:bg-bg-card active:bg-bg-elevated touch-target">
            <History className="w-5 h-5" />
          </button>
          <button 
            onClick={() => {
              if (confirm('Reset all data and start fresh?')) {
                localStorage.removeItem('liftlog:v1')
                window.location.reload()
              }
            }} 
            className="p-3 rounded-2xl hover:bg-bg-card active:bg-bg-elevated touch-target text-xs text-text-subtle"
            title="Reset all data"
          >
            Reset
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-5 pb-24">
        {currentView === 'select' && (
          <>
            <div className="pt-8 pb-6">
              <div className="text-3xl font-semibold tracking-tighter">Ready to train?</div>
              <p className="text-text-muted mt-1">Select a day from your 5-day split.</p>
            </div>

            <div className="space-y-3">
              {days.map((day: any) => (
                <button
                  key={day.id}
                  onClick={() => handleStartDay(day.id)}
                  className="card w-full text-left p-5 active:bg-bg-elevated transition-colors flex flex-col gap-1 touch-target"
                >
                  <div className="flex justify-between items-start">
                    <div className="font-semibold text-xl">{day.name}</div>
                    <div className="text-xs px-3 py-1 rounded-full bg-bg-elevated text-text-muted whitespace-nowrap mt-0.5">
                      {day.last}
                    </div>
                  </div>
                  <div className="text-text-muted text-[15px]">{day.subtitle}</div>
                </button>
              ))}
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={() => setCurrentView('history')}
                className="btn btn-secondary text-base px-8"
              >
                View History
              </button>
            </div>
          </>
        )}

        {currentView === 'logging' && activeWorkout && (
          <div className="pt-6 pb-24">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-bg/95 backdrop-blur py-3 -mx-5 px-5 z-10 border-b border-border">
              <div>
                <div className="text-xs text-accent font-semibold tracking-[1px]">IN PROGRESS</div>
                <div className="text-2xl font-semibold tracking-tight">
                  {program.days.find((d: any) => d.id === activeWorkout.dayId)?.name}
                </div>
              </div>
              <button onClick={handleFinish} className="btn btn-primary text-base px-5 py-2.5">
                Finish
              </button>
            </div>

            {/* Previous Week Comparison Button (per user's request) */}
            <div className="mb-4">
              <button
                onClick={() => setShowPreviousWeek(!showPreviousWeek)}
                className="text-sm text-accent underline active:opacity-70"
              >
                {showPreviousWeek ? 'Hide' : 'View'} previous week’s best sets
              </button>
            </div>

            {showPreviousWeek && activeWorkout && (
              <div className="card p-4 mb-6 bg-bg">
                <div className="text-xs uppercase tracking-wider text-text-subtle mb-2">
                  Previous Week (Best/Last Set)
                </div>
                {(() => {
                  const weekData = getWeekOverWeekForDay(activeWorkout.dayId, 2)
                  if (weekData.length < 2) {
                    return <div className="text-sm text-text-muted">Not enough data from previous week yet.</div>
                  }
                  const prevWeek = weekData[1] // Second most recent = previous week
                  return (
                    <div className="space-y-1 text-sm">
                      {prevWeek.summary.map((item: any) => (
                        <div key={item.exerciseName} className="flex justify-between">
                          <span className="text-text-muted">{item.exerciseName}</span>
                          <span>
                            {item.lastSet 
                              ? `${item.lastSet.weight} × ${item.lastSet.reps} @ ${item.lastSet.rpe}`
                              : '—'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )
                })()}
              </div>
            )}

            {/* Exercises */}
            <div className="space-y-6">
              {activeWorkout.exercises.map((exercise) => {
                const previousSession = getPreviousSessionForDay(activeWorkout.dayId)
                const previousExercise = previousSession?.exercises.find(
                  (ex) => ex.exerciseName === exercise.exerciseName
                )
                const isLoggingThis = loggingExercise === exercise.exerciseName

                const handleLogSet = () => {
                  const weight = parseFloat(formWeight)
                  const reps = parseInt(formReps, 10)

                  if (!weight || !reps) return

                  logSet(exercise.exerciseName, {
                    weight,
                    reps,
                    rpe: formRpe,
                  })

                  // Keep form open + prefill with last values for rapid successive sets
                  setFormWeight(String(weight))
                  setFormReps(String(reps))
                  // Keep the same RPE by default
                }

                const closeLoggingForm = () => {
                  setLoggingExercise(null)
                  setFormWeight('')
                  setFormReps('')
                }

                return (
                  <div key={exercise.exerciseName} className="card p-5">
                    {/* Exercise Header - always show name + target volume */}
                    <div className="mb-3">
                      <div className="font-semibold text-xl">{exercise.exerciseName}</div>
                      {(() => {
                        const currentDay = program.days.find((d: any) => d.id === activeWorkout.dayId)
                        const template = currentDay?.exercises.find((e: any) => e.name === exercise.exerciseName)
                        const target = template?.targetSets ?? 3
                        const done = exercise.sets.length
                        return (
                          <div className="text-sm text-text-muted mt-0.5">
                            Target: {target} sets {done > 0 && `• ${done} logged`}
                          </div>
                        )
                      })()}
                    </div>

                    {/* Previous Session Comparison */}
                    {previousExercise && previousExercise.sets.length > 0 && (
                      <div className="prev-block mb-4">
                        <div className="text-xs text-text-subtle mb-1.5 font-medium">LAST TIME</div>
                        <div className="flex flex-wrap gap-2">
                          {previousExercise.sets.map((set, idx) => (
                            <div key={idx} className="prev-set">
                              {set.weight} × {set.reps} <span className="text-text-subtle">@</span> {set.rpe}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Current Sets */}
                    {exercise.sets.length > 0 && (
                      <div className="space-y-2 mb-4">
                        {exercise.sets.map((set) => (
                          <div
                            key={set.id}
                            className="set-row flex items-center justify-between text-sm"
                          >
                            <div>
                              <span className="font-medium text-base">{set.weight}</span>
                              <span className="text-text-muted"> × </span>
                              <span className="font-medium text-base">{set.reps}</span>
                              <span className="text-text-muted mx-1.5">@</span>
                              <span className="font-medium">RPE {set.rpe}</span>
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={() => {
                                  const newWeight = prompt('Weight?', String(set.weight))
                                  const newReps = prompt('Reps?', String(set.reps))
                                  const newRpe = prompt('RPE?', String(set.rpe))

                                  if (newWeight && newReps && newRpe) {
                                    updateSet(exercise.exerciseName, set.id, {
                                      weight: parseFloat(newWeight),
                                      reps: parseInt(newReps, 10),
                                      rpe: parseInt(newRpe, 10),
                                    })
                                  }
                                }}
                                className="px-3 py-1 text-xs rounded-xl bg-bg-elevated text-text-muted active:bg-zinc-700"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteSet(exercise.exerciseName, set.id)}
                                className="px-3 py-1 text-xs rounded-xl bg-bg-elevated text-danger active:bg-zinc-700"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Log Set Section */}
                    {!isLoggingThis ? (
                      <button
                        onClick={() => {
                          setLoggingExercise(exercise.exerciseName)
                          setFormRpe(8)
                        }}
                        className="btn btn-primary w-full text-base mt-1"
                      >
                        {exercise.sets.length > 0 ? '+ Log another set' : '+ Log Set'}
                      </button>
                    ) : (
                      <div className="mt-3 space-y-3 border border-border rounded-2xl p-4 bg-bg">
                        <div className="text-xs uppercase tracking-wider text-text-subtle">
                          Logging set #{exercise.sets.length + 1}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <div className="text-xs text-text-muted mb-1">WEIGHT ({data.settings.weightUnit})</div>
                            <input
                              type="number"
                              step="0.5"
                              inputMode="decimal"
                              value={formWeight}
                              onChange={(e) => setFormWeight(e.target.value)}
                              className="input text-center text-2xl py-3"
                              placeholder="225"
                              autoFocus
                            />
                          </div>
                          <div>
                            <div className="text-xs text-text-muted mb-1">REPS</div>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={formReps}
                              onChange={(e) => setFormReps(e.target.value)}
                              className="input text-center text-2xl py-3"
                              placeholder="8"
                            />
                          </div>
                        </div>

                        {/* RPE Buttons */}
                        <div>
                          <div className="text-xs text-text-muted mb-1.5">RPE</div>
                          <div className="flex gap-2">
                            {[6, 7, 8, 9, 10].map((rpe) => (
                              <button
                                key={rpe}
                                onClick={() => setFormRpe(rpe)}
                                className={`rpe-btn flex-1 ${formRpe === rpe ? 'active' : ''}`}
                              >
                                {rpe}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-3 pt-1">
                          <button onClick={closeLoggingForm} className="btn btn-ghost flex-1">
                            Cancel
                          </button>
                          <button
                            onClick={handleLogSet}
                            disabled={!formWeight || !formReps}
                            className="btn btn-primary flex-1 disabled:opacity-50"
                          >
                            Add Set
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <button onClick={handleCancel} className="mt-8 w-full btn btn-ghost text-base">
              Cancel Workout
            </button>
          </div>
        )}

        {currentView === 'history' && (
          <div className="pt-8 pb-16">
            <h1 className="mb-6">History</h1>

            {sessions.length === 0 ? (
              <div className="card p-6 text-text-muted">
                No workouts logged yet.<br />
                Complete your first session and it will appear here.
              </div>
            ) : (
              <div className="space-y-6">
                {(() => {
                  // Group sessions by week (simple week grouping)
                  const sorted = [...sessions].sort((a: any, b: any) => 
                    new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
                  )

                  const weeks: { [key: string]: any[] } = {}

                  sorted.forEach((session: any) => {
                    const date = new Date(session.completedAt)
                    const monday = new Date(date)
                    monday.setDate(date.getDate() - date.getDay() + 1)
                    const weekKey = monday.toISOString().split('T')[0]

                    if (!weeks[weekKey]) weeks[weekKey] = []
                    weeks[weekKey].push(session)
                  })

                  return Object.entries(weeks).map(([weekKey, weekSessions]) => {
                    const weekStart = new Date(weekKey)
                    const weekLabel = `Week of ${weekStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`

                    return (
                      <div key={weekKey}>
                        <div className="text-sm font-semibold text-text-muted mb-2 px-1">
                          {weekLabel}
                        </div>
                        <div className="space-y-2">
                          {weekSessions.map((session: any) => (
                            <div 
                              key={session.id} 
                              className="card p-5 active:bg-bg-elevated cursor-pointer"
                              onClick={() => {
                                // Show basic session info + simple previous comparison
                                const prev = getPreviousSessionForDay(session.dayId)
                                let message = `${session.dayName}\n\n`
                                message += `Date: ${new Date(session.completedAt).toLocaleDateString()}\n\n`
                                
                                if (prev && prev.id !== session.id) {
                                  message += `Previous week had ${prev.exercises.length} exercises.\n`
                                  message += `(Full week-over-week view coming soon)`
                                } else {
                                  message += "First time doing this day."
                                }
                                alert(message)
                              }}
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="font-semibold">{session.dayName}</div>
                                  <div className="text-xs text-text-subtle mt-0.5">
                                    {new Date(session.completedAt).toLocaleDateString()}
                                  </div>
                                </div>
                                <div className="text-right text-sm text-text-muted">
                                  {session.exercises.length} exercises<br />
                                  {session.exercises.reduce((sum: number, ex: any) => sum + ex.sets.length, 0)} sets
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })
                })()}
              </div>
            )}

            <button
              onClick={() => setCurrentView('select')}
              className="mt-8 btn btn-secondary w-full text-base"
            >
              Back to Day Select
            </button>
          </div>
        )}
      </main>

      {/* Bottom nav (simple for now) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-bg/95 border-t border-border backdrop-blur flex justify-around py-2 safe-bottom z-50">
        <button
          onClick={() => { setCurrentView('select'); setSelectedDay(null) }}
          className={`flex flex-col items-center gap-1 px-6 py-2 text-sm ${currentView === 'select' ? 'text-accent' : 'text-text-muted'}`}
        >
          <Dumbbell className="w-5 h-5" />
          <span>Train</span>
        </button>
        <button
          onClick={() => setCurrentView('history')}
          className={`flex flex-col items-center gap-1 px-6 py-2 text-sm ${currentView === 'history' ? 'text-accent' : 'text-text-muted'}`}
        >
          <History className="w-5 h-5" />
          <span>History</span>
        </button>
      </nav>
    </div>
  )
}

export default App
