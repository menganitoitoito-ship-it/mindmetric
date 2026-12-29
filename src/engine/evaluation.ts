import { domains, type Answer, type DomainId, type DomainResult, type Question, type Session, type SessionResult } from './types'
import { questions } from '../data/questions'

const levelRank = { iniciación: 0, intermedio: 1, avanzado: 2 } as const
function stableHash(value: string) {
  let hash = 2166136261
  for (const char of value) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return hash >>> 0
}

/** Deterministic, difficulty-balanced composition. Full evaluations contain two items per domain. */
export function selectQuestions(mode: 'complete' | 'domain', selectedDomain?: DomainId, seed = String(Date.now())): Question[] {
  const chosen: Question[] = []
  const targetDomains = mode === 'complete' ? domains.map((d) => d.id) : [selectedDomain ?? 'logical']
  for (const domain of targetDomains) {
    const pool = questions.filter((q) => q.domain === domain && q.source === 'scored')
    const ordered = [...pool].sort((a, b) => {
      const levelDiff = levelRank[a.difficulty] - levelRank[b.difficulty]
      return levelDiff || stableHash(`${seed}:${a.id}`) - stableHash(`${seed}:${b.id}`)
    })
    const take = mode === 'complete' ? 2 : 10
    if (ordered.length < take) throw new Error(`No hay suficientes preguntas puntuables para ${domain}`)
    if (mode === 'complete') {
      chosen.push(ordered[1], ordered[Math.min(10, ordered.length - 1)])
    } else {
      const buckets = [0, 1, 2].map((rank) => ordered.filter((q) => levelRank[q.difficulty] === rank))
      const counts = [3, 3, 4]
      buckets.forEach((bucket, rank) => chosen.push(...bucket.slice(0, counts[rank])))
    }
  }
  // Interleave domains while preserving the planned coverage.
  if (mode === 'complete') {
    const interleaved: Question[] = []
    for (let i = 0; i < 2; i++) targetDomains.forEach((domain) => {
      const item = chosen.find((q, idx) => q.domain === domain && idx >= 0 && !interleaved.includes(q) && (i === 0 ? levelRank[q.difficulty] <= 1 : true))
      if (item) interleaved.push(item)
    })
    return interleaved.length === chosen.length ? interleaved : chosen
  }
  return chosen
}

export function nextDifficulty(current: Question, correct: boolean, streak: number): number {
  // Transparent adaptive rule: two consecutive correct answers step up one level; any error resets the streak.
  const nextStreak = correct ? streak + 1 : 0
  const rank = levelRank[current.difficulty]
  return correct && nextStreak >= 2 ? Math.min(2, rank + 1) : !correct ? Math.max(0, rank - 1) : rank
}

export function scoreSession(session: Session, items: Question[] = questions): SessionResult {
  const byId = new Map(items.map((q) => [q.id, q]))
  const domainResults: DomainResult[] = []
  for (const domain of domains) {
    const domainAnswers = session.answers.filter((answer) => byId.get(answer.questionId)?.domain === domain.id)
    if (!domainAnswers.length) continue
    const scored = domainAnswers.map((answer) => ({
      correct: answer.selectedIndex === byId.get(answer.questionId)?.correctIndex,
      elapsedMs: Math.max(0, answer.elapsedMs)
    }))
    const elapsed = scored.map((x) => x.elapsedMs).sort((a, b) => a - b)
    const medianMs = elapsed.length % 2
      ? elapsed[(elapsed.length - 1) / 2]
      : Math.round((elapsed[elapsed.length / 2 - 1] + elapsed[elapsed.length / 2]) / 2)
    domainResults.push({
      domain: domain.id,
      correct: scored.filter((x) => x.correct).length,
      total: scored.length,
      accuracy: Math.round(scored.filter((x) => x.correct).length / scored.length * 100),
      medianMs,
      consistency: scored.length >= 3 ? Math.round((1 - Math.sqrt(scored.reduce((sum, x) => sum + (Number(x.correct) - scored.filter((y) => y.correct).length / scored.length) ** 2, 0) / scored.length) * 2) * 100) : null
    })
  }
  const overall = domainResults.length ? Math.round(domainResults.reduce((sum, d) => sum + d.accuracy, 0) / domainResults.length) : 0
  const durationMs = session.answers.reduce((sum, answer) => sum + Math.max(0, answer.elapsedMs), 0)
  return { session, domains: domainResults, overall, durationMs }
}

export function compareResults(current: SessionResult, previous: SessionResult) {
  const previousByDomain = new Map(previous.domains.map((domain) => [domain.domain, domain.accuracy]))
  return current.domains.flatMap((domain) => {
    const earlier = previousByDomain.get(domain.domain)
    return earlier === undefined ? [] : [{ domain: domain.domain, previous: earlier, current: domain.accuracy, difference: domain.accuracy - earlier }]
  })
}

export function createSession(items: Question[], title: string): Session {
  return {
    id: `mm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    startedAt: new Date().toISOString(), title, answers: [], questionIds: items.map((item) => item.id)
  }
}

export function answeredCount(session: Session) { return session.answers.length }
export function currentQuestion(session: Session, items: Question[]) {
  const answeredIds = new Set(session.answers.map((answer: Answer) => answer.questionId))
  return items.find((item) => session.questionIds.includes(item.id) && !answeredIds.has(item.id))
}
