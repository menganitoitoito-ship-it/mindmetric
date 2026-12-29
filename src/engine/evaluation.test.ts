import { describe, expect, it } from 'vitest'
import { questions, validateBank } from '../data/questions'
import { domains } from './types'
import { compareResults, createSession, nextDifficulty, scoreSession, selectQuestions } from './evaluation'

describe('banco de preguntas', () => {
  it('incluye 2040 ítems con metadatos y respuesta dentro de opciones', () => {
    expect(questions).toHaveLength(2040)
    expect(questions.filter((question) => question.source === 'generated')).toHaveLength(1840)
    expect(validateBank()).toEqual([])
    for (const question of questions) {
      expect(question.options).toHaveLength(4)
      expect(question.correctIndex).toBeGreaterThanOrEqual(0)
      expect(question.correctIndex).toBeLessThan(question.options.length)
      expect(question.explanation.length).toBeGreaterThan(10)
      expect(question.difficultyRationale.length).toBeGreaterThan(10)
    }
    expect(questions.filter((question) => question.options.some((option) => /^opción alternativa\b/i.test(option)))).toEqual([])
    expect(questions.filter((question) => question.source === 'scored')).toHaveLength(200)
    for (const domain of domains) {
      expect(questions.filter((question) => question.domain === domain.id && question.source === 'scored')).toHaveLength(domain.id === 'logical' ? 40 : 20)
      expect(questions.filter((question) => question.domain === domain.id && question.source === 'generated')).toHaveLength(domain.id === 'numeric' ? 240 : 200)
    }
  })
  it('rechaza enunciados repetidos tras normalizar acentos y puntuación', () => {
    const item = questions[0]
    const changedPrompt = { ...item, id: `${item.id}-variant`, prompt: item.prompt.toUpperCase().replaceAll(':', ' : ') }
    expect(validateBank([item, changedPrompt])).toContain(`Enunciado duplicado: ${changedPrompt.id}`)
  })
})

