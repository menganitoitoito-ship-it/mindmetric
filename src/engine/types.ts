export type DomainId = 'verbal' | 'abstract' | 'logical' | 'numeric' | 'memory' | 'attention' | 'speed' | 'spatial' | 'flexibility'
export type Difficulty = 'iniciación' | 'intermedio' | 'avanzado'
export type Question = {
  id: string
  domain: DomainId
  subcategory: string
  difficulty: Difficulty
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  recommendedSeconds: number
  capability: string
  scoring: string
  difficultyRationale: string
  source: 'scored' | 'practice' | 'generated'
}
export type Answer = { questionId: string; selectedIndex: number | null; elapsedMs: number }
export type Session = { id: string; startedAt: string; completedAt?: string; title: string; answers: Answer[]; questionIds: string[]; interrupted?: boolean }
export type DomainResult = { domain: DomainId; correct: number; total: number; accuracy: number; medianMs: number; consistency: number | null }
export type SessionResult = { session: Session; domains: DomainResult[]; overall: number; durationMs: number }

export const domains: { id: DomainId; name: string; short: string; description: string; icon: string }[] = [
  { id: 'verbal', name: 'Comprensión verbal', short: 'Verbal', description: 'Significados, relaciones y comprensión del lenguaje.', icon: 'Aa' },
  { id: 'abstract', name: 'Razonamiento abstracto', short: 'Abstracto', description: 'Reglas y relaciones que no dependen de palabras.', icon: '◇' },
  { id: 'logical', name: 'Razonamiento lógico', short: 'Lógico', description: 'Inferencias a partir de premisas explícitas.', icon: '∴' },
  { id: 'numeric', name: 'Razonamiento numérico', short: 'Numérico', description: 'Patrones y relaciones entre cantidades.', icon: '∑' },
  { id: 'memory', name: 'Memoria de trabajo', short: 'Memoria', description: 'Mantener y transformar información mentalmente.', icon: '↔' },
  { id: 'attention', name: 'Atención', short: 'Atención', description: 'Buscar objetivos y distinguir señales relevantes.', icon: '◎' },
  { id: 'speed', name: 'Velocidad de procesamiento', short: 'Velocidad', description: 'Comparar información sencilla con precisión.', icon: '↯' },
  { id: 'spatial', name: 'Capacidad visoespacial', short: 'Espacial', description: 'Imaginar posiciones y transformaciones de formas.', icon: '⬡' },
  { id: 'flexibility', name: 'Flexibilidad cognitiva', short: 'Flexibilidad', description: 'Cambiar de regla y considerar alternativas.', icon: '⤨' },
]
