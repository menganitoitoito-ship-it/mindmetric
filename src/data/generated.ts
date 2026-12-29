import type { Difficulty, DomainId, Question } from '../engine/types'

/**
 * Generated variants for the exploratory item bank. These use explicit rules
 * and parameter sets; equivalence, norms and clinical validity are unestablished.
 */
const generated: Question[] = []

function generatedDistractors(domain: DomainId, correct: string): string[] {
  if (domain === 'verbal') return ['animales', 'profesiones', 'alimentos', 'objetos']
  if (domain === 'abstract') {
    const arrows = ['↑','↗','→','↘','↓','↙','←','↖']
    if (arrows.includes(correct)) return arrows
    const sides = correct.match(/^(\d+) lados$/)
    if (sides) return [String(Number(sides[1]) + 2), String(Number(sides[1]) - 2), String(Number(sides[1]) + 3)].map((value) => `${value} lados`)
  }
  if ((domain === 'numeric' || domain === 'flexibility' || domain === 'memory') && /^-?\d+(?:[,.]\d+)?$/.test(correct)) {
    const value = Number(correct.replace(',', '.'))
    return [1, -1, 2, -2, 3, -3].map((offset) => String(value + offset).replace('.', ','))
  }
  if (domain === 'memory') {
    const sequence = correct.split(' – ')
    if (sequence.length > 1 && sequence.every((part) => /^\d+$/.test(part))) {
      return sequence.flatMap((_, index) => [1, -1, 2, -2].map((offset) => {
        const changed = [...sequence]
        changed[index] = String(Math.max(0, Number(changed[index]) + offset))
        return changed.join(' – ')
      }))
    }
  }
  return []
}

function item(domain: DomainId, index: number, subcategory: string, prompt: string, correct: string, wrong: string[], explanation: string, seconds = 35, assignedLevel?: Difficulty) {
  const choices = [...new Set([correct, ...wrong])]
  for (const candidate of generatedDistractors(domain, correct)) {
    if (choices.length === 4) break
    if (!choices.includes(candidate)) choices.push(candidate)
  }
  if (choices.length !== 4) throw new Error(`El ítem ${domain}-gen-${String(index + 1).padStart(4, '0')} tiene ${choices.length} opciones únicas: ${prompt}`)
  const shift = (index * 3 + domain.length) % 4
  const options = choices.slice(0, 4)
  const rotated = options.slice(shift).concat(options.slice(0, shift))
  const level: Difficulty = assignedLevel ?? (index % 10 < 3 ? 'iniciación' : index % 10 < 6 ? 'intermedio' : 'avanzado')
  generated.push({
    id: `${domain}-gen-${String(index + 1).padStart(4, '0')}`,
    domain,
    subcategory,
    difficulty: level,
    prompt,
    options: rotated,
    correctIndex: rotated.indexOf(correct),
    explanation,
    recommendedSeconds: seconds,
    capability: subcategory,
    scoring: '1 punto por respuesta correcta; 0 puntos por respuesta incorrecta o sin responder. El tiempo se registra aparte.',
    difficultyRationale: level === 'iniciación' ? 'Requiere aplicar una regla sencilla.' : level === 'intermedio' ? 'Requiere reconocer una relación y ejecutar varios pasos.' : 'Integra más de una relación o exige invertir una operación.',
    source: 'generated'
  })
}

function near(value: number, offsets = [-2, -1, 1]) { return offsets.map((offset) => String(value + offset)) }

