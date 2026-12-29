import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowRight, ArrowUpRight, BarChart3, BookOpenCheck, Brain, Check, ChevronLeft, ChevronRight, CircleHelp, Clock3, Download, FileText, Home, Library,
  LockKeyhole, Menu, Moon, Play, RotateCcw, Shield, Sparkles, Sun, Timer, Trash2
} from 'lucide-react'
import { domains, type DomainId, type Session, type SessionResult } from './engine/types'
import { answeredCount, compareResults, createSession, currentQuestion, scoreSession, selectQuestions } from './engine/evaluation'
import { clearAllData, getActiveSession, getSessions, getTheme, saveActiveSession, saveCompleted, saveTheme } from './engine/storage'
import { questionById, questions } from './data/questions'

type View = 'inicio' | 'pruebas' | 'resultados' | 'metodo' | 'privacidad'
const domainIcon: Record<DomainId, string> = Object.fromEntries(domains.map((domain) => [domain.id, domain.icon])) as Record<DomainId, string>
function formatDuration(ms: number) {
  const seconds = Math.round(ms / 1000)
  return seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, '0')} s`
}
function escapeCsv(value: string) { return `"${value.replaceAll('"', '""')}"` }
function downloadCsv(result: SessionResult) {
  const rows = [['Indicador', 'Resultado'], ['Índice de sesión (%)', `${result.overall}`], ['CI simulado (sin validez)', `${Math.round(70 + result.overall * 0.6)}`], ['Regla del CI simulado', '70 + 0,6 × índice de sesión'], [], ['Área', 'Aciertos', 'Preguntas', 'Precisión %', 'Mediana de respuesta (ms)'], ...result.domains.map((d) => [domains.find((x) => x.id === d.domain)?.name ?? d.domain, `${d.correct}`, `${d.total}`, `${d.accuracy}`, `${d.medianMs}`])]
  const blob = new Blob(['\ufeff' + rows.map((row) => row.map(escapeCsv).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'mindmetric-resultados.csv'; anchor.click(); URL.revokeObjectURL(url)
}

function App() {
  const [view, setView] = useState<View>('inicio')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getTheme())
  const [sessions, setSessions] = useState<Session[]>(() => getSessions())
  const [active, setActive] = useState<Session | null>(() => getActiveSession())
  const [paused, setPaused] = useState(false)
  const [report, setReport] = useState<SessionResult | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const questionStarted = useRef(performance.now())
  const savedAnswers = useRef(new Set<string>())
  const current = active ? currentQuestion(active, questions) : undefined
  const total = active?.questionIds.length ?? 0
  const progress = active ? Math.min(100, Math.round(answeredCount(active) / total * 100)) : 0

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector<HTMLMetaElement>('meta[name=theme-color]')?.setAttribute('content', theme === 'light' ? '#f6f7f4' : '#141b19')
    saveTheme(theme)
  }, [theme])
  useEffect(() => {
    if (!active || !current) return
    questionStarted.current = performance.now()
    savedAnswers.current = new Set(active.answers.map((answer) => answer.questionId))
    setElapsed(0)
    const timer = window.setInterval(() => setElapsed(Math.floor((performance.now() - questionStarted.current) / 1000)), 250)
    return () => window.clearInterval(timer)
  }, [active?.id, current?.id])
  useEffect(() => {
    if (current?.domain === 'speed' && elapsed >= current.recommendedSeconds && !savedAnswers.current.has(current.id)) submitAnswer(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, current?.id])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  function start(mode: 'complete' | 'domain', domain?: DomainId) {
    const selection = selectQuestions(mode, domain)
    const session = createSession(selection, mode === 'complete' ? 'Perfil cognitivo · evaluación completa' : `Prueba · ${domains.find((d) => d.id === domain)?.name}`)
    setActive(session); setPaused(false); saveActiveSession(session); setView('inicio'); setMenuOpen(false)
  }
  function finish(session: Session) {
    const completed = { ...session, completedAt: new Date().toISOString() }
    saveCompleted(completed)
    setSessions(getSessions()); setActive(null); setPaused(false); setReport(scoreSession(completed)); setView('resultados')
  }
  function submitAnswer(selectedIndex: number | null) {
    if (!active || !current || savedAnswers.current.has(current.id)) return
    savedAnswers.current.add(current.id)
    const answer = { questionId: current.id, selectedIndex, elapsedMs: Math.max(0, Math.round(performance.now() - questionStarted.current)) }
    const next = { ...active, answers: [...active.answers, answer] }
    setActive(next); saveActiveSession(next)
    if (next.answers.length >= next.questionIds.length) finish(next)
  }
  function abandon() {
    if (!active) return
    saveActiveSession(active); setPaused(true); setView('inicio'); setToast('Sesión guardada para continuar más tarde.')
  }
  function continueSaved() {
    const saved = getActiveSession()
    if (saved) { setActive(saved); setPaused(false); setView('inicio') }
  }
  function clearData() {
    clearAllData(); setSessions([]); setActive(null); setPaused(false); setReport(null); setToast('Datos locales eliminados.')
  }
  function openReport(session: Session) { setReport(scoreSession(session)); setView('resultados') }
  const nav = [
    { id: 'inicio' as const, label: 'Resumen', icon: Home },
    { id: 'pruebas' as const, label: 'Explorar pruebas', icon: Library },
    { id: 'resultados' as const, label: 'Resultados', icon: BarChart3 },
  ]

  return <div className="app-shell" data-view={view}>
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <button className="brand" onClick={() => { setView('inicio'); setMenuOpen(false) }} aria-label="Mindmetric, ir al resumen">
        <span className="brand-mark"><Brain size={20} strokeWidth={1.8} /></span><span className="brand-name">mindmetric<span>.</span></span>
      </button>
      <div className="side-label">ESPACIO PERSONAL</div>
      <nav aria-label="Navegación principal" className="main-nav">
        {nav.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${view === id ? 'selected' : ''}`} onClick={() => { if (id === 'resultados' && sessions[0]) openReport(sessions[0]); else setView(id); setMenuOpen(false) }}><Icon size={17} strokeWidth={1.8} />{label}{id === 'resultados' && sessions.length > 0 && <span className="nav-count">{sessions.length}</span>}</button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="local-note"><LockKeyhole size={15} /><span>Resultados guardados<br />solo en este dispositivo</span></div>
        <button className="nav-item subtle" onClick={() => { setView('metodo'); setMenuOpen(false) }}><CircleHelp size={17} />Cómo funciona</button>
        <button className="nav-item subtle" onClick={() => { setView('privacidad'); setMenuOpen(false) }}><Shield size={17} />Privacidad</button>
        <div className="version">MINDMETRIC · PILOTO 0.1</div>
      </div>
    </aside>
    {menuOpen && <button className="menu-backdrop" onClick={() => setMenuOpen(false)} aria-label="Cerrar navegación" />}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Abrir navegación"><Menu size={19} /></button>
        <div className="breadcrumb"><span>Mindmetric</span><ChevronRight size={14} />{view === 'inicio' ? 'Resumen' : view === 'pruebas' ? 'Biblioteca de pruebas' : view === 'resultados' ? 'Resultados' : view === 'metodo' ? 'Cómo funciona' : 'Privacidad'}</div>
        <button className="icon-button theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}>{theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}</button>
      </header>
      {active && current && !paused ? <Assessment session={active} current={current} elapsed={elapsed} progress={progress} onAnswer={submitAnswer} onExit={abandon} /> : view === 'inicio' ? <HomeView sessions={sessions} active={active} onStart={() => start('complete')} onResume={continueSaved} onDomain={(domain) => start('domain', domain)} onView={setView} onReport={openReport} /> : view === 'pruebas' ? <LibraryView onStart={(domain) => start('domain', domain)} onFull={() => start('complete')} /> : view === 'resultados' ? <ResultsView result={report ?? (sessions[0] ? scoreSession(sessions[0]) : null)} sessions={sessions} onOpen={openReport} onCsv={downloadCsv} onPrint={() => window.print()} onStart={() => start('complete')} /> : view === 'metodo' ? <MethodView /> : <PrivacyView onClear={clearData} />}
      {toast && <div className="toast" role="status"><Check size={16} />{toast}</div>}
    </main>
  </div>
}

function Header({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}
function HomeView({ sessions, active, onStart, onResume, onDomain, onView, onReport }: { sessions: Session[]; active: Session | null; onStart: () => void; onResume: () => void; onDomain: (id: DomainId) => void; onView: (view: View) => void; onReport: (session: Session) => void }) {
  const latest = sessions[0]
  const latestResult = latest ? scoreSession(latest) : null
  return <div className="page-content home-page">
    <Header eyebrow="UN ESPACIO PARA CONOCERTE MEJOR" title="Tu mente, en perspectiva." description="Explora distintas capacidades cognitivas con ejercicios breves, originales y claros." />
    <section className="hero-panel">
      <div className="hero-copy"><span className="pill"><Sparkles size={13} /> Evaluación orientativa</span><h2>Un perfil más completo<br className="desktop-break" /> empieza con curiosidad.</h2><p>Observa cómo resuelves tareas de razonamiento, memoria, atención y otras capacidades. Sin etiquetas. Sin prisa.</p>
        <div className="hero-actions"><button className="button primary" onClick={onStart}><Play size={16} fill="currentColor" />Comenzar evaluación<ArrowRight size={16} /></button>{active && <button className="button text-button" onClick={onResume}>Continuar sesión <ArrowRight size={15} /></button>}</div>
        <div className="hero-footnote"><LockKeyhole size={13} />Sin registro · Tus respuestas permanecen en este dispositivo</div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="orbit orbit-a"></div><div className="orbit orbit-b"></div><div className="orbit orbit-c"></div><div className="art-center"><span>mm</span><i></i></div><div className="art-label label-one">razonamiento <b>↗</b></div><div className="art-label label-two">memoria <b>◦</b></div><div className="art-label label-three">atención <b>⌖</b></div><div className="art-dot dot-one"></div><div className="art-dot dot-two"></div><div className="art-dot dot-three"></div></div>
    </section>
    {active && <button className="resume-banner" onClick={onResume}><div className="resume-icon"><RotateCcw size={17} /></div><div><b>Hay una sesión pendiente</b><span>{active.title} · {active.answers.length} de {active.questionIds.length} respuestas</span></div><ArrowRight size={18} /></button>}
    <div className="section-title-row"><div><div className="eyebrow">EXPLORA NUEVE ÁREAS</div><h2>Un perfil, varias perspectivas.</h2></div><button className="inline-link" onClick={() => onView('pruebas')}>Ver biblioteca <ArrowUpRight size={14} /></button></div>
    <div className="domain-grid">{domains.map((domain, i) => <button key={domain.id} className="domain-card" onClick={() => onDomain(domain.id)}><div className={`domain-symbol tone-${i % 5}`}>{domainIcon[domain.id]}</div><div className="domain-card-copy"><b>{domain.name}</b><span>{domain.description}</span></div><ChevronRight className="domain-arrow" size={17} /></button>)}</div>
    <section className="home-bottom"><div className="recent-box"><div className="section-title-row compact"><div><div className="eyebrow">TU RECORRIDO</div><h2>Actividad reciente</h2></div>{sessions.length > 1 && <button className="inline-link" onClick={() => onView('resultados')}>Ver todo <ArrowUpRight size={14} /></button>}</div>{latest && latestResult ? <button className="recent-session" onClick={() => onReport(latest)}><span className="recent-badge"><BarChart3 size={17} /></span><span className="recent-meta"><b>{latest.title}</b><small>{new Date(latest.completedAt ?? latest.startedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</small></span><span className="recent-score"><b>{latestResult.overall}</b><small>índice</small></span><ChevronRight size={17} /></button> : <div className="empty-recent"><span className="empty-dot">◌</span><span><b>Aquí aparecerán tus sesiones</b><small>Haz una prueba cuando te venga bien. No necesitas crear una cuenta.</small></span></div>}</div><div className="interpretation-note"><div className="note-icon"><CircleHelp size={17} /></div><div><b>Una medida para reflexionar</b><p>El informe muestra un CI simulado con una regla arbitraria, sin validez psicométrica. No sustituye una evaluación clínica.</p><button className="inline-link" onClick={() => onView('metodo')}>Conoce sus límites <ArrowRight size={14} /></button></div></div></section>
    <footer className="page-footer"><span>Mindmetric · una herramienta de exploración, no de diagnóstico</span><span><button onClick={() => onView('privacidad')}>Privacidad y condiciones</button><span>·</span><button onClick={() => onView('metodo')}>Metodología</button></span></footer>
  </div>
}

function LibraryView({ onStart, onFull }: { onStart: (id: DomainId) => void; onFull: () => void }) {
  return <div className="page-content library-page"><Header eyebrow="BIBLIOTECA" title="Pruebas a tu medida." description="Elige una de las nueve áreas para responder diez preguntas, o completa la evaluación de 90 preguntas (diez por área)." action={<button className="button primary small-button" onClick={onFull}><Sparkles size={15} />Evaluación completa · 90</button>} /><div className="library-notice"><CircleHelp size={16} /><span>El banco contiene 2.000 ejercicios, incluidas variantes generadas por reglas cuya equivalencia no está comprobada. Las puntuaciones son exploratorias y no están baremadas.</span></div><div className="library-list">{domains.map((domain, i) => <div className="library-row" key={domain.id}><div className={`domain-symbol tone-${i % 5}`}>{domainIcon[domain.id]}</div><div className="library-info"><h2>{domain.name}</h2><p>{domain.description}</p><div className="subtopic-list">{questions.filter((q) => q.domain === domain.id).reduce<string[]>((names, q) => names.includes(q.subcategory) ? names : [...names, q.subcategory], []).map((name) => <span key={name}>{name}</span>)}</div></div><div className="library-meta"><span><BookOpenCheck size={14} />10 preguntas</span><span><Clock3 size={14} />4–6 min</span><button className="button outline small-button" onClick={() => onStart(domain.id)}>Explorar <ArrowRight size={14} /></button></div></div>)}</div><p className="library-footnote">La puntuación resume aciertos en esta selección. El tiempo se registra aparte y solo hay límite en ejercicios de comparación de símbolos.</p></div>
}

function Assessment({ session, current, elapsed, progress, onAnswer, onExit }: { session: Session; current: NonNullable<ReturnType<typeof currentQuestion>>; elapsed: number; progress: number; onAnswer: (choice: number | null) => void; onExit: () => void }) {
  const domain = domains.find((item) => item.id === current.domain)!
  const number = session.answers.length + 1
  const isTimed = current.domain === 'speed'
  const remaining = Math.max(0, current.recommendedSeconds - elapsed)
  return <div className="assessment-screen"><div className="assessment-top"><button className="exit-assessment" onClick={onExit}><ChevronLeft size={17} />Salir y guardar</button><span className="assessment-session-label">{session.title}</span><span className="question-count">{String(number).padStart(2, '0')} <i>/</i> {String(session.questionIds.length).padStart(2, '0')}</span></div><div className="progress-track" role="progressbar" aria-label="Progreso de la evaluación" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div><div className="question-layout"><div className="question-intro"><span className="pill"><span className="domain-mini-icon">{domain.icon}</span>{domain.name}</span><h1>Una pregunta cada vez.</h1><p>Lee con calma. En esta versión, responder correctamente importa más que hacerlo rápido.</p><div className="question-side-note"><Shield size={15} /><span>Esta actividad es orientativa.<br />No hay una puntuación clínica.</span></div></div><div className="question-panel"><div className="question-panel-meta"><span>{current.subcategory}</span><span className={`difficulty difficulty-${current.difficulty}`}>{current.difficulty}</span></div><h2 className="question-text" aria-live="polite" aria-atomic="true">{current.prompt}</h2><div className="answer-options">{current.options.map((option, index) => <button className="answer-option" key={`${current.id}-${index}`} onClick={() => onAnswer(index)}><span className="answer-key">{String.fromCharCode(65 + index)}</span><span>{option}</span><ChevronRight size={16} className="option-chevron" /></button>)}</div><div className="question-panel-foot"><span className={isTimed ? 'timed-note' : ''}>{isTimed ? <><Timer size={14} /> {remaining}s para esta comparación</> : <><Clock3 size={14} /> Sin límite de tiempo</>}</span><span>La explicación aparece al finalizar.</span></div></div></div><div className="assessment-bottom"><span><LockKeyhole size={13} />Guardado automático en este dispositivo</span><span>{progress}% completado</span></div></div>
}

function describeSession(correct: number, total: number) {
  if (!total) return 'No hay respuestas suficientes para resumir esta sesión.'
  if (correct * 2 > total) return `Acertaste ${correct} de ${total} preguntas; en esta selección hubo más aciertos que errores.`
  if (correct * 2 === total) return `Acertaste ${correct} de ${total} preguntas; los aciertos y errores quedaron repartidos por igual.`
  return `Acertaste ${correct} de ${total} preguntas; en esta selección hubo más errores o preguntas sin responder que aciertos.`
}

function simulatedCi(index: number) { return Math.round(70 + index * 0.6) }

function ResultsView({ result, sessions, onOpen, onCsv, onPrint, onStart }: { result: SessionResult | null; sessions: Session[]; onOpen: (session: Session) => void; onCsv: (result: SessionResult) => void; onPrint: () => void; onStart: () => void }) {
  if (!result) return <div className="page-content empty-results"><div className="empty-results-mark"><BarChart3 size={25} /></div><Header eyebrow="RESULTADOS" title="Tus resultados, a tu ritmo." description="Completa una prueba para ver un resumen por áreas y guardar una referencia de tu sesión." /><button className="button primary" onClick={onStart}>Empezar una evaluación <ArrowRight size={15} /></button></div>
  const date = result.session.completedAt ?? result.session.startedAt
  const top = [...result.domains].sort((a, b) => b.accuracy - a.accuracy).slice(0, 2)
  const low = [...result.domains].sort((a, b) => a.accuracy - b.accuracy).slice(0, 2)
  const resultIndex = sessions.findIndex((session) => session.id === result.session.id)
  const previousSession = resultIndex >= 0 ? sessions[resultIndex + 1] : undefined
  const comparison = previousSession ? compareResults(result, scoreSession(previousSession)) : []
  const correctCount = result.domains.reduce((sum, d) => sum + d.correct, 0)
  const questionCount = result.domains.reduce((sum, d) => sum + d.total, 0)
  const simulatedCiScore = simulatedCi(result.overall)
  return <div className="page-content results-page"><Header eyebrow="RESUMEN DE SESIÓN" title="Tu perfil en perspectiva." description={`${result.session.title} · ${new Date(date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}`} action={<div className="result-actions"><button className="button outline small-button" onClick={() => onCsv(result)}><Download size={15} />Exportar CSV</button><button className="button primary small-button" onClick={onPrint}><FileText size={15} />Guardar informe PDF</button></div>} /><div className="result-disclaimer"><CircleHelp size={16} /><span><b>CI simulado, sin validez psicométrica.</b> La cifra es una conversión matemática arbitraria del índice de sesión; no es una medición real de CI.</span></div><div className="result-summary-grid"><div className="score-card"><div className="score-ring" style={{ '--score': `${result.overall}%` } as CSSProperties}><div><b>{result.overall}</b><small>/ 100</small></div></div><div><span className="eyebrow">ÍNDICE DE SESIÓN</span><h2>Rendimiento observado</h2><p>Media de precisión entre las áreas completadas.</p></div></div><div className="stat-card"><span className="stat-icon"><Check size={16} /></span><div><small>RESPUESTAS CORRECTAS</small><b>{result.domains.reduce((sum, d) => sum + d.correct, 0)}<i> / {result.domains.reduce((sum, d) => sum + d.total, 0)}</i></b><span>La precisión se informa por separado del tiempo.</span></div></div><div className="stat-card"><span className="stat-icon time"><Clock3 size={16} /></span><div><small>TIEMPO REGISTRADO</small><b>{formatDuration(result.durationMs)}</b><span>Una referencia descriptiva, sin penalización general.</span></div></div></div><section className="limitations result-reading"><div className="limitations-icon"><Sparkles size={17} /></div><div><b>Valoración descriptiva de esta sesión</b><p>{describeSession(correctCount, questionCount)} Esta lectura resume tus respuestas en los ejercicios realizados.</p><p><b>Estimación de CI simulada: {simulatedCiScore}</b></p><p>Regla aplicada: 70 + 0,6 × índice de sesión. El resultado es inventado para esta app, no es un CI real ni debe usarse para decisiones.</p></div></section><div className="result-detail-grid"><section className="report-card"><div className="report-card-heading"><div><span className="eyebrow">POR ÁREA</span><h2>Precisión de respuesta</h2></div><span className="legend-dot"></span></div><div className="bar-chart">{result.domains.map((d) => <div className="bar-row" key={d.domain}><span>{domains.find((x) => x.id === d.domain)?.short}</span><div className="bar-track"><span style={{ width: `${d.accuracy}%` }} /></div><b>{d.accuracy}%</b></div>)}</div><div className="chart-caption">Porcentaje de respuestas correctas en los ejercicios realizados.</div></section><section className="report-card radar-card"><div className="report-card-heading"><div><span className="eyebrow">VISTA GENERAL</span><h2>Mapa de áreas</h2></div></div><Radar result={result} /><div className="chart-caption">Vista de precisión normalizada. Las áreas sin preguntas no se muestran.</div></section></div>{comparison.length > 0 && <section className="report-card comparison-card"><div className="report-card-heading"><div><span className="eyebrow">EVOLUCIÓN DESCRIPTIVA</span><h2>Respecto a la sesión anterior</h2></div><div className="comparison-legend"><span><i className="previous-key" />Anterior</span><span><i className="current-key" />Actual</span></div></div><div className="comparison-chart">{comparison.map((item) => <div className="comparison-row" key={item.domain}><span>{domains.find((d) => d.id === item.domain)?.short}</span><div className="comparison-bars" role="img" aria-label={`${domains.find((d) => d.id === item.domain)?.name}: ${item.previous}% anterior, ${item.current}% actual`}><i style={{ width: `${item.previous}%` }} /><b style={{ width: `${item.current}%` }} /></div><strong className={item.difference > 0 ? 'change-up' : item.difference < 0 ? 'change-down' : ''}>{item.difference > 0 ? '+' : ''}{item.difference} pt</strong></div>)}</div><div className="chart-caption">Las sesiones pueden usar ejercicios distintos. El cambio es descriptivo y no demuestra una mejora psicométrica.</div></section>}<div className="interpretation-grid"><div className="interpretation-card"><span className="interpretation-icon strength"><ArrowUpRight size={16} /></span><div><span className="eyebrow">MAYOR PRECISIÓN EN ESTA SESIÓN</span><p>{top.map((d) => domains.find((x) => x.id === d.domain)?.name).join(' · ') || '—'}</p><small>Describe esta selección concreta; puede variar en otra sesión.</small></div></div><div className="interpretation-card"><span className="interpretation-icon explore"><Sparkles size={16} /></span><div><span className="eyebrow">ÁREAS PARA SEGUIR EXPLORANDO</span><p>{low.map((d) => domains.find((x) => x.id === d.domain)?.name).join(' · ') || '—'}</p><small>No son déficits ni conclusiones sobre tu capacidad.</small></div></div></div><section className="review-section"><div className="section-title-row compact"><div><span className="eyebrow">APRENDIZAJE</span><h2>Revisa tus respuestas</h2></div></div>{result.session.questionIds.map((id) => { const question = questionById.get(id); const answer = result.session.answers.find((item) => item.questionId === id); if (!question || !answer) return null; const correct = answer.selectedIndex === question.correctIndex; return <details className="review-item" key={id}><summary><span className={`review-status ${correct ? 'is-correct' : 'is-incorrect'}`}>{correct ? '✓' : '·'}</span><span>{question.prompt}</span><ChevronRight size={15} /></summary><div className="review-answer"><div><b>Tu respuesta</b><span>{answer.selectedIndex === null ? 'Sin respuesta' : question.options[answer.selectedIndex]}</span></div><div><b>Respuesta correcta</b><span>{question.options[question.correctIndex]}</span></div><p>{question.explanation}</p></div></details> })}</section><section className="limitations"><div className="limitations-icon"><Shield size={17} /></div><div><b>Cómo leer este resultado</b><p>Es una fotografía breve de tus respuestas a los ejercicios seleccionados. No se compara con una muestra representativa, no tiene baremos por edad y no permite inferir un CI real ni identificar condiciones clínicas. La cifra simulada es una conversión arbitraria, no una valoración psicométrica. El cansancio, el contexto y la familiaridad con este tipo de ejercicios pueden influir.</p></div></section>{sessions.length > 1 && <section className="history-section"><div className="section-title-row compact"><div><span className="eyebrow">HISTORIAL LOCAL</span><h2>Sesiones anteriores</h2></div></div>{sessions.slice(0, 8).map((session) => <button className="history-row" key={session.id} onClick={() => onOpen(session)}><span>{session.title}</span><small>{new Date(session.completedAt ?? session.startedAt).toLocaleDateString('es-ES')}</small><span className="history-index">{scoreSession(session).overall}</span><ChevronRight size={16} /></button>)}</section>}<div className="pdf-only"><h1>Mindmetric · Informe orientativo</h1><p>Fecha: {new Date(date).toLocaleDateString('es-ES')} · {result.session.title}</p><p>Índice experimental de rendimiento cognitivo: {result.overall}/100</p><p>Valoración descriptiva: {describeSession(correctCount, questionCount)}</p><p>CI simulado (sin validez): {simulatedCiScore}. Regla arbitraria: 70 + 0,6 × índice de sesión.</p><p>No es una medición de CI ni es comparable con pruebas profesionales.</p></div></div>
}
function Radar({ result }: { result: SessionResult }) {
  const size = 240, center = 120, radius = 82
  const present = domains.filter((d) => result.domains.some((r) => r.domain === d.id))
  const coords = (index: number, value: number) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / Math.max(1, present.length)
    const r = radius * value
    return [center + Math.cos(angle) * r, center + Math.sin(angle) * r]
  }
  const poly = (value: number) => present.map((_, index) => coords(index, value).join(',')).join(' ')
  const points = present.map((d, index) => coords(index, (result.domains.find((r) => r.domain === d.id)?.accuracy ?? 0) / 100))
  return <svg className="radar-svg" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Gráfico radar de precisión por área"><polygon points={poly(1)} /><polygon points={poly(.66)} /><polygon points={poly(.33)} />{present.map((domain, index) => { const [x, y] = coords(index, 1); return <line key={domain.id} x1={center} y1={center} x2={x} y2={y} /> })}<polygon className="radar-data" points={points.map((p) => p.join(',')).join(' ')} />{points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" />)}</svg>
}
function MethodView() {
  return <div className="page-content static-page"><Header eyebrow="TRANSPARENCIA" title="Cómo funciona." description="Qué mide esta versión, cómo se compone una sesión y qué conclusiones conviene evitar." /><div className="method-grid"><section className="method-card"><span className="method-number">01</span><h2>Banco de ejercicios</h2><p>El banco contiene 2.000 ejercicios en nueve áreas: 200 preguntas base y 1.800 variantes generadas con reglas y parámetros explícitos. Su equivalencia no está comprobada y no sustituyen ítems revisados clínicamente.</p></section><section className="method-card"><span className="method-number">02</span><h2>Selección equilibrada</h2><p>La evaluación completa propone 90 preguntas: diez en cada una de nueve áreas, con tres de iniciación, tres intermedias y cuatro avanzadas. Las pruebas individuales mantienen diez preguntas de un área.</p></section><section className="method-card"><span className="method-number">03</span><h2>Puntuación sencilla</h2><p>Cada acierto vale un punto y cada respuesta incorrecta o en blanco, cero. El índice resume el porcentaje de aciertos y el tiempo se comunica por separado; solo las comparaciones de símbolos tienen límite.</p></section><section className="method-card"><span className="method-number">04</span><h2>Selección fija por niveles</h2><p>La sesión toma una selección equilibrada de preguntas de la biblioteca. La regla de adaptación está documentada, pero no se aplica durante la sesión.</p></section></div><section className="limitations method-limit"><div className="limitations-icon"><CircleHelp size={17} /></div><div><b>Alcance actual y límites</b><p>No hay muestra normativa, estudios de fiabilidad, validación externa ni baremos por edad. El informe muestra un CI simulado con la regla arbitraria 70 + 0,6 × índice; no es una medición válida ni una puntuación comparable. Los datos no permiten afirmar altas capacidades, TDAH, autismo u otra condición. Para una evaluación clínica, consulta a un profesional cualificado.</p></div></section><div className="method-meta"><span><BookOpenCheck size={15} />Banco local v2026.2 · {questions.length} ítems</span><span><LockKeyhole size={15} />Sin envío de respuestas a servidores</span><span><Timer size={15} />El tiempo general no resta puntuación</span></div></div>
}
function PrivacyView({ onClear }: { onClear: () => void }) {
  const [confirm, setConfirm] = useState(false)
  return <div className="page-content static-page"><Header eyebrow="PRIVACIDAD Y USO" title="Tus datos, en tu dispositivo." description="Mindmetric funciona sin cuenta y guarda el historial únicamente en el almacenamiento local del navegador." /><div className="privacy-callout"><LockKeyhole size={18} /><div><b>El almacenamiento local no sale de este dispositivo.</b><p>Las respuestas y los resultados se guardan en localStorage. La versión actual no usa analítica ni transmite estos datos a servicios externos. Si borras los datos del navegador, el historial puede desaparecer.</p></div></div><div className="privacy-grid"><section className="method-card"><h2>Datos almacenados</h2><p>El historial de sesiones, las respuestas necesarias para calcular informes y tu preferencia de tema. No pedimos nombre, correo ni fecha de nacimiento.</p></section><section className="method-card"><h2>Uso previsto</h2><p>Exploración personal y educativa. No está diseñado para decisiones diagnósticas, laborales, académicas o de selección de personas.</p></section><section className="method-card"><h2>Base del piloto</h2><p>Este proyecto aún no publica una revisión jurídica formal. Esta nota describe el comportamiento actual del producto y no constituye una declaración de cumplimiento legal.</p></section></div><div className="data-delete"><div><b>Eliminar tus datos locales</b><p>Borra el historial de sesiones y cualquier evaluación guardada en este navegador.</p></div>{confirm ? <div className="confirm-actions"><button className="button danger-button small-button" onClick={() => { onClear(); setConfirm(false) }}><Trash2 size={14} />Eliminar ahora</button><button className="button outline small-button" onClick={() => setConfirm(false)}>Cancelar</button></div> : <button className="button outline small-button" onClick={() => setConfirm(true)}><Trash2 size={14} />Borrar datos</button>}</div><div className="legal-note"><b>Aviso del piloto</b><p>La aplicación todavía no incluye documentos legales revisados para publicación. Antes de ofrecerla al público se deben completar y revisar la política de privacidad, el aviso legal y las condiciones de uso según el contexto de despliegue.</p></div></div>
}

export default App