describe('composición y puntuación', () => {
  it('compone una evaluación completa con cobertura equilibrada por dominio', () => {
    const selected = selectQuestions('complete', undefined, 'fixed-test')
    expect(selected).toHaveLength(90)
    expect(new Set(selected.map((q) => q.domain)).size).toBe(9)
    expect(new Set(selected.map((q) => q.id)).size).toBe(90)
    for (const domain of domains) {
      const byLevel = selected.filter((question) => question.domain === domain.id)
      expect(byLevel.filter((question) => question.difficulty === 'iniciación')).toHaveLength(3)
      expect(byLevel.filter((question) => question.difficulty === 'intermedio')).toHaveLength(3)
      expect(byLevel.filter((question) => question.difficulty === 'avanzado')).toHaveLength(4)
    }
  })
  it('mantiene las soluciones del bloque numérico según una tabla de comprobación', () => {
    const expected = ['16','162','25','65','2','23','1','26','720','31','37','6,25','67','29','4','54','1440','0','38','8']
    const numeric = questions.filter((question) => question.domain === 'numeric' && question.source === 'scored')
    expect(numeric).toHaveLength(expected.length)
    expect(numeric.map((question) => question.options[question.correctIndex])).toEqual(expected)
  })
  it('incluye cuatro familias numéricas avanzadas y comprueba sus claves', () => {
    const advanced = questions.filter((question) => question.domain === 'numeric' && question.source === 'generated' && question.difficulty === 'avanzado' && question.id >= 'numeric-gen-0201' && question.id <= 'numeric-gen-0240')
    expect(advanced).toHaveLength(40)
    expect(new Set(advanced.map((question) => question.subcategory))).toEqual(new Set([
      'Series intercaladas', 'Porcentajes encadenados', 'Ecuaciones de varios pasos', 'Problemas con varias operaciones'
    ]))
    for (const question of advanced) {
      const local = Number(question.id.slice(-4)) - 201
      let expected: number
      if (local < 10) expected = (2 + local) + 3 * (2 + local % 3)
      else if (local < 20) {
        const index = local - 10
        const price = 200 + index * 20
        const firstDiscount = 10 + (index % 4) * 5
        const secondDiscount = 5 + (index % 3) * 5
        const afterFirstCents = Math.round(price * 100 * (100 - firstDiscount) / 100)
        const finalCents = Math.round(afterFirstCents * (100 - secondDiscount) / 100)
        expect(question.options[question.correctIndex]).toBe(`€${(finalCents / 100).toFixed(2)}`)
        continue
      } else if (local < 30) {
        const index = local - 20
        expected = 6 + index
      }
      else {
        const index = local - 30
        const total = (4 + index) * (7 + (index % 5) * 4)
        expected = total + (4 + (index % 4) * 3) - (8 + (index % 3) * 5)
      }
      expect(question.options[question.correctIndex]).toBe(String(expected))
    }
  })
  it('compara precisión entre sesiones solo en dominios comunes', () => {
    const item = questions.find((question) => question.domain === 'numeric')!
    const previousSession = createSession([item], 'Anterior')
    previousSession.answers = [{ questionId: item.id, selectedIndex: (item.correctIndex + 1) % item.options.length, elapsedMs: 2000 }]
    const currentSession = createSession([item], 'Actual')
    currentSession.answers = [{ questionId: item.id, selectedIndex: item.correctIndex, elapsedMs: 3000 }]
    expect(compareResults(scoreSession(currentSession), scoreSession(previousSession))).toEqual([{ domain: 'numeric', previous: 0, current: 100, difference: 100 }])
  })
  it('aplica los límites de la regla adaptativa documentada', () => {
    const item = questions[0]
    expect(nextDifficulty(item, true, 0)).toBe(0)
    expect(nextDifficulty(item, true, 1)).toBe(1)
    expect(nextDifficulty(item, false, 1)).toBe(0)
  })
  it('calcula precisión sin penalizar el tiempo de respuesta', () => {
    const picked = selectQuestions('domain', 'numeric', 'score-test').slice(0, 2)
    const session = createSession(picked, 'Prueba')
    session.answers = [
      { questionId: picked[0].id, selectedIndex: picked[0].correctIndex, elapsedMs: 1800 },
      { questionId: picked[1].id, selectedIndex: (picked[1].correctIndex + 1) % picked[1].options.length, elapsedMs: 9000 }
    ]
    const result = scoreSession(session, picked)
    expect(result.domains[0].accuracy).toBe(50)
    expect(result.domains[0].medianMs).toBe(5400)
  })
  it('distribuye las diez preguntas numéricas entre diez subcategorías', () => {
    const selected = selectQuestions('domain', 'numeric', 'numeric-variety')
    expect(selected).toHaveLength(10)
    expect(new Set(selected.map((question) => question.subcategory)).size).toBe(10)
    expect(selected.filter((question) => question.difficulty === 'iniciación')).toHaveLength(3)
    expect(selected.filter((question) => question.difficulty === 'intermedio')).toHaveLength(3)
    expect(selected.filter((question) => question.difficulty === 'avanzado')).toHaveLength(4)
    expect(selected.filter((question) => question.difficulty === 'avanzado').every((question) => question.id >= 'numeric-gen-0201' && question.id <= 'numeric-gen-0240')).toBe(true)
  })
  it('ignora respuestas duplicadas al puntuar una pregunta', () => {
    const item = questions.find((question) => question.domain === 'numeric')!
    const session = createSession([item], 'Duplicado')
    session.answers = [
      { questionId: item.id, selectedIndex: item.correctIndex, elapsedMs: 2000 },
      { questionId: item.id, selectedIndex: (item.correctIndex + 1) % item.options.length, elapsedMs: 3000 }
    ]
    const result = scoreSession(session, [item])
    expect(result.domains[0]).toMatchObject({ correct: 1, total: 1, accuracy: 100 })
    expect(result.durationMs).toBe(2000)
  })
  it('evita que la clave de velocidad siga una alternancia de respuestas', () => {
    const speed = questions.filter((question) => question.domain === 'speed' && question.source === 'generated')
    const keys = speed.map((question) => question.options[question.correctIndex])
    expect(keys.filter((key) => key === 'Sí')).toHaveLength(100)
    expect(keys.filter((key) => key === 'No')).toHaveLength(100)
    expect(keys.every((key, index) => index === 0 || key !== keys[index - 1])).toBe(false)
  })
})

