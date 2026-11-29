import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import ThemeToggle from '../components/ThemeToggle'

type Lesson = { id: number; title: string; topic: string | null; minutes: number | null }
type LessonCard = { id: number; body: string; sort_order: number }

export default function Dashboard() {
  const [name, setName] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [completed, setCompleted] = useState<number[]>([])
  const [openLesson, setOpenLesson] = useState<Lesson | null>(null)
  const [cards, setCards] = useState<LessonCard[]>([])
  const [cardIndex, setCardIndex] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return
      setUserId(data.user.id)
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', data.user.id)
        .single()
      setName(profile?.full_name ?? data.user.email ?? '')
    })

    supabase
      .from('lessons')
      .select('id, title, topic, minutes')
      .order('sort_order')
      .then(({ data, error }) => {
        if (error) return setError(error.message)
        setLessons(data ?? [])
      })
  }, [])

  useEffect(() => {
    if (!userId) return
    supabase
      .from('progress')
      .select('lesson_id')
      .eq('user_id', userId)
      .then(({ data }) => {
        setCompleted((data ?? []).map((r) => r.lesson_id))
      })
  }, [userId])

  async function openLessonView(lesson: Lesson) {
    const { data, error } = await supabase
      .from('lesson_cards')
      .select('id, body, sort_order')
      .eq('lesson_id', lesson.id)
      .order('sort_order')
    if (error) return setError(error.message)
    setCards(data ?? [])
    setCardIndex(0)
    setOpenLesson(lesson)
  }

  async function markComplete() {
    if (!openLesson || !userId) return
    const { error } = await supabase
      .from('progress')
      .insert({ user_id: userId, lesson_id: openLesson.id })
    if (error && !error.message.includes('duplicate')) return setError(error.message)
    setCompleted((c) => (c.includes(openLesson.id) ? c : [...c, openLesson.id]))
    setOpenLesson(null)
  }

  const card = cards[cardIndex]
  const isLast = cardIndex === cards.length - 1

  return (
    <div className="dash-shell">
      <header className="dash-header">
        <div className="logo-row">
          <span className="logo-mark" aria-hidden="true">AI</span>
          <span className="logo-text">AI Explorer</span>
        </div>
        <div className="dash-actions">
          <ThemeToggle />
          <button type="button" className="btn btn-ghost" onClick={() => supabase.auth.signOut()}>
            Log out
          </button>
        </div>
      </header>

      <main className="dash-main">
        <p className="eyebrow">Dashboard</p>
        <h1 className="auth-title">Welcome, {name || 'student'}</h1>

        <div className="stat-grid">
          <div className="card stat">
            <span className="hint">Lessons completed</span>
            <strong>{completed.length} / {lessons.length}</strong>
          </div>
          <div className="card stat">
            <span className="hint">Average quiz score</span>
            <strong>—</strong>
          </div>
          <div className="card stat">
            <span className="hint">Activities finished</span>
            <strong>0</strong>
          </div>
        </div>

        {error && <p className="msg" role="status">{error}</p>}

        {openLesson ? (
          <section className="card lesson-view">
            <p className="eyebrow">
              {openLesson.topic ?? 'Lesson'} · {openLesson.minutes ?? 5} min
            </p>
            <h2 className="lesson-title">{openLesson.title}</h2>
            {card && <p className="lesson-body">{card.body}</p>}
            <p className="hint">Card {cardIndex + 1} of {cards.length}</p>

            <div className="lesson-nav">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={cardIndex === 0}
                onClick={() => setCardIndex((i) => i - 1)}
              >
                Back
              </button>
              {isLast ? (
                <button type="button" className="btn btn-primary" onClick={markComplete}>
                  Mark complete
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={() => setCardIndex((i) => i + 1)}>
                  Next
                </button>
              )}
            </div>

            <button type="button" className="btn btn-ghost" onClick={() => setOpenLesson(null)}>
              Close lesson
            </button>
          </section>
        ) : (
          <section className="lesson-list">
            <h2 className="section-title">Lessons</h2>
            <div className="lesson-grid">
              {lessons.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className="card lesson-card"
                  onClick={() => openLessonView(l)}
                >
                  <span className="hint">
                    {completed.includes(l.id) ? 'Completed' : 'Not started'} · {l.minutes ?? 5} min
                  </span>
                  <strong>{l.title}</strong>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}