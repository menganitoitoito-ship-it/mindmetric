import { domains, type Answer, type DomainId, type DomainResult, type Question, type Session, type SessionResult } from './types'
import { questions } from '../data/questions'

const levelRank = { iniciación: 0, intermedio: 1, avanzado: 2 } as const
function stableHash(value: string) {
  let hash = 2166136261
  for (const char of value) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return hash >>> 0
}

/** Deterministic, difficulty-balanced composition. Full evaluations contain ten items per domain. */
export function selectQuestions(mode: 'complete' | 'domain', selectedDomain?: DomainId, seed = String(Date.now())): Question[] {
  const targetDomains = mode === 'complete' ? domains.map((d) => d.id) : [selectedDomain ?? 'logical']
  const perDomain = new Map<DomainId, Question[]>()
  for (const domain of targetDomains) {
    const pool = questions.filter((q) => q.domain === domain && q.source !== 'practice')
    const ordered = [...pool].sort((a, b) => {
      const levelDiff = levelRank[a.difficulty] - levelRank[b.difficulty]
      return levelDiff || stableHash(`${seed}:${a.id}`) - stableHash(`${seed}:${b.id}`)
    })
    const buckets = [0, 1, 2].map((rank) => ordered.filter((q) => levelRank[q.difficulty] === rank))
    const selected: Question[] = []
    const usedSubcategories = new Set<string>()
    for (const [rank, count] of [3, 3, 4].entries()) {
      let candidates = buckets[rank]
      // The numeric advanced block is intentionally drawn from the four newer problem formats.
      if (domain === 'numeric' && rank === 2) candidates = candidates.filter((q) => /^numeric-gen-02(?:0[1-9]|[1-3]\d|40)$/.test(q.id))
      const fresh = candidates.filter((q) => !usedSubcategories.has(q.subcategory))
      const freshCategories = new Set(fresh.map((q) => q.subcategory))
      if (freshCategories.size >= count) candidates = fresh
      const groups = new Map<string, Question[]>()
      for (const question of candidates) groups.set(question.subcategory, [...(groups.get(question.subcategory) ?? []), question])
      const orderedGroups = [...groups.entries()]
        .sort(([a], [b]) => stableHash(`${seed}:${domain}:${rank}:${a}`) - stableHash(`${seed}:${domain}:${rank}:${b}`))
        .map(([, group]) => group.sort((a, b) => stableHash(`${seed}:${a.id}`) - stableHash(`${seed}:${b.id}`)))
      if (!orderedGroups.length) throw new Error(`No hay preguntas de nivel ${rank} suficientes para ${domain}`)
      const picked: Question[] = []
      for (let round = 0; picked.length < count; round++) {
        for (const group of orderedGroups) {
          if (picked.length === count) break
          if (group[round]) picked.push(group[round])
        }
      }
      selected.push(...picked)
      picked.forEach((question) => usedSubcategories.add(question.subcategory))
    }
    if (selected.length !== 10) throw new Error(`No hay diez preguntas puntuables suficientes para ${domain}`)
    perDomain.set(domain, selected)
  }
  const interleaved: Question[] = []
  for (let index = 0; index < 10; index++) targetDomains.forEach((domain) => interleaved.push(perDomain.get(domain)![index]))
  return interleaved
}

export function nextDifficulty(current: Question, correct: boolean, streak: number): number {
  // Transparent adaptive rule: two consecutive correct answers step up one level; any error resets the streak.
  const nextStreak = correct ? streak + 1 : 0
  const rank = levelRank[current.difficulty]
  return correct && nextStreak >= 2 ? Math.min(2, rank + 1) : !correct ? Math.max(0, rank - 1) : rank
}

export function scoreSession(session: Session, items: Question[] = questions): SessionResult {
  const byId = new Map(items.map((q) => [q.id, q]))
  const firstAnswerById = new Map<Answer['questionId'], Answer>()
  for (const answer of session.answers) {
    if (byId.has(answer.questionId) && !firstAnswerById.has(answer.questionId)) firstAnswerById.set(answer.questionId, answer)
  }
  const answers = [...firstAnswerById.values()]
  const domainResults: DomainResult[] = []
  for (const domain of domains) {
    const domainAnswers = answers.filter((answer) => byId.get(answer.questionId)?.domain === domain.id)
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
      medianMs
    })
  }
  const overall = domainResults.length ? Math.round(domainResults.reduce((sum, d) => sum + d.accuracy, 0) / domainResults.length) : 0
  const durationMs = answers.reduce((sum, answer) => sum + Math.max(0, answer.elapsedMs), 0)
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
