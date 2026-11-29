import { useState } from 'react'
import { supabase } from '../lib/supabase'
import ThemeToggle from '../components/ThemeToggle'

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [grade, setGrade] = useState(7)
  const [message, setMessage] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMessage('')

    if (mode === 'register') {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) return setMessage(error.message)

      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({ id: data.user.id, full_name: name, grade })
        if (profileError) return setMessage(profileError.message)
      }
      setMessage('Account ban gaya. Ab login karein.')
      setMode('login')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return setMessage(error.message)
      setMessage('Login successful')
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-brand">
        <svg className="auth-network" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g>
            <line className="net-line" x1="80" y1="120" x2="210" y2="70" />
            <line className="net-line" x1="210" y1="70" x2="340" y2="140" />
            <line className="net-line" x1="340" y1="140" x2="470" y2="60" />
            <line className="net-line" x1="470" y1="60" x2="540" y2="210" />
            <line className="net-line" x1="80" y1="120" x2="120" y2="300" />
            <line className="net-line" x1="210" y1="70" x2="270" y2="280" />
            <line className="net-line" x1="340" y1="140" x2="410" y2="330" />
            <line className="net-line" x1="540" y1="210" x2="560" y2="380" />
            <line className="net-line" x1="120" y1="300" x2="270" y2="280" />
            <line className="net-line" x1="270" y1="280" x2="410" y2="330" />
            <line className="net-line" x1="410" y1="330" x2="560" y2="380" />
            <line className="net-line" x1="120" y1="300" x2="60" y2="470" />
            <line className="net-line" x1="270" y1="280" x2="200" y2="520" />
            <line className="net-line" x1="410" y1="330" x2="350" y2="470" />
            <line className="net-line" x1="560" y1="380" x2="500" y2="560" />
            <line className="net-line" x1="60" y1="470" x2="200" y2="520" />
            <line className="net-line" x1="200" y1="520" x2="350" y2="470" />
            <line className="net-line" x1="350" y1="470" x2="500" y2="560" />
            <line className="net-line" x1="60" y1="470" x2="140" y2="680" />
            <line className="net-line" x1="200" y1="520" x2="300" y2="690" />
            <line className="net-line" x1="350" y1="470" x2="300" y2="690" />
            <line className="net-line" x1="500" y1="560" x2="460" y2="720" />
            <line className="net-line" x1="300" y1="690" x2="460" y2="720" />
            <line className="net-line" x1="140" y1="680" x2="300" y2="690" />
            <line className="net-line" x1="270" y1="280" x2="350" y2="470" />
          </g>
          <g>
            <circle className="net-node" cx="80" cy="120" r="4" />
            <circle className="net-node" cx="210" cy="70" r="4" />
            <circle className="net-node" cx="340" cy="140" r="4" />
            <circle className="net-node" cx="470" cy="60" r="4" />
            <circle className="net-node" cx="540" cy="210" r="4" />
            <circle className="net-node" cx="120" cy="300" r="4" />
            <circle className="net-node-gold net-pulse" cx="270" cy="280" r="6" />
            <circle className="net-node" cx="410" cy="330" r="4" />
            <circle className="net-node" cx="560" cy="380" r="4" />
            <circle className="net-node" cx="60" cy="470" r="4" />
            <circle className="net-node" cx="200" cy="520" r="4" />
            <circle className="net-node-gold net-pulse net-pulse-2" cx="350" cy="470" r="6" />
            <circle className="net-node" cx="500" cy="560" r="4" />
            <circle className="net-node" cx="140" cy="680" r="4" />
            <circle className="net-node" cx="300" cy="690" r="4" />
            <circle className="net-node" cx="460" cy="720" r="4" />
          </g>
        </svg>

        <div className="brand-top">
          <div className="logo-row">
            <span className="logo-mark" aria-hidden="true">AI</span>
            <span className="logo-text">AI Explorer</span>
          </div>
        </div>

        <div className="brand-hero">
          <span className="eyebrow brand-eyebrow">Grade 7-8 · Responsible AI</span>
          <h2 className="brand-title">Learn how AI works, one card at a time.</h2>
          <span className="gold-rule" aria-hidden="true" />
          <ul className="brand-points">
            <li>Short lessons with simple explanations</li>
            <li>Hands-on activities and instant quiz feedback</li>
            <li>A personal dashboard to track your progress</li>
          </ul>
        </div>

        <p className="brand-foot">Built for students, teachers and curious minds.</p>
      </aside>

      <main className="auth-form-wrap">
        <svg className="auth-curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 H40 C100 25 100 75 40 100 H0 Z" />
          <path className="auth-curve-line" d="M40 0 C100 25 100 75 40 100" />
        </svg>

        <div className="auth-topbar">
          <ThemeToggle />
        </div>

        <div className="auth-form">
          <div className="auth-heading">
            <h1 className="auth-title">
              {mode === 'register' ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="auth-sub">
              {mode === 'register' ? 'It takes less than a minute.' : 'Log in to continue your lessons.'}
            </p>
          </div>

          <div className="segmented" role="tablist" aria-label="Log in or register">
            <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => setMode('login')}>
              Log in
            </button>
            <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => setMode('register')}>
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form-fields">
            {mode === 'register' && (
              <>
                <label className="field">
                  <span className="field-label">Full name</span>
                  <input
                    className="input"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </label>
                <label className="field">
                  <span className="field-label">Grade</span>
                  <select className="select" value={grade} onChange={(e) => setGrade(Number(e.target.value))}>
                    <option value={7}>Grade 7</option>
                    <option value={8}>Grade 8</option>
                  </select>
                </label>
              </>
            )}

            <label className="field">
              <span className="field-label">Email</span>
              <input
                className="input"
                type="email"
                placeholder="name@school.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span className="field-label">Password</span>
              <input
                className="input"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button type="submit" className="btn btn-primary btn-block">
              {mode === 'register' ? 'Create account' : 'Log in'}
            </button>
          </form>

          {message && <p className="msg" role="status">{message}</p>}
        </div>
      </main>
    </div>
  )
}