function addNumeric() {
  for (let i = 0; i < 200; i++) {
    const kind = Math.floor(i / 40)
    const v = i % 40
    if (kind === 0) {
      const start = 2 + v
      const step = 2 + v % 11
      const seq = Array.from({ length: 5 }, (_, n) => start + n * step)
      const answer = start + 5 * step
      item('numeric', i, 'Series aritméticas', `Continúa la serie: ${seq.join(', ')}, …`, String(answer), near(answer, [1, -1, step]), `La serie suma ${step} en cada paso: ${seq[4]} + ${step} = ${answer}.`, 30, 'iniciación')
    } else if (kind === 1) {
      const start = 3 + v
      const firstGap = 1 + v % 5
      const seq = [start]
      let gap = firstGap
      while (seq.length < 5) { seq.push(seq.at(-1)! + gap); gap++ }
      const answer = seq[4] + gap
      item('numeric', i, 'Diferencias crecientes', `¿Qué número sigue? ${seq.join(', ')}, …`, String(answer), near(answer), `Las diferencias aumentan de una en una; la siguiente suma es ${gap}.`, 35, 'intermedio')
    } else if (kind === 2) {
      const start = 2 + Math.floor(v / 3)
      const factor = 2 + v % 3
      const seq = Array.from({ length: 5 }, (_, n) => start * factor ** n)
      const answer = seq[4] * factor
      item('numeric', i, 'Multiplicación', `Completa la serie: ${seq.join(', ')}, …`, String(answer), [String(answer + factor), String(answer - start), String(answer + 1)], `Cada término se multiplica por ${factor}; ${seq[4]} × ${factor} = ${answer}.`, 30, 'iniciación')
    } else if (kind === 3) {
      const start = 30 + v
      const plus = 2 + v % 8
      const minus = 1 + v % 5
      const seq = [start, start + plus, start + plus - minus, start + 2 * plus - minus, start + 2 * plus - 2 * minus]
      const answer = seq[4] + plus
      item('numeric', i, 'Reglas alternas', `¿Qué número completa la serie? ${seq.join(', ')}, …`, String(answer), [String(answer - 1), String(answer + minus), String(answer - plus)], `Se alterna sumar ${plus} y restar ${minus}; ahora corresponde sumar ${plus}.`, 35, 'intermedio')
    } else {
      const n = 2 + v
      const seq = Array.from({ length: 5 }, (_, offset) => (n + offset) ** 2)
      const answer = (n + 5) ** 2
      item('numeric', i, 'Cuadrados consecutivos', `Continúa: ${seq.join(', ')}, …`, String(answer), [String(answer - 1), String(answer + 1), String((n + 4) ** 2 + 2)], `Son cuadrados consecutivos; el siguiente es ${n + 5}² = ${answer}.`, 35, 'intermedio')
    }
  }

  for (let local = 0; local < 10; local++) {
    const a = 2 + local
    const b = a + 25 + local
    const oddStep = 2 + local % 3
    const evenStep = 3 + local % 4
    const interleaved = [a, b, a + oddStep, b + evenStep, a + 2 * oddStep, b + 2 * evenStep]
    const nextOdd = a + 3 * oddStep
    item('numeric', 200 + local, 'Series intercaladas', `¿Qué número sigue? ${interleaved.join(', ')}, …`, String(nextOdd), [String(b + 3 * evenStep), String(nextOdd - 1), String(nextOdd + 1)], `Hay dos series intercaladas: las posiciones impares suman ${oddStep} (${a}, ${a + oddStep}, ${a + 2 * oddStep}, ${nextOdd}); las pares suman ${evenStep}.`, 50, 'avanzado')
  }

  for (let local = 0; local < 10; local++) {
    const price = 200 + local * 20
    const firstDiscount = 10 + (local % 4) * 5
    const secondDiscount = 5 + (local % 3) * 5
    const afterFirstCents = Math.round(price * 100 * (100 - firstDiscount) / 100)
    const finalCents = Math.round(afterFirstCents * (100 - secondDiscount) / 100)
    const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`
    item('numeric', 210 + local, 'Porcentajes encadenados', `Un artículo cuesta ${euros(price * 100)}. Primero recibe un descuento del ${firstDiscount} % y después otro del ${secondDiscount} % sobre el precio rebajado. ¿Cuál es el precio final?`, euros(finalCents), [euros(price * 100), euros(finalCents + 500), euros(finalCents - 500)], `Primero: ${euros(price * 100)} × ${100 - firstDiscount} / 100 = ${euros(afterFirstCents)}. Después se aplica el segundo descuento sobre ese precio: ${euros(afterFirstCents)} × ${100 - secondDiscount} / 100 = ${euros(finalCents)}.`, 55, 'avanzado')
  }

  for (let local = 0; local < 10; local++) {
    const quantity = 6 + local
    const multiplier = 2 + local % 4
    const addition = 3 + local % 7
    const subtraction = 4 + (local % 5) * 3
    const result = multiplier * (quantity + addition) - subtraction
    item('numeric', 220 + local, 'Ecuaciones de varios pasos', `A una cantidad se le suman ${addition}, el resultado se multiplica por ${multiplier} y después se restan ${subtraction}. Se obtiene ${result}. ¿Cuál era la cantidad inicial?`, String(quantity), [String(quantity - 1), String(quantity + 1), String(quantity + 2)], `Se invierten las operaciones: (${result} + ${subtraction}) ÷ ${multiplier} = ${quantity + addition}; luego ${quantity + addition} − ${addition} = ${quantity}.`, 55, 'avanzado')
  }

  for (let local = 0; local < 10; local++) {
    const boxes = 4 + local
    const perBox = 7 + (local % 5) * 4
    const extra = 4 + (local % 4) * 3
    const used = 8 + (local % 3) * 5
    const boxedTotal = boxes * perBox
    const remaining = boxedTotal + extra - used
    item('numeric', 230 + local, 'Problemas con varias operaciones', `Un almacén tiene ${boxes} cajas con ${perBox} piezas cada una. Recibe ${extra} piezas sueltas y luego utiliza ${used}. ¿Cuántas piezas quedan?`, String(remaining), [String(boxedTotal), String(remaining + used), String(remaining - 1)], `Se combinan las tres cantidades: ${boxes} × ${perBox} = ${boxedTotal}; ${boxedTotal} + ${extra} − ${used} = ${remaining}.`, 55, 'avanzado')
  }
}

const analogies: [string, string, string, string][] = [
  ['semilla', 'árbol', 'plano', 'edificio'], ['capítulo', 'libro', 'escena', 'obra teatral'], ['termómetro', 'temperatura', 'balanza', 'peso'], ['brújula', 'orientación', 'reloj', 'hora'],
  ['pincel', 'pintura', 'teclado', 'escritura'], ['raíz', 'planta', 'esqueleto', 'cuerpo'], ['rueda', 'automóvil', 'ala', 'avión'], ['abeja', 'colmena', 'hormiga', 'hormiguero'],
  ['panadero', 'pan', 'alfarero', 'vasija'], ['día', 'semana', 'mes', 'año'], ['invierno', 'frío', 'verano', 'calor'], ['llave', 'cerradura', 'contraseña', 'cuenta'],
  ['prólogo', 'novela', 'introducción', 'ensayo'], ['actor', 'personaje', 'pianista', 'melodía'], ['aroma', 'olfato', 'sonido', 'oído'], ['editor', 'manuscrito', 'jardinero', 'planta'],
  ['pétalo', 'flor', 'tecla', 'teclado'], ['mapa', 'territorio', 'receta', 'plato'], ['microscopio', 'detalle', 'telescopio', 'distancia'], ['bronce', 'cobre', 'acero', 'hierro']
]
const wordPairs: [string, string, string][] = [
  ['cauto','prudente','temerario'], ['breve','conciso','extenso'], ['sereno','tranquilo','agitado'], ['exacto','preciso','erróneo'], ['flexible','adaptable','rígido'],
  ['evidente','claro','oculto'], ['escaso','limitado','abundante'], ['frecuente','habitual','insólito'], ['complejo','complicado','sencillo'], ['fugaz','pasajero','permanente'],
  ['generoso','altruista','egoísta'], ['humilde','modesto','arrogante'], ['lúcido','claro','confuso'], ['meticuloso','minucioso','descuidado'], ['novedoso','innovador','tradicional'],
  ['plausible','verosímil','absurdo'], ['tenaz','persistente','inconstante'], ['nítido','definido','borroso'], ['cordial','amable','hostil'], ['sobrio','mesurado','excesivo']
]
const groups: [string, string, string, string, string][] = [
  ['frutas','manzana','pera','uva','zanahoria'], ['herramientas','martillo','alicate','llave inglesa','almohada'], ['instrumentos musicales','violín','flauta','tambor','brújula'], ['planetas','Marte','Venus','Júpiter','Sahara'],
  ['aves','gaviota','búho','canario','trucha'], ['muebles','mesa','silla','armario','naranja'], ['unidades de tiempo','minuto','hora','segundo','kilogramo'], ['medios de transporte','bicicleta','tren','barco','cuchara'],
  ['colores','azul','verde','ámbar','martes'], ['figuras geométricas','círculo','triángulo','rombo','melodía'], ['mamíferos','delfín','zorro','murciélago','salmón'], ['materiales','madera','vidrio','acero','martes'],
  ['prendas de vestir','camisa','abrigo','falda','tornillo'], ['continentes','África','Europa','Asia','Saturno'], ['bebidas','café','té','zumo','lápiz'], ['profesiones','carpintero','médica','agricultor','granito'],
  ['instrumentos de medición','regla','termómetro','cronómetro','batería'], ['vegetales','brócoli','zanahoria','espinaca','guitarra'], ['idiomas','español','árabe','japonés','kilómetro'], ['cuerpos de agua','lago','río','océano','ventana']
]
const definitions: [string, string, string, string][] = [
  ['inferir','deducir algo a partir de indicios','copiar una frase literalmente','cambiar el tema'], ['ambiguo','admitir más de una interpretación','carecer de significado','ser necesariamente falso'], ['matizar','introducir una distinción sutil','repetir exactamente','eliminar por completo'],
  ['efímero','durar poco tiempo','ocurrir con frecuencia','ser muy pesado'], ['verosímil','parecer creíble','ser imposible','estar escrito en verso'], ['resumir','exponer las ideas principales con brevedad','añadir todos los detalles','cambiar la conclusión'],
  ['contrastar','comparar para observar diferencias','ocultar una información','memorizar sin comprender'], ['precario','inestable o insuficiente','muy abundante','completamente seguro'], ['explícito','expresado de manera clara','oculto entre líneas','contrario a lo escrito'],
  ['sintetizar','reunir ideas en una formulación breve','separar cada palabra','alargar una explicación'], ['escéptico','que duda y pide razones','que acepta todo sin revisar','que habla en voz baja'], ['pertinente','adecuado al asunto','ajeno al tema','imposible de medir'],
  ['parcial','que considera solo una parte','que incluye todos los casos','que ocurre al final'], ['coherente','que mantiene una relación lógica','que cambia sin motivo','que no contiene palabras'], ['subyacente','que está presente de forma no evidente','que aparece en la portada','que sucede después'],
  ['relevante','importante para el asunto','demasiado antiguo','incompatible con todo'], ['delimitar','establecer los límites','borrar cualquier diferencia','repetir el inicio'], ['conjetura','idea provisional basada en indicios','medición exacta','respuesta comprobada siempre'],
  ['literal','que sigue el sentido directo de las palabras','que usa una metáfora','que omite el texto'], ['gradual','que avanza por etapas','que sucede de golpe','que no cambia nunca']
]
const situations: [string, string, string, string][] = [
  ['La biblioteca cerró una hora antes para revisar la instalación eléctrica.','El cierre se relaciona con una revisión técnica.','Se cancelaron todos los servicios para siempre.','La instalación ya fue declarada irreparable.'],
  ['El equipo aplazó la decisión porque faltaban dos informes.','La decisión espera información pendiente.','Los informes confirmaron que la propuesta era falsa.','El equipo ya tomó una decisión definitiva.'],
  ['La ruta se desvió por obras en el puente principal.','El recorrido cambió por una condición del camino.','El puente fue retirado del mapa.','La distancia entre destinos aumentó permanentemente.'],
  ['El taller abrió un segundo horario tras recibir más inscripciones.','Se añadió una sesión por la demanda recibida.','Todas las inscripciones fueron rechazadas.','El primer horario dejó de existir necesariamente.'],
  ['El museo limitó el aforo durante la restauración de una sala.','La restricción acompaña un trabajo de restauración.','El museo dejó de tener visitantes.','La sala restaurada ya abrió al público.'],
  ['El tren salió tarde mientras se comprobaba una señal.','La demora ocurrió durante una comprobación.','La señal quedó destruida.','El tren llegó antes de salir.'],
  ['La tienda trasladó la entrega al viernes por una incidencia logística.','La fecha cambió debido a un problema de reparto.','El pedido se perdió con certeza.','La tienda dejó de aceptar pedidos.'],
  ['El laboratorio repitió la medición porque el primer registro era incompleto.','La primera medición no aportó todos los datos.','La segunda medición confirmó un resultado concreto.','El aparato no puede medir nada.'],
  ['La reunión pasó a formato remoto por una alerta meteorológica.','El formato cambió debido al aviso del tiempo.','La reunión fue cancelada definitivamente.','La alerta demostró que lloverá todo el mes.'],
  ['El parque cerró el acceso norte para reparar una pasarela.','Una reparación motivó el cierre de ese acceso.','El parque completo quedó clausurado.','La pasarela ya está reparada.'],
  ['El curso añadió subtítulos después de recibir comentarios del grupo.','Se incorporó una mejora a partir de comentarios.','El grupo pidió eliminar el curso.','Los subtítulos estaban disponibles desde el inicio.'],
  ['El envío se dividió en dos cajas porque el objeto era frágil.','El embalaje se adaptó a la fragilidad del objeto.','El objeto llegó roto.','La segunda caja contiene otro pedido con certeza.'],
  ['El informe distingue los datos observados de las hipótesis.','El texto separa evidencia de interpretación.','Las hipótesis fueron demostradas todas.','Los datos se omitieron por completo.'],
  ['La obra empezó más tarde para permitir una revisión de seguridad.','El inicio se retrasó para hacer una comprobación.','La obra se suspendió para siempre.','La revisión encontró un peligro concreto.'],
  ['El club cambió la sala porque la anterior no tenía espacio suficiente.','La nueva sala responde a una limitación de capacidad.','El club aumentó el número de miembros.','La sala anterior fue demolida.'],
  ['La publicación se corrigió al detectar una fecha equivocada.','Se modificó el texto para corregir un dato.','El contenido completo era falso.','La fecha corregida es necesariamente la actual.'],
  ['La salida se pospuso hasta que mejorara la visibilidad.','La visibilidad influyó en el horario.','El tiempo mejoró de inmediato.','La salida se canceló para siempre.'],
  ['El centro amplió el préstamo de libros durante las vacaciones.','El plazo de préstamo se hizo más largo en ese periodo.','Todos los libros fueron regalados.','El centro cerró durante las vacaciones.'],
  ['El equipo usó una segunda ruta al encontrar un camino bloqueado.','El recorrido se adaptó al obstáculo.','La segunda ruta también estaba bloqueada.','El equipo abandonó el destino.'],
  ['El aviso se actualizó después de confirmar el nuevo horario.','La información se cambió una vez confirmado el horario.','El horario se canceló.','El aviso anterior nunca existió.']
]

function addVerbal() {
  for (let i = 0; i < 200; i++) {
    const kind = Math.floor(i / 40), v = i % 40, row = v % 20
    if (kind === 0) {
      const [a,b,c,d] = analogies[row]
      const reverse = v >= 20
      item('verbal', i, 'Analogías', reverse ? `Completa la analogía: «${c}» es a «${d}» como «${a}» es a…` : `Completa la analogía: «${a}» es a «${b}» como «${c}» es a…`, reverse ? b : d, reverse ? [a,c,d] : [a,b,c], `Las dos parejas mantienen la misma relación; la respuesta es «${reverse ? b : d}».`)
    } else if (kind === 1) {
      const [word,synonym,antonym] = wordPairs[row]
      const askSynonym = v < 20
      const correct = askSynonym ? synonym : antonym
      item('verbal', i, askSynonym ? 'Sinónimos' : 'Antónimos', askSynonym ? `¿Qué palabra se aproxima más a «${word}»?` : `¿Qué palabra expresa mejor lo contrario de «${word}»?`, correct, [askSynonym ? antonym : synonym, 'repetir exactamente', 'una palabra sin relación'], askSynonym ? `«${synonym}» comparte el sentido principal de «${word}».` : `«${antonym}» expresa una idea opuesta a «${word}».`)
    } else if (kind === 2) {
      const [category,a,b,c,outlier] = groups[row]
      const oddOut = v >= 20
      item('verbal', i, 'Categorías semánticas', oddOut ? `Tres elementos pertenecen a la misma categoría. ¿Cuál no encaja: ${a}, ${b}, ${c} y ${outlier}?` : `¿A qué categoría pertenecen ${a}, ${b} y ${c}?`, oddOut ? outlier : category, oddOut ? [a,b,c] : ['herramientas','lugares','acciones'], oddOut ? `«${a}», «${b}» y «${c}» son ${category}; «${outlier}» pertenece a otra categoría.` : `Los tres ejemplos son ${category}.`)
    } else if (kind === 3) {
      const [word,meaning,wrong1,wrong2] = definitions[row]
      if (v < 20) item('verbal', i, 'Definiciones', `En este contexto, ¿qué significa «${word}»?`, meaning, [wrong1,wrong2,'una palabra con sentido opuesto'], `La definición que mejor corresponde a «${word}» es: ${meaning}.`)
      else item('verbal', i, 'Definiciones', `¿Qué palabra corresponde a esta definición: «${meaning}»?`, word, [definitions[(row + 1) % 20][0],definitions[(row + 2) % 20][0],'ninguna palabra'], `La palabra definida como «${meaning}» es «${word}».`)
    } else {
      const [statement,correct,wrong1,wrong2] = situations[row]
      item('verbal', i, 'Comprensión de textos', v < 20 ? `${statement} ¿Qué conclusión está respaldada?` : `Lee: «${statement}» ¿Qué se puede inferir sin añadir información?`, correct, [wrong1,wrong2,'No hay información para extraer ninguna conclusión'], `El enunciado respalda esta conclusión: ${correct}`)
    }
  }
}

const arrows = ['↑','↗','→','↘','↓','↙','←','↖']
const shapes = ['○','△','□','◇','⬡','✦','☾','✚']
const polygon = (sides: number) => `${sides} lados`
function addAbstract() {
  for (let i = 0; i < 200; i++) {
    const kind = Math.floor(i / 40), v = i % 40
    if (kind === 0) {
      const start = v % 8, step = 1 + Math.floor(v / 8)
      const seq = Array.from({length:3}, (_,n) => arrows[(start + n * step) % 8])
      const answer = arrows[(start + 3 * step) % 8]
      item('abstract', i, 'Rotación de símbolos', `Una flecha gira ${step} ${step === 1 ? 'posición' : 'posiciones'} en sentido horario cada vez: ${seq.join('  →  ')}  →  ¿?`, answer, [arrows[(start + 3 * step + 1) % 8], arrows[(start + 3 * step + 7) % 8], arrows[(start + 3 * step + 2) % 8]], `La orientación avanza ${step} ${step === 1 ? 'posición' : 'posiciones'} por paso; la siguiente es ${answer}.`, 30)
    } else if (kind === 1) {
      const start = v % shapes.length, step = 1 + Math.floor(v / shapes.length)
      const seq = [`${shapes[start]} vacío`, `${shapes[(start + step) % 8]} lleno`, `${shapes[(start + 2 * step) % 8]} vacío`, `${shapes[(start + 3 * step) % 8]} lleno`]
      const answer = `${shapes[(start + 4 * step) % 8]} vacío`
      item('abstract', i, 'Alternancia de atributos', `El ciclo es ${shapes.join(' → ')}. La figura avanza ${step} posiciones y el relleno alterna. Observa: ${seq.join(' · ')}. ¿Qué elemento sigue?`, answer, [`${shapes[(start + 4 * step) % 8]} lleno`,`${shapes[(start + 3 * step) % 8]} vacío`,`${shapes[(start + 4 * step + 1) % 8]} vacío`], `La figura avanza ${step} posiciones dentro del ciclo y el relleno alterna; corresponde ${answer}.`)
    } else if (kind === 2) {
      const start = 3 + v % 10, step = 1 + Math.floor(v / 10)
      const seq = Array.from({length:4}, (_,n) => polygon(start + n * step))
      const answer = polygon(start + 4 * step)
      item('abstract', i, 'Relaciones entre formas', `Una serie aumenta el número de lados en ${step}: ${seq.join(', ')}. ¿Qué forma seguiría?`, answer, [polygon(start + 4 * step - 1), polygon(start + 4 * step + 1), polygon(start + 4 * step - 2)], `Cada figura añade ${step} lados; la siguiente tiene ${start + 4 * step} lados.`, 35)
    } else if (kind === 3) {
      const start = 1 + v % 8, step = 1 + Math.floor(v / 8)
      const seq = Array.from({length:4}, (_,n) => '●'.repeat(start + n * step))
      const answer = '●'.repeat(start + 4 * step)
      item('abstract', i, 'Cantidad de elementos', `¿Qué grupo completa el patrón? ${seq.map((x) => `[${x}]`).join('  →  ')}  →  ¿?`, answer, ['●'.repeat(start + 4 * step - 1),'●'.repeat(start + 4 * step + 1),seq[0]], `En cada paso aparecen ${step} puntos más; el próximo grupo tiene ${start + 4 * step}.`, 30)
    } else {
      const shape = shapes[v % shapes.length], dots = 1 + Math.floor(v / 8)
      const seq = Array.from({length:4}, (_,n) => `${shapes[(v + n) % shapes.length]} con ${dots + n} punto${dots + n === 1 ? '' : 's'}`)
      const answer = `${shapes[(v + 4) % shapes.length]} con ${dots + 4} puntos`
      item('abstract', i, 'Dos atributos', `Cada figura cambia de forma y añade un punto: ${seq.join(' · ')}. ¿Cuál sigue?`, answer, [`${shapes[(v + 4) % shapes.length]} con ${dots + 3} puntos`,`${shapes[(v + 3) % shapes.length]} con ${dots + 4} puntos`,`${shape} con ${dots + 4} puntos`], `La figura avanza una posición y la cantidad pasa de ${dots + 3} a ${dots + 4}.`)
    }
  }
}

const categories = ['carpetas','paquetes','tarjetas','muestras','informes','objetos','registros','documentos','turnos','archivos','envíos','mapas','pedidos','piezas','formularios','equipos','mensajes','recipientes','lotes','cuadernos']
const properties = ['etiqueta verde','código de tres cifras','firma de revisión','sello circular','fecha vigente','cubierta azul','registro digital','marca de control','acceso autorizado','número par','borde doble','clave alfanumérica','ficha completa','precinto intacto','símbolo triangular','versión actual','folio consecutivo','respaldo local','marca visible','cinta amarilla']
const conditionPairs: [string,string][] = [
  ['el sensor se activa','se enciende la luz'],['una tarjeta está sellada','queda registrada'],['un paquete es urgente','lleva una etiqueta roja'],['una sala está reservada','aparece en el calendario'],['un archivo está cifrado','requiere una clave'],
  ['una muestra supera el límite','se genera un aviso'],['un informe está aprobado','incluye una firma'],['una ruta está cerrada','se instala una barrera'],['una cuenta llega al umbral','se pausa el acceso'],['un pedido es frágil','lleva protección extra'],
  ['un turno es nocturno','empieza después de las ocho'],['una pieza es de metal','responde al imán'],['un envío es internacional','incluye un formulario'],['un equipo está activo','muestra una luz verde'],['un libro está prestado','figura en el registro'],
  ['una reserva se confirma','se envía un código'],['una puerta está bloqueada','queda cerrada'],['una cifra es múltiplo de cinco','termina en cero o cinco'],['un documento está firmado','tiene una fecha'],['un camino está señalizado','aparece en el plano']
]
const people = ['Alba','Bruno','Celia','Dario','Elena','Fabio','Gala','Hugo','Inés','Jaime','Karla','Leo','Mara','Nico','Olga','Pablo','Rita','Saúl','Teo','Uma','Vera','Waldo','Ximena','Yago','Zoe','Aitor','Berta','Ciro','Duna','Eric','Fina','Gael','Helena','Ivo','Julia','Kike','Luz','Mateo','Nora','Omar']
function addLogical() {
  for (let i = 0; i < 200; i++) {
    const kind = Math.floor(i / 40), v = i % 40, row = v % 20
    if (kind === 0) {
      const category = categories[row], property = properties[row], person = people[v]
      item('logical', i, 'Reglas universales', `Todo elemento de la categoría «${category}» en esta sala tiene ${property}. ${person} revisa un elemento de esa categoría. ¿Qué se deduce?`, `${person} revisa algo que tiene ${property}.`, [`${person} creó todos los elementos de esa categoría.`,`Solo esa categoría tiene ${property}.`,'No se puede aplicar la regla a un caso concreto.'], `La regla se aplica a cada elemento de la categoría, incluido el que revisa ${person}.`)
    } else if (kind === 1) {
      const [condition,effect] = conditionPairs[row]
      item('logical', i, 'Contraposición', `Si ${condition}, entonces ${effect}. En el caso ${v + 1} no ${effect}. ¿Qué conclusión permite la regla?`, `No se cumple que ${condition}.`, [`Se cumple que ${condition}.`,`La regla es falsa en todos los casos.`,'No se puede usar la regla en sentido inverso.'], `Si la condición siempre produce el efecto, la ausencia del efecto descarta esa condición en este caso.`)
    } else if (kind === 2) {
      const [condition,effect] = conditionPairs[row]
      item('logical', i, 'Límites de la inferencia', `Si ${condition}, entonces ${effect}. En el caso ${v + 1} se observa que ${effect}. ¿Qué se puede concluir sobre la condición?`, 'No se puede determinar si se cumple la condición.', [`La condición se cumple necesariamente.`,`La condición es imposible.`,'La observación demuestra que la regla se aplica a todo caso.'], `La regla dice que la condición conduce al efecto, pero el efecto podría aparecer por otra causa.`)
    } else if (kind === 3) {
      const a = people[v], b = people[(v + 9) % people.length], c = people[(v + 18) % people.length]
      item('logical', i, 'Orden y relaciones', `${a} llegó antes que ${b}, y ${b} llegó antes que ${c}. ¿Quién llegó primero?`, a, [b,c,'No se puede establecer ningún orden'], `Las dos relaciones ordenan a las personas así: ${a}, ${b}, ${c}.`)
    } else {
      const category = categories[row], property = properties[row]
      item('logical', i, 'Inclusión de conjuntos', `Todo elemento de la categoría «${category}» tiene ${property}. Ningún elemento con ${property} está archivado. El ejemplar ${v + 1} pertenece a esa categoría. ¿Qué se sigue?`, `El ejemplar ${v + 1} no está archivado.`, [`El ejemplar ${v + 1} archivó todos los elementos de esa categoría.`,`Todo elemento no archivado tiene ${property}.`,'No se puede enlazar la pertenencia con el archivo.'], `La pertenencia a la categoría implica ${property}; ningún elemento con esa propiedad está archivado.`)
    }
  }
}

function sequenceFor(index: number) {
  const first = Math.floor(index / 20) + 1, second = index % 20 + 1
  return [String(first),String(second),String((index * 7 + 3) % 31 + 1),String((index * 11 + 5) % 37 + 1),String((index * 13 + 9) % 41 + 1)]
}
function addMemory() {
  for (let i = 0; i < 200; i++) {
    const kind = Math.floor(i / 40), seq = sequenceFor(i), shown = seq.join(' – ')
    let prompt = '', correct = '', wrong: string[] = [], explanation = ''
    if (kind === 0) {
      correct = [...seq].reverse().join(' – '); prompt = `Invierte mentalmente el orden del código ${shown}. ¿Qué secuencia resulta?`; wrong = [seq.join(' – '),[...seq.slice(1),seq[0]].join(' – '),[seq[0],...seq.slice(1).reverse()].join(' – ')]; explanation = 'Al invertir el orden, el último elemento pasa a ser el primero y así sucesivamente.'
    } else if (kind === 1) {
      correct = seq[3]; prompt = `En el código ${shown}, ¿qué elemento está justo antes del último?`; wrong = [seq[4],seq[2],seq[0]]; explanation = `El elemento inmediatamente anterior al último es ${seq[3]}.`
    } else if (kind === 2) {
      correct = [seq[1],seq[2],seq[3],seq[4],seq[0]].join(' – '); prompt = `Desplaza el primer elemento del código ${shown} hasta el final. ¿Qué queda?`; wrong = [seq.join(' – '),[seq[4],...seq.slice(0,4)].join(' – '),[seq[1],seq[0],...seq.slice(2)].join(' – ')]; explanation = 'El primer elemento se conserva y se coloca después del que era el último.'
    } else if (kind === 3) {
      correct = [seq[4],seq[2],seq[0]].join(' – '); prompt = `Conserva las posiciones impares del código ${shown} y léelas de derecha a izquierda. ¿Qué resulta?`; wrong = [seq.filter((_,n)=>n%2===0).join(' – '),[seq[0],seq[2],seq[4]].join(' – '),[seq[4],seq[1],seq[0]].join(' – ')]; explanation = `Las posiciones impares contienen ${seq[0]}, ${seq[2]} y ${seq[4]}; al invertirlas queda ${correct}.`
    } else {
      correct = [seq[4],seq[1],seq[2],seq[3],seq[0]].join(' – '); prompt = `Intercambia solo el primero y el último del código ${shown}. ¿Qué secuencia obtienes?`; wrong = [seq.join(' – '),[seq[0],seq[4],...seq.slice(2)].join(' – '),[seq[4],seq[3],seq[2],seq[1],seq[0]].join(' – ')]; explanation = `Solo cambian de lugar ${seq[0]} y ${seq[4]}; los tres elementos centrales permanecen.`
    }
    item('memory', i, 'Secuencias y actualización', prompt, correct, wrong, explanation, 35)
  }
}

function pseudoString(seed: number, alphabet: string, length: number) {
  let state = (seed + 1) * 2654435761 >>> 0
  let result = ''
  for (let i = 0; i < length; i++) { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; result += alphabet[state % alphabet.length] }
  return result
}
function addAttention() {
  const alphabets = ['ABCD','123789','○●△□','+-×÷','AB12CD34']
  const targets = [['A','B','C','D'],['1','2','3','7','8','9'],['○','●','△','□'],['+','-','×','÷'],['A','B','1','2','C','D','3','4']]
  for (let i = 0; i < 200; i++) {
    const kind = Math.floor(i / 40), alphabet = alphabets[kind], target = targets[kind][i % targets[kind].length]
    const body = pseudoString(i, alphabet, 32)
    const stream = `${body}${i.toString(36).toUpperCase().padStart(2, '0')}`
    const count = [...stream].filter((char) => char === target).length
    item('attention', i, ['Búsqueda visual','Discriminación de símbolos','Conteo selectivo','Exploración de códigos','Atención sostenida'][kind], `En el código ${stream}, ¿cuántas veces aparece «${target}»?`, String(count), [String(count + 1),String(Math.max(0,count - 1)),String(count + 2)], `Al recorrer el código de izquierda a derecha, «${target}» aparece ${count} veces.`, 25)
  }
}

function addSpeed() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (let i = 0; i < 200; i++) {
    const first = `${pseudoString(i, alphabet, 7)}${i.toString(36).toUpperCase().padStart(2, '0')}`
    const same = (i * 73 + 19) % 200 < 100
    const chars = [...first]
    if (!same) { const at = i % 7; chars[at] = alphabet[(alphabet.indexOf(chars[at]) + 1) % alphabet.length] }
    const second = same ? first : chars.join('')
    item('speed', i, 'Comparación de símbolos', `Compara los códigos: «${first}» y «${second}». ¿Son exactamente iguales?`, same ? 'Sí' : 'No', [same ? 'No' : 'Sí','No se puede determinar','Solo coinciden al final'], same ? 'Los dos códigos coinciden carácter por carácter.' : `Hay una diferencia en la posición ${(i % 7) + 1}; por eso no son idénticos.`, 15)
  }
}

function addSpatial() {
  const directions = ['norte','este','sur','oeste']
  const delta: Record<string,[number,number]> = { norte:[0,1], este:[1,0], sur:[0,-1], oeste:[-1,0] }
  for (let i = 0; i < 200; i++) {
    const x0 = (i % 20) - 10, y0 = Math.floor(i / 20) - 5
    const path = Array.from({length:4}, (_,n) => directions[(i * 3 + n * (1 + i % 3) + Math.floor(i / 8)) % 4])
    let x = x0, y = y0
    path.forEach((dir) => { x += delta[dir][0]; y += delta[dir][1] })
    const answer = `(${x}, ${y})`
    item('spatial', i, 'Trayectorias y orientación', `Un punto comienza en (${x0}, ${y0}). Se mueve, en orden, al ${path.join(', al ')}. ¿En qué coordenada termina?`, answer, [`(${x + 1}, ${y})`,`(${x - 1}, ${y})`,`(${x}, ${y + 1})`], `Los desplazamientos horizontales y verticales se suman por separado; la posición final es ${answer}.`)
  }
}

const objects = ['taza','caja','libro','bandeja','lámpara','carpeta','botella','reloj','silla','mochila','vaso','sobre','cajón','plato','lienzo','bolso','bandeja pequeña','estuche','cuaderno','cesta']
function addFlexibility() {
  for (let i = 0; i < 200; i++) {
    const kind = Math.floor(i / 40), v = i % 40
    if (kind === 0) {
      const n = 12 + v, old = 2 + v % 5, factor = 2 + v % 4, answer = n * factor
      item('flexibility', i, 'Cambio de regla', `La regla anterior era sumar ${old}. La instrucción cambia: ahora multiplica por ${factor}. Aplica la regla nueva al número ${n}.`, String(answer), [String(n + old),String(answer + factor),String(answer - factor)], `La instrucción nueva reemplaza la anterior; ${n} × ${factor} = ${answer}.`)
    } else if (kind === 1) {
      const limit = 30 + v % 8, n = limit + v % 7 - 3, answer = n >= limit ? 'grupo grande' : 'grupo pequeño'
      item('flexibility', i, 'Cambio de criterio', `Antes se clasificaban objetos por color. Ahora la regla es por tamaño: ${limit} cm o más es «grupo grande»; menos es «grupo pequeño». Un objeto mide ${n} cm. ¿Dónde va?`, answer, [answer === 'grupo grande' ? 'grupo pequeño' : 'grupo grande','no se puede clasificar','en ambos grupos'], `Se usa el criterio nuevo, el tamaño: ${n} ${n >= limit ? 'es igual o supera' : 'es menor que'} ${limit}.`)
    } else if (kind === 2) {
      const a = 1 + v % 8, b = 1 + (v * 3) % 7, start = 18 + v
      const sequence = [start,start + a,start + a - b,start + 2*a - b]
      const answer = sequence[3] - b
      item('flexibility', i, 'Alternancia de reglas', `En esta serie las instrucciones alternan: sumar ${a}, luego restar ${b}. ¿Qué número sigue a ${sequence.join(', ')}?`, String(answer), [String(answer + a),String(answer - 1),String(answer + b)], `Los pasos fueron +${a}, −${b}, +${a}; ahora corresponde −${b}.`)
    } else if (kind === 3) {
      const n = 10 + v, divisor = 2 + v % 5, answer = n % divisor === 0 ? 'aplicar la regla A' : 'aplicar la regla B'
      item('flexibility', i, 'Selección de regla', `La instrucción cambió: si ${n} es divisible por ${divisor}, usa la regla A; si no, usa la regla B. ¿Qué regla corresponde?`, answer, [answer === 'aplicar la regla A' ? 'aplicar la regla B' : 'aplicar la regla A','aplicar ambas reglas','mantener la regla anterior'], `Al dividir ${n} entre ${divisor}, ${n % divisor === 0 ? 'no queda resto' : `queda resto ${n % divisor}`}; corresponde ${answer}.`)
    } else {
      const object = objects[v % objects.length], threshold = 10 + v % 9, size = threshold + (v % 3) - 1
      const answer = size >= threshold ? 'seleccionar' : 'dejar fuera'
      item('flexibility', i, 'Actualización de criterio', `Se cambia de clasificar por material a clasificar por tamaño. La regla nueva selecciona objetos de ${threshold} cm o más. El ${object} mide ${size} cm. ¿Qué haces?`, answer, [answer === 'seleccionar' ? 'dejar fuera' : 'seleccionar','usar el criterio de material','no cambiar la clasificación'], `Se aplica el criterio vigente de tamaño: ${size} ${size >= threshold ? 'alcanza' : 'no alcanza'} el umbral de ${threshold} cm.`)
    }
  }
}

addNumeric()
addVerbal()
addAbstract()
addLogical()
addMemory()
addAttention()
addSpeed()
addSpatial()
addFlexibility()

export const generatedQuestions = generated