describe('ledger editorial de respuestas', () => {
  const expected: Partial<Record<import('./types').DomainId, string[]>> = {
    numeric: ['16','162','25','65','2','23','1','26','720','31','37','6,25','67','29','4','54','1440','0','38','8'],
    verbal: [
      'temperatura','duradero','edificio','hipótesis','ambos organizan información para consultarla','libro','introducir una distinción sutil','lluvia intensa — inundación','observar pequeño','Se pospuso la decisión a la espera de información.','temerario','el bronce es una aleación que contiene cobre','deducir algo a partir de indicios','flor','el editor revisa y prepara el manuscrito para su publicación','instrumento','La distancia no fue el único factor del tiempo de viaje.','colador — separar sólidos de líquidos','admite más de una interpretación','el borrador puede revisarse para producir la versión final'
    ],
    logical: [
      'N4 tiene ventanas.','La pieza A no es opaca.','El sensor no se activó.','No se sabe si algún libro de poesía es traducción.','El informe 12 tiene firma.','P no es urgente.','No se puede asegurar que algún roble pierda hojas en otoño.','El turno B no es nocturno.','No se puede saber si Ana reservó la sala.','X no es un metal.','La llave B lo abre.','El camino del lago no está señalizado.','No está cifrado.','Algunos asistentes no aparcaron en el patio.','No se puede determinar si M pertenece al lote C.','T no estaba bloqueada.','No se sabe si se superó el umbral.','K está actualizado.','Algunos vehículos eléctricos llevan etiqueta.','El servidor no está en mantenimiento.',
      'No','Sí','No garantiza que salga hoy.','No','No se activa por esa condición.','No se cumple la condición de ganar descrita.','C','La regla no exige envío especial por peso.','No se publica todavía.','La regla no permite asegurar que el pasillo esté oscuro.','Marta','No','No se puede determinar si está seco.','No','Puede congelarse.','el tranvía','Aún no se alcanza el umbral indicado.','No','Es resistente.','Z'
    ],
    memory: [
      '2 – 9 – 4','B – D – G','1, 3, 6, 8','7 – 3 – 9','2','cuadrado – triángulo – círculo','1 – 5','I – U – E','segunda','14','A – M – R','9 – 6 – 3','azul','4 – 12 – 6','B – P – L – T – Z','1 y 8','8 – 2 – 6','nube','12','H'
    ],
    attention: [
      '3','8','△','3','7','2','2','S','3','ef','5','3','correr','6–5','3','triángulo','40','3','K4N','casa'
    ],
    speed: ['Sí','No','Sí','No','Sí','No','Sí','No','Sí','No','Sí','No','Sí','No','Sí','No','Sí','No','Sí','Sí'],
    abstract: [
      '★◇','rellena','cuatro','cuadrado','←','hexágono','●○','3 rayas y 4 puntos','▲','mitad','4 puntos y 0 líneas','○','↖','grande','ocho marcos','○ lleno','vuelve arriba','9','////','arriba derecha'
    ],
    spatial: [
      'este','se invierte izquierda-derecha','esquina inferior derecha','borde superior derecho','A','noreste','izquierdo y derecho','abajo','noreste','arriba y abajo','al frente','una casilla al este','sur','forma y orientación','suroeste','4','noreste','permanece igual','ninguno','sur'
    ],
    flexibility: [
      'después de M','de qué material está hecho cada objeto','resta','martes y jueves','fabricada','12','longitud escrita','su función','4 y 6','el color','mapa','probar otra representación del problema','cantidad de lados','el material de cada objeto','la fecha','detenerse','un gato','invertir el orden','cómo se sienten al tacto','identificar cuál regla está activa antes de responder'
    ]
  }
  it('coincide en los 200 ítems con la clave editorial explícita', () => {
    for (const [domain, key] of Object.entries(expected)) {
      const authored = questions.filter((question) => question.domain === domain && question.source === 'scored')
      expect(authored.map((question) => question.options[question.correctIndex]), domain).toEqual(key)
    }
    expect(Object.values(expected).reduce((sum, items) => sum + (items?.length ?? 0), 0)).toBe(200)
  })
})
