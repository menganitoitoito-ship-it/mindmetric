import type { Difficulty, DomainId, Question } from '../engine/types'
import { generatedQuestions } from './generated'

// Items authored for Mindmetric. The bank is local, versioned data; it is not derived from commercial tests.
type Seed = [string, string, string, string, string]
const bank: Question[] = []
function add(domain: DomainId, subcategory: string | ((index: number) => string), rows: Seed[], seconds = 35, type: 'scored' | 'practice' = 'scored') {
  rows.forEach(([prompt, correct, wrong1, wrong2, why], i) => {
    const topic = typeof subcategory === 'function' ? subcategory(i) : subcategory
    const pool = [...new Set([correct, wrong1, wrong2, 'No se puede determinar con la información dada'])]
    if (pool.length < 4) pool.push('Una conclusión que contradice las premisas')
    const shift = (i * 3 + domain.length) % pool.length
    const options = pool.slice(shift).concat(pool.slice(0, shift))
    const level: Difficulty = i < 7 ? 'iniciación' : i < 14 ? 'intermedio' : 'avanzado'
    bank.push({
      id: `${domain}-${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${String(i + 1).padStart(2, '0')}`,
      domain, subcategory: topic, difficulty: level, prompt, options, correctIndex: options.indexOf(correct),
      explanation: why, recommendedSeconds: seconds, capability: topic,
      scoring: '1 punto por respuesta correcta; 0 puntos por respuesta incorrecta o sin responder. El tiempo se registra aparte.',
      difficultyRationale: level === 'iniciación' ? 'Una relación principal y pocos pasos.' : level === 'intermedio' ? 'Requiere combinar dos pistas o mantener varios elementos.' : 'Requiere integrar varias relaciones o inhibir una respuesta intuitiva.',
      source: type
    })
  })
}

add('numeric', 'Series y patrones', [
 ['Continúa la serie: 4, 7, 10, 13, …', '16', '15', '17', 'Cada paso suma 3.'],
 ['Continúa: 2, 6, 18, 54, …', '162', '108', '57', 'Cada término se multiplica por 3.'],
 ['¿Qué número sigue? 1, 4, 9, 16, …', '25', '20', '24', 'Son cuadrados consecutivos: 1², 2², 3², 4² y 5².'],
 ['Completa: 3, 5, 9, 17, 33, …', '65', '49', '66', 'Las diferencias se duplican: +2, +4, +8, +16, luego +32.'],
 ['¿Qué sigue? 20, 17, 13, 8, …', '2', '3', '1', 'Se resta 3, 4, 5 y después 6.'],
 ['Completa: 2, 3, 5, 8, 12, 17, …', '23', '22', '24', 'Las diferencias aumentan de uno en uno: +1, +2, +3, +4, +5, +6.'],
 ['¿Qué número falta? 81, 27, 9, 3, …', '1', '0', '2', 'Cada término es la tercera parte del anterior.'],
 ['Continúa: 5, 10, 8, 16, 14, 28, …', '26', '30', '24', 'Se alterna multiplicar por 2 y restar 2.'],
 ['¿Qué sigue? 1, 2, 6, 24, 120, …', '720', '600', '240', 'Cada término se multiplica por el siguiente entero: ×2, ×3, ×4, ×5, ×6.'],
 ['Completa: 40, 35, 37, 32, 34, 29, …', '31', '27', '33', 'Se alterna restar 5 y sumar 2.'],
 ['¿Qué número sigue? 2, 5, 10, 17, 26, …', '37', '35', '36', 'Las diferencias son impares consecutivos: +3, +5, +7, +9 y +11.'],
 ['Completa: 100, 50, 25, 12,5, …', '6,25', '5', '7,5', 'Cada término se divide entre 2.'],
 ['¿Qué sigue? 7, 11, 19, 35, …', '67', '51', '69', 'Las diferencias se duplican: +4, +8, +16 y luego +32.'],
 ['Completa: 1, 3, 4, 7, 11, 18, …', '29', '28', '30', 'Cada término es la suma de los dos anteriores.'],
 ['¿Qué número falta? 64, 32, 16, 8, …', '4', '2', '6', 'Cada término se divide entre 2.'],
 ['Continúa: 9, 12, 18, 27, 39, …', '54', '51', '57', 'Se suma 3, 6, 9, 12 y después 15.'],
 ['¿Qué sigue? 2, 4, 12, 48, 240, …', '1440', '1200', '960', 'Los multiplicadores son 2, 3, 4, 5 y después 6.'],
 ['Completa: 50, 46, 39, 29, 16, …', '0', '1', '-1', 'Se resta 4, 7, 10, 13 y después 16.'],
 ['¿Qué número sigue? 3, 6, 11, 18, 27, …', '38', '36', '39', 'Las diferencias son 3, 5, 7, 9 y después 11.'],
 ['Completa: 2, 9, 4, 18, 6, 27, …', '8', '36', '9', 'Hay dos series intercaladas: 2, 4, 6, 8 y 9, 18, 27.']
], 30)

add('verbal', (i) => ['Relaciones semánticas','Definiciones y vocabulario','Analogías','Abstracción conceptual','Comprensión verbal','Analogías','Definiciones y vocabulario','Pensamiento crítico','Analogías','Comprensión de textos','Definiciones y vocabulario','Abstracción conceptual','Definiciones y vocabulario','Relaciones semánticas','Comprensión verbal','Abstracción conceptual','Comprensión de textos','Relaciones semánticas','Definiciones y vocabulario','Comprensión de textos'][i], [
 ['Brújula es a orientación como termómetro es a…', 'temperatura', 'distancia', 'velocidad', 'La brújula indica orientación; el termómetro mide temperatura.'],
 ['¿Qué palabra expresa mejor lo contrario de “efímero”?', 'duradero', 'repentino', 'frágil', 'Efímero significa de corta duración; duradero es su opuesto.'],
 ['Semilla es a árbol como plano es a…', 'edificio', 'arquitecto', 'papel', 'La semilla puede desarrollarse en árbol; el plano guía la construcción de un edificio.'],
 ['¿Qué término suele designar una explicación provisional que puede contrastarse?', 'hipótesis', 'opinión personal', 'dato ya comprobado', 'Una hipótesis es una explicación provisional que puede ponerse a prueba; una opinión personal o un dato comprobado no cumplen esa función.'],
 ['¿Qué relación comparten “archivo” y “biblioteca”?', 'ambos organizan información para consultarla', 'ambos producen electricidad', 'ambos describen una emoción', 'Un archivo y una biblioteca conservan y organizan materiales para consulta.'],
 ['Pétalo es a flor como capítulo es a…', 'libro', 'lectura', 'biblioteca', 'El pétalo forma parte de una flor; el capítulo forma parte de un libro.'],
 ['¿Qué palabra se aproxima más a “matizar”?', 'introducir una distinción sutil', 'repetir exactamente', 'eliminar por completo', 'Matizar consiste en precisar o añadir diferencias de tono.'],
 ['¿Qué pareja presenta una relación de causa y efecto?', 'lluvia intensa — inundación', 'lluvia — paraguas', 'río — puente', 'La lluvia intensa puede causar una inundación. Las otras parejas son asociaciones posibles, no causa y efecto necesarias.'],
 ['Telescopio es a observar lejos como microscopio es a…', 'observar pequeño', 'medir el tiempo', 'orientarse', 'El telescopio amplía objetos lejanos; el microscopio permite observar detalles diminutos.'],
 ['¿Cuál es el mejor resumen de “La reunión se aplazó porque faltaban datos para decidir”?', 'Se pospuso la decisión a la espera de información.', 'La reunión terminó con una decisión definitiva.', 'Los datos demostraron que la reunión era innecesaria.', 'El enunciado indica aplazamiento por falta de datos, no una conclusión.'],
 ['¿Qué palabra no es equivalente a “prudente”?', 'temerario', 'cauto', 'sensato', 'Temerario implica actuar sin suficiente cautela; cauto y sensato se acercan a prudente.'],
 ['¿Qué relación hay entre “bronce” y “cobre”?', 'el bronce es una aleación que contiene cobre', 'el cobre es una aleación que contiene bronce', 'son nombres del mismo elemento', 'El bronce es una aleación, normalmente con cobre y estaño.'],
 ['¿Qué significa “inferir” en un texto?', 'deducir algo a partir de indicios', 'copiar una frase literalmente', 'cambiar el tema de conversación', 'Inferir es llegar a una conclusión usando información o pistas.'],
 ['¿Qué elemento completa mejor: raíz, tallo, hoja, …?', 'flor', 'maceta', 'jardinero', 'La raíz, el tallo, la hoja y la flor son partes de una planta.'],
 ['¿Qué relación es más precisa: “editor” y “manuscrito”?', 'el editor revisa y prepara el manuscrito para su publicación', 'el manuscrito contrata al editor', 'editor y manuscrito son el mismo objeto', 'El editor trabaja sobre un manuscrito para prepararlo para publicación.'],
 ['¿Qué palabra tiene un significado más amplio que “violín”?', 'instrumento', 'cuerda', 'orquesta', 'Violín es un tipo de instrumento; “instrumento” es la categoría más amplia.'],
 ['¿Qué conclusión recoge “Aunque el trayecto era corto, el tráfico lo hizo lento”?', 'La distancia no fue el único factor del tiempo de viaje.', 'Todo trayecto corto es lento.', 'El tráfico reduce la distancia.', 'El texto distingue entre distancia y duración debido al tráfico.'],
 ['¿Qué pareja mantiene relación de herramienta y función?', 'colador — separar sólidos de líquidos', 'colador — producir calor', 'colador — medir longitud', 'Un colador permite separar sólidos de líquidos.'],
 ['¿Cuál describe mejor “ambiguo”?', 'admite más de una interpretación', 'carece de cualquier significado', 'es necesariamente falso', 'Algo ambiguo puede interpretarse de varias maneras.'],
 ['¿Qué relación hay entre “borrador” y “versión final”?', 'el borrador puede revisarse para producir la versión final', 'la versión final siempre se escribe primero', 'son términos incompatibles', 'Un borrador suele ser una etapa previa que se revisa.']
], 35)

add('logical', 'Inferencia deductiva', [
 ['Todas las salas del ala norte tienen ventanas. La sala N4 está en el ala norte. ¿Qué se deduce?', 'N4 tiene ventanas.', 'N4 es la única sala con ventanas.', 'N4 está orientada al norte.', 'La regla se aplica a todas las salas del ala norte, incluida N4.'],
 ['Ningún objeto de vidrio de esta caja es opaco. La pieza A es de vidrio y está en la caja. ¿Qué se deduce?', 'La pieza A no es opaca.', 'La pieza A es transparente en cualquier condición.', 'Toda pieza transparente es de vidrio.', 'La premisa excluye que los objetos de vidrio de la caja sean opacos.'],
 ['Si el sensor se activa, se enciende la luz. La luz no está encendida. ¿Qué permite concluir?', 'El sensor no se activó.', 'El sensor está averiado.', 'La luz nunca funciona.', 'Por contraposición, si la activación implica luz, la ausencia de luz indica que no se activó.'],
 ['Algunos libros del estante son traducciones. Todos los libros de poesía están en el estante. ¿Qué se deduce?', 'No se sabe si algún libro de poesía es traducción.', 'Todos los libros de poesía son traducciones.', 'Ningún libro de poesía es traducción.', 'Las premisas no conectan poesía con el subconjunto de traducciones.'],
 ['Cada informe aprobado tiene firma. El informe 12 está aprobado. ¿Qué debe ser cierto?', 'El informe 12 tiene firma.', 'Toda firma corresponde a un informe aprobado.', 'El informe 12 fue aprobado por unanimidad.', 'La condición se aplica a cada informe aprobado.'],
 ['Si un paquete es urgente, lleva etiqueta roja. El paquete P no lleva etiqueta roja. ¿Qué se infiere?', 'P no es urgente.', 'P está retrasado.', 'P no es un paquete.', 'La regla urgente implica rojo; sin rojo, no puede ser urgente.'],
 ['Todos los robles son árboles. Algunos árboles pierden hojas en otoño. ¿Qué conclusión es válida?', 'No se puede asegurar que algún roble pierda hojas en otoño.', 'Todos los robles pierden hojas en otoño.', 'Ningún roble pierde hojas en otoño.', 'El subconjunto de árboles que pierde hojas no se especifica como robles.'],
 ['Ningún turno nocturno empieza antes de las 20:00. El turno B empieza a las 19:30. ¿Qué se deduce?', 'El turno B no es nocturno.', 'El turno B es diurno.', 'Todos los turnos empiezan a la misma hora.', 'Un turno que empieza antes de las 20:00 no cumple la condición de nocturno.'],
 ['Si Ana reserva la sala, recibe un código. Ana ha recibido un código. ¿Qué se puede concluir?', 'No se puede saber si Ana reservó la sala.', 'Ana necesariamente reservó la sala.', 'La sala está ocupada.', 'La regla no excluye que el código tenga otra causa.'],
 ['Todos los metales de la bandeja son magnéticos. La pieza X de la bandeja no es magnética. ¿Qué se deduce?', 'X no es un metal.', 'X es de plástico.', 'X está fuera de la bandeja.', 'Si todos los metales de la bandeja son magnéticos, una pieza no magnética de ella no es metal.'],
 ['Al menos una de las dos llaves abre el archivo. La llave A no lo abre. ¿Qué se deduce?', 'La llave B lo abre.', 'La llave B tampoco lo abre.', 'Hay una tercera llave.', 'Si al menos una lo abre y A no lo hace, B debe abrirlo.'],
 ['Todos los caminos señalizados son accesibles. El camino del lago no es accesible. ¿Qué se deduce?', 'El camino del lago no está señalizado.', 'El camino del lago está cerrado.', 'Todo camino accesible está señalizado.', 'La premisa permite la contraposición, no el recíproco.'],
 ['Si el archivo está cifrado, requiere una clave. Este archivo no requiere clave. ¿Qué se concluye?', 'No está cifrado.', 'Está dañado.', 'Es público.', 'La condición de cifrado implicaría clave; sin clave, no está cifrado según esta regla.'],
 ['Algunos asistentes llegaron en tren. Nadie que llegó en tren aparcó en el patio. ¿Qué es seguro?', 'Algunos asistentes no aparcaron en el patio.', 'Ningún asistente aparcó en el patio.', 'Todos los asistentes llegaron en tren.', 'Quienes llegaron en tren son algunos asistentes y ninguno de ellos aparcó allí.'],
 ['Todas las muestras del lote C tienen etiqueta azul. La muestra M tiene etiqueta azul. ¿Qué se deduce?', 'No se puede determinar si M pertenece al lote C.', 'M pertenece al lote C.', 'Solo las muestras C tienen etiqueta azul.', 'La regla no dice que una etiqueta azul implique pertenencia al lote C.'],
 ['Ninguna tarea bloqueada puede cerrarse. La tarea T se ha cerrado. ¿Qué se infiere?', 'T no estaba bloqueada.', 'T estaba bloqueada antes.', 'Todas las tareas se cierran.', 'Si lo bloqueado no se puede cerrar, una tarea cerrada no está bloqueada.'],
 ['Si se supera el umbral, se genera una alerta. Se ha generado una alerta. ¿Qué sabemos?', 'No se sabe si se superó el umbral.', 'El umbral se superó necesariamente.', 'La alerta es falsa.', 'Una alerta podría generarse por otra causa; la implicación no se puede invertir.'],
 ['Todos los mapas de esta carpeta están actualizados. El mapa K está en la carpeta. ¿Qué se sigue?', 'K está actualizado.', 'K muestra todos los caminos.', 'Solo K está actualizado.', 'K pertenece al conjunto descrito por la regla.'],
 ['Algunos vehículos eléctricos son de alquiler. Todos los vehículos de alquiler llevan una etiqueta. ¿Qué se deduce?', 'Algunos vehículos eléctricos llevan etiqueta.', 'Todos los eléctricos son de alquiler.', 'Solo los eléctricos llevan etiqueta.', 'Los vehículos eléctricos que son de alquiler cumplen la regla de la etiqueta.'],
 ['Si el servidor está en mantenimiento, la página muestra un aviso. La página no muestra aviso. ¿Qué se deduce bajo esta regla?', 'El servidor no está en mantenimiento.', 'El servidor está apagado.', 'La página está disponible.', 'La ausencia del efecto descarta la condición indicada.']
], 40)

add('memory', (i) => ['Memoria secuencial','Memoria de trabajo verbal','Recuperación inmediata','Actualización mental','Orden y posición','Memoria visual','Memoria secuencial','Manipulación de letras','Recuperación inmediata','Actualización mental','Manipulación de letras','Memoria secuencial','Recuperación inmediata','Actualización mental','Orden y posición','Manipulación mental','Actualización mental','Memoria visual','Recuperación inmediata','Orden y posición'][i], [
 ['Invierte mentalmente el orden: 4 – 9 – 2. ¿Qué secuencia resulta?', '2 – 9 – 4', '4 – 2 – 9', '9 – 4 – 2', 'Invertir el orden coloca primero el último elemento y conserva los restantes en orden inverso.'],
 ['Empieza con A – C – F. Desplaza cada letra una posición hacia delante en el alfabeto.', 'B – D – G', 'B – C – G', 'Z – B – E', 'A→B, C→D y F→G.'],
 ['Ordena de menor a mayor los valores recordados: 8, 3, 6, 1.', '1, 3, 6, 8', '8, 6, 3, 1', '1, 6, 3, 8', 'La ordenación ascendente coloca 1, 3, 6 y 8.'],
 ['Suma 2 a cada elemento y conserva el orden: 5 – 1 – 7.', '7 – 3 – 9', '3 – 7 – 9', '7 – 1 – 9', 'La transformación individual suma dos a cada número.'],
 ['Toma la secuencia 6 – 2 – 9. ¿Cuál era el elemento central?', '2', '6', '9', 'En una secuencia de tres elementos, el segundo ocupa el centro.'],
 ['Intercambia el primer y el último símbolo: círculo – triángulo – cuadrado.', 'cuadrado – triángulo – círculo', 'triángulo – círculo – cuadrado', 'círculo – cuadrado – triángulo', 'El intercambio afecta a los extremos y deja el centro en su posición.'],
 ['Recuerda 3 – 8 – 5 – 1 y responde con los dos últimos en orden inverso.', '1 – 5', '5 – 1', '8 – 3', 'Los dos últimos son 5 y 1; al invertirlos quedan 1 y 5.'],
 ['Sustituye cada vocal por la siguiente vocal en este ciclo a-e-i-o-u-a: E – O – A.', 'I – U – E', 'A – E – O', 'I – O – E', 'En el ciclo indicado, E→I, O→U y A→E.'],
 ['En 4 – 7 – 2 – 7 – 9, ¿en qué posición aparece por primera vez el 7?', 'segunda', 'tercera', 'cuarta', 'Al recorrer la secuencia desde el inicio, el primer 7 aparece en la segunda posición.'],
 ['Empieza en 10 y aplica «resta 3, luego duplica» una vez.', '14', '7', '17', '10−3=7 y 7×2=14.'],
 ['Reordena M – R – A alfabéticamente.', 'A – M – R', 'M – A – R', 'R – M – A', 'El orden alfabético de esas letras es A, M y R.'],
 ['A la secuencia 2 – 5 – 8 añádele mentalmente 1 a cada número y léela al revés.', '9 – 6 – 3', '3 – 6 – 9', '8 – 5 – 2', 'Primero queda 3–6–9; al invertir, 9–6–3.'],
 ['En la lista rojo – verde – azul – ámbar, ¿qué color aparece inmediatamente después de verde?', 'azul', 'ámbar', 'rojo', 'En la lista presentada, azul sigue a verde.'],
 ['Toma 12 – 4 – 7. Intercambia los dos primeros y resta 1 al último.', '4 – 12 – 6', '4 – 12 – 8', '12 – 4 – 6', 'El intercambio da 4–12–7 y el último pasa a 6.'],
 ['¿Cuál sería la secuencia si añades una letra al principio de P – L – T y otra al final, usando B al inicio y Z al final?', 'B – P – L – T – Z', 'P – L – T – B – Z', 'B – P – T – L – Z', 'Se conserva el orden original y se añaden los extremos indicados.'],
 ['Retén 6 – 1 – 4 – 8 y responde con el segundo y el cuarto elemento.', '1 y 8', '6 y 4', '4 y 8', 'El segundo elemento es 1 y el cuarto es 8.'],
 ['Duplica cada número y luego invierte: 3 – 1 – 4.', '8 – 2 – 6', '6 – 2 – 8', '4 – 2 – 6', 'Duplicar produce 6–2–8; invertir produce 8–2–6.'],
 ['¿Qué símbolo ocupaba la tercera posición? luna – sol – nube – lluvia.', 'nube', 'sol', 'lluvia', 'Nube es el tercer símbolo de la secuencia.'],
 ['En 9 – 2 – 5 – 3, suma los extremos.', '12', '14', '7', 'Los extremos son 9 y 3; su suma es 12.'],
 ['Ordena las letras de Z – C – H alfabéticamente y toma la central.', 'H', 'C', 'Z', 'Ordenadas quedan C–H–Z, cuya letra central es H.']
], 40)

add('attention', (i) => ['Búsqueda visual','Discriminación visual','Detección de patrones','Atención selectiva','Atención sostenida','Discriminación visual','Búsqueda visual','Atención selectiva','Detección de errores','Atención selectiva','Detección de patrones','Discriminación visual','Atención sostenida','Discriminación visual','Búsqueda visual','Atención selectiva','Detección de patrones','Búsqueda visual','Discriminación visual','Búsqueda visual'][i], [
 ['¿Cuántas veces aparece la letra “m”?  m n m r s m t n', '3', '2', '4', 'La m aparece en las posiciones 1, 3 y 6.'],
 ['Encuentra el único número par: 7 · 9 · 3 · 5 · 8 · 1', '8', '9', '5', '8 es el único número par del conjunto.'],
 ['¿Qué símbolo se repite exactamente tres veces?  △ ○ □ △ ☆ ○ △', '△', '○', '□', 'El triángulo aparece tres veces; el círculo dos y el cuadrado una.'],
 ['Cuenta las letras “a”:  c a d b a e a f', '3', '2', '4', 'La letra a aparece tres veces.'],
 ['¿Cuál es el primer elemento que rompe el orden ascendente?  2, 4, 6, 8, 7, 10', '7', '8', '10', 'Tras 8, el 7 baja y rompe el orden ascendente.'],
 ['¿Cuántos pares idénticos hay?  AB–AC, DE–DE, FG–GF, JK–JK', '2', '1', '3', 'DE–DE y JK–JK son pares idénticos.'],
 ['Localiza la secuencia “sol”: mar, sal, sol, las, los, sol, sal', '2', '1', '3', 'Sol aparece dos veces.'],
 ['¿Qué letra aparece una sola vez?  P – Q – P – R – Q – S – P', 'S', 'P', 'Q', 'S aparece una vez; P aparece tres y Q dos.'],
 ['¿Cuántos elementos contienen un dígito?  casa, A7, 4B, mesa, C2', '3', '2', '4', 'A7, 4B y C2 contienen al menos un dígito.'],
 ['¿Qué elemento está fuera del patrón de mayúsculas?  AB, CD, ef, GH', 'ef', 'CD', 'GH', 'ef está en minúsculas; los demás pares están en mayúsculas.'],
 ['En la cadena 1A–2B–3C–5D, ¿qué número rompe la secuencia?', '5', '3', '2', 'Los números consecutivos deberían ser 1, 2, 3, 4; el último es 5.'],
 ['¿Cuántos signos “+” hay?  + − × + ÷ − + =', '3', '2', '4', 'Hay signos + en las posiciones 1, 4 y 7.'],
 ['Encuentra la única palabra que contiene dos letras iguales seguidas: camino, correr, ventana, lugar.', 'correr', 'camino', 'ventana', '“rr” son dos letras iguales consecutivas.'],
 ['¿Qué par está en orden inverso?  1–2, 3–4, 6–5, 7–8', '6–5', '3–4', '7–8', 'En el par 6–5, el número mayor aparece primero.'],
 ['¿Cuántas palabras terminan en “-ar”? mirar, mesa, saltar, papel, cuidar', '3', '2', '4', 'Mirar, saltar y cuidar terminan en -ar.'],
 ['¿Qué figura aparece justo antes de la estrella?  círculo – rombo – triángulo – estrella – cuadrado', 'triángulo', 'rombo', 'cuadrado', 'El triángulo precede a la estrella.'],
 ['En 14, 21, 28, 35, 40, ¿cuál no es múltiplo de 7?', '40', '28', '35', '40 no es divisible exactamente entre 7.'],
 ['Cuenta las consonantes en “MENTE”.', '3', '2', '4', 'M, N y T son consonantes; E aparece dos veces.'],
 ['¿Qué código difiere del resto?  K4M, K4M, K4N, K4M', 'K4N', 'K4M (primero)', 'K4M (último)', 'Solo el tercer código termina en N.'],
 ['¿Cuál es la segunda palabra en orden alfabético? lima, barco, nube, casa.', 'casa', 'barco', 'lima', 'Ordenadas: barco, casa, lima, nube.']
], 25)

add('speed', 'Comparación de símbolos', [
 ['¿Son idénticos, carácter por carácter?  R8M2 / R8M2', 'Sí', 'No', 'No se puede determinar', 'Ambas cadenas contienen los mismos caracteres en el mismo orden.'],
 ['¿Son idénticos?  TQ-41 / TQ-14', 'No', 'Sí', 'No se puede determinar', 'Los dos últimos dígitos están intercambiados.'],
 ['Compara:  mN7p / mN7p', 'Sí', 'No', 'No se puede determinar', 'Las dos cadenas coinciden en cada posición.'],
 ['Compara:  03AB / 03A8', 'No', 'Sí', 'No se puede determinar', 'El último carácter es B en una cadena y 8 en la otra.'],
 ['¿Coinciden exactamente?  L2-l / L2-l', 'Sí', 'No', 'No se puede determinar', 'Cada carácter coincide, incluida la minúscula final.'],
 ['¿Coinciden?  5S0 / 550', 'No', 'Sí', 'No se puede determinar', 'La segunda posición es S en una cadena y 5 en la otra.'],
 ['Compara:  AB_9 / AB_9', 'Sí', 'No', 'No se puede determinar', 'Las secuencias son iguales en las cuatro posiciones.'],
 ['¿Son iguales?  qP6x / qP6X', 'No', 'Sí', 'No se puede determinar', 'La última letra cambia de minúscula a mayúscula.'],
 ['Compara:  71-28 / 71-28', 'Sí', 'No', 'No se puede determinar', 'Ambos códigos son idénticos.'],
 ['¿Coinciden?  C0D / COD', 'No', 'Sí', 'No se puede determinar', 'El carácter central es cero en la primera cadena y O en la segunda.'],
 ['Compara:  v4K! / v4K!', 'Sí', 'No', 'No se puede determinar', 'Todas las posiciones coinciden.'],
 ['¿Son idénticas?  XZ3 / X3Z', 'No', 'Sí', 'No se puede determinar', 'La segunda y la tercera posición aparecen en orden distinto.'],
 ['Compara:  8bB2 / 8bB2', 'Sí', 'No', 'No se puede determinar', 'Las cadenas coinciden exactamente, respetando mayúsculas.'],
 ['¿Coinciden?  MN-77 / MN-7T', 'No', 'Sí', 'No se puede determinar', 'El último carácter es 7 en una cadena y T en la otra.'],
 ['Compara:  a_3Z / a_3Z', 'Sí', 'No', 'No se puede determinar', 'Todos los caracteres están en la misma posición.'],
 ['¿Son iguales?  2O2 / 202', 'No', 'Sí', 'No se puede determinar', 'El carácter central es la letra O en una y el dígito cero en otra.'],
 ['Compara:  #r5L / #r5L', 'Sí', 'No', 'No se puede determinar', 'Las dos secuencias son iguales carácter por carácter.'],
 ['¿Coinciden?  B-14-C / B-14-G', 'No', 'Sí', 'No se puede determinar', 'El último carácter difiere: C frente a G.'],
 ['Compara:  6Mm9 / 6Mm9', 'Sí', 'No', 'No se puede determinar', 'Coinciden los cuatro caracteres, incluidas las mayúsculas.'],
 ['¿Son idénticas?  P7Q8 / P7Q8', 'Sí', 'No', 'No se puede determinar', 'Cada carácter ocupa la misma posición en ambos códigos.']
], 12)

add('abstract', (i) => ['Matrices visuales','Patrones de formas','Razonamiento abstracto','Series y patrones','Transformaciones geométricas','Relaciones entre formas','Matrices visuales','Patrones de formas','Simetría','Series y patrones','Matrices visuales','Relaciones entre formas','Transformaciones geométricas','Patrones de formas','Razonamiento abstracto','Relaciones entre formas','Orientación espacial','Transformaciones geométricas','Series y patrones','Matrices visuales'][i], [
 ['En cada fila, el tercer signo combina los dos primeros: ○, △ → ○△; □, ☆ → □☆. ¿Qué completa ★, ◇ → ?', '★◇', '◇★', '★□', 'La regla conserva primero el símbolo izquierdo y después el derecho.'],
 ['Una figura cambia de rellena a vacía y luego vuelve a rellena. ¿Qué viene tras vacía?', 'rellena', 'rayada', 'desaparece', 'El ciclo alterna rellena, vacía, rellena, vacía.'],
 ['En una matriz, el número de puntos aumenta por fila: • / •• / •••. ¿Cuántos siguen en la cuarta fila?', 'cuatro', 'dos', 'cinco', 'La cantidad aumenta en uno en cada fila.'],
 ['La secuencia de formas repite círculo, triángulo, cuadrado; círculo, triángulo, …', 'cuadrado', 'círculo', 'rombo', 'El ciclo de tres figuras vuelve a cuadrado.'],
 ['Cada paso gira una flecha 90° en sentido horario: ↑, →, ↓, …', '←', '↑', '↗', 'Un giro más de 90° lleva de abajo hacia la izquierda.'],
 ['En cada columna, la figura añade un lado: triángulo, cuadrado, pentágono. ¿Qué tendría seis lados?', 'hexágono', 'octógono', 'círculo', 'Un polígono de seis lados se llama hexágono.'],
 ['Fila 1: ●○. Fila 2: ○●. Si el patrón intercambia posiciones en cada fila, ¿qué sigue?', '●○', '○○', '●●', 'El intercambio alterna las dos posiciones cada fila.'],
 ['Una secuencia combina 1 raya, 2 puntos; luego 2 rayas, 3 puntos. ¿Qué combinación sigue si ambas cantidades suben una unidad?', '3 rayas y 4 puntos', '3 rayas y 2 puntos', '2 rayas y 4 puntos', 'Cada componente aumenta en una unidad respecto al par anterior.'],
 ['En una cuadrícula, cada casilla se refleja horizontalmente: ◀ se convierte en ▶. ¿En qué se convierte ▲?', '▲', '▼', '◀', 'La reflexión horizontal invierte izquierda y derecha, pero deja igual la dirección vertical.'],
 ['La secuencia de sombreado es mitad, cuarto, mitad, cuarto. ¿Qué parte toca?', 'mitad', 'completo', 'vacío', 'El patrón alterna mitad y cuarto.'],
 ['En cada paso se añade un punto y se elimina una línea: 1 punto/3 líneas, 2/2, 3/1. ¿Qué sigue?', '4 puntos y 0 líneas', '3 puntos y 0 líneas', '4 puntos y 1 línea', 'El número de puntos sube y el de líneas baja una unidad.'],
 ['Una serie alterna forma con lados rectos y forma curva: △, ○, □, ○, pentágono, …', '○', 'hexágono', 'rombo', 'La regla alterna una forma poligonal y un círculo.'],
 ['Cada símbolo tiene un reflejo en espejo: → pasa a ←. ¿Qué pasa con ↗?', '↖', '↘', '↙', 'El espejo vertical invierte la componente horizontal y conserva la subida.'],
 ['La matriz repite tres estados: pequeño, mediano, grande; pequeño, mediano, …', 'grande', 'pequeño', 'mediano', 'El patrón de tamaño vuelve a grande tras pequeño y mediano.'],
 ['Si el marco se duplica: un marco, dos marcos, cuatro marcos, …', 'ocho marcos', 'seis marcos', 'cinco marcos', 'Cada paso duplica la cantidad anterior.'],
 ['Una serie alterna una figura con relleno y otra sin relleno, y luego invierte sus rellenos. ¿Qué viene tras △ lleno, ○ vacío, △ vacío?', '○ lleno', '△ lleno', '○ vacío', 'Tras invertir el relleno de cada figura, círculo pasa a lleno.'],
 ['En cada columna se desplaza el punto una posición abajo: arriba, centro, abajo. ¿Qué sigue?', 'vuelve arriba', 'permanece abajo', 'desaparece', 'El recorrido vertical es cíclico y vuelve arriba.'],
 ['La regla combina las cantidades de lados de dos figuras sumándolas: triángulo + cuadrado da 7. Cuadrado + pentágono da…', '9', '8', '10', 'Un cuadrado tiene 4 lados y un pentágono 5; 4+5=9.'],
 ['En la cuadrícula, cada fila añade una marca diagonal: /, //, ///. ¿Qué sigue?', '////', '//', '/////', 'Se añade una diagonal en cada fila.'],
 ['La serie avanza por las esquinas en sentido antihorario: arriba izquierda, abajo izquierda, abajo derecha, …', 'arriba derecha', 'arriba izquierda', 'centro', 'La siguiente esquina en el recorrido antihorario es arriba a la derecha.']
], 35)

add('spatial', (i) => ['Rotación mental','Reflexión y simetría','Rotación mental','Relaciones espaciales','Transformaciones geométricas','Orientación espacial','Plegado mental','Rotación mental','Relaciones espaciales','Reflexión y simetría','Rotación mental','Orientación espacial','Rotación mental','Visualización espacial','Orientación espacial','Plegado mental','Orientación espacial','Visualización espacial','Relaciones espaciales','Reflexión y simetría'][i], [
 ['Una flecha apunta al norte. Gira 90° en sentido horario. ¿Hacia dónde apunta?', 'este', 'oeste', 'sur', 'Al girar desde norte 90° en sentido horario, apunta al este.'],
 ['La letra F se refleja en un espejo vertical. ¿Qué cambia?', 'se invierte izquierda-derecha', 'se invierte arriba-abajo', 'no cambia ninguna orientación', 'Un espejo vertical invierte los lados horizontales.'],
 ['Un punto está en la esquina superior izquierda de un cuadrado. Gira el cuadrado 180°. ¿Dónde queda?', 'esquina inferior derecha', 'esquina superior derecha', 'esquina inferior izquierda', 'Un giro de media vuelta lleva cada esquina a la opuesta.'],
 ['En una cuadrícula 3×3, te mueves una casilla al este y dos al norte desde el centro. ¿Dónde terminas?', 'borde superior derecho', 'borde inferior derecho', 'borde superior izquierdo', 'Desde el centro, este lleva al centro-derecha; dos al norte llega arriba-derecha.'],
 ['Una pieza con caras A, B y C muestra A al frente y B arriba. Al girarla hacia atrás una vuelta completa, ¿qué cara queda al frente?', 'A', 'B', 'C', 'Una vuelta completa devuelve la orientación inicial.'],
 ['¿Cuál es la dirección opuesta a suroeste?', 'noreste', 'noroeste', 'sureste', 'El punto opuesto en la brújula invierte ambas componentes.'],
 ['Una hoja se dobla por la mitad de izquierda a derecha. ¿Qué bordes se juntan?', 'izquierdo y derecho', 'superior e inferior', 'dos bordes superiores', 'El pliegue vertical acerca los bordes izquierdo y derecho.'],
 ['Un triángulo apunta hacia arriba. Se gira 180°. ¿Hacia dónde apunta?', 'abajo', 'derecha', 'arriba', 'Media vuelta invierte la orientación vertical.'],
 ['Desde una plaza, caminas 2 calles al oeste y 1 al sur. ¿En qué dirección queda el punto de partida respecto a ti?', 'noreste', 'suroeste', 'noroeste', 'Para volver hay que ir al este y al norte.'],
 ['Una figura reflejada en un espejo horizontal conserva la izquierda y la derecha. ¿Qué invierte?', 'arriba y abajo', 'izquierda y derecha', 'tamaño y forma', 'El espejo horizontal invierte la orientación vertical.'],
 ['En un cubo, la cara roja está arriba. Giras el cubo hacia ti de modo que la cara superior pase al frente. ¿Dónde queda la roja?', 'al frente', 'abajo', 'detrás', 'La cara superior rueda hacia el observador y pasa al frente.'],
 ['Un punto parte del centro y se mueve 1 al norte, 1 al este, 1 al sur. ¿Dónde queda respecto al inicio?', 'una casilla al este', 'una casilla al norte', 'una casilla al oeste', 'Los desplazamientos norte y sur se cancelan; permanece el avance al este.'],
 ['¿Qué orientación resulta al girar una flecha al oeste 90° antihorario?', 'sur', 'norte', 'este', 'Desde oeste, 90° antihorario apunta al sur.'],
 ['Una figura se traslada tres casillas a la derecha. ¿Qué propiedad se conserva?', 'forma y orientación', 'posición', 'tamaño siempre cambia', 'Una traslación desplaza la figura sin cambiar forma ni orientación.'],
 ['Un mapa está orientado con norte arriba. Un lugar aparece abajo a la izquierda de otro. ¿En qué dirección queda?', 'suroeste', 'noreste', 'sureste', 'Abajo representa sur y a la izquierda oeste.'],
 ['Doblas una tira por la mitad dos veces. ¿En cuántas capas queda?', '4', '2', '8', 'Cada pliegue duplica las capas: 1→2→4.'],
 ['Una flecha que apunta al sureste gira 90° en sentido antihorario. ¿A dónde apunta?', 'noreste', 'suroeste', 'noroeste', 'El giro antihorario desde sureste lleva a noreste.'],
 ['Un cuadrado se rota 90°. ¿Qué ocurre con su área?', 'permanece igual', 'se duplica', 'se reduce a la mitad', 'Rotar cambia la orientación, no el área.'],
 ['En una cuadrícula, avanzas dos al sur y luego dos al norte. ¿Cuál es el desplazamiento neto?', 'ninguno', 'dos al norte', 'cuatro al sur', 'Los desplazamientos opuestos de igual longitud se cancelan.'],
 ['Una flecha apunta al norte y se refleja en un espejo horizontal. ¿Hacia dónde apunta?', 'sur', 'norte', 'este', 'La reflexión horizontal invierte arriba y abajo.']
], 35)

add('flexibility', (i) => ['Cambio de regla','Flexibilidad mental','Cambio de regla','Clasificación alternativa','Cambio de perspectiva','Cambio de regla','Flexibilidad mental','Cambio de perspectiva','Cambio de regla','Flexibilidad mental','Clasificación alternativa','Cambio de estrategia','Cambio de regla','Flexibilidad mental','Cambio de perspectiva','Cambio de regla','Clasificación alternativa','Cambio de estrategia','Cambio de regla','Flexibilidad mental'][i], [
 ['Clasifica primero por vocal/consonante y luego cambia a «letra antes/después de M». ¿En qué grupo cae R?', 'después de M', 'vocal', 'antes de M', 'Con la nueva regla importa el orden alfabético; R va después de M.'],
 ['Una lista ordena objetos por tamaño. La regla cambia a material. ¿Qué dato nuevo necesitas?', 'de qué material está hecho cada objeto', 'su tamaño exacto', 'quién los diseñó', 'Para usar la nueva regla hace falta conocer el material.'],
 ['En una ronda, círculo significa «suma» y cuadrado «resta». En la siguiente ronda las señales se intercambian. ¿Qué operación indica ahora el círculo?', 'resta', 'suma', 'multiplica', 'La regla nueva intercambia las asociaciones de las señales.'],
 ['Agrupa lunes, martes y jueves por posición semanal. Si la regla cambia a «días con la letra r», ¿qué grupo corresponde?', 'martes y jueves', 'lunes y martes', 'lunes y jueves', 'Martes y jueves contienen r; lunes no.'],
 ['Una clasificación separa cosas naturales de fabricadas. ¿Dónde queda una mesa de madera con esa regla?', 'fabricada', 'natural', 'en ambas por igual', 'Aunque la madera sea natural, la mesa es un objeto fabricado.'],
 ['La regla inicial es «elige números pares». Cambia a «elige múltiplos de 3». ¿Cuál cumple ahora?', '12', '10', '14', '12 es divisible por 3; 10 y 14 no.'],
 ['Separa palabras por número de sílabas. Luego cambia a número de letras. ¿Qué medida debe guiar la nueva decisión?', 'longitud escrita', 'sonido de las vocales', 'significado', 'La nueva regla se refiere al número de letras, no a las sílabas.'],
 ['Un mismo objeto puede ser herramienta y regalo. Si la regla pregunta «¿para qué se usa?», ¿qué tipo de respuesta se necesita?', 'su función', 'su precio', 'su color', 'La regla funcional pide el uso del objeto.'],
 ['Clasificas 2, 4 y 6 por ser pares. Cambia la regla a «mayores que 3». ¿Cuáles quedan?', '4 y 6', '2 y 4', '2, 4 y 6', 'Solo 4 y 6 son mayores que 3.'],
 ['Un patrón alterna rojo y azul. Cambia la regla: ahora se agrupa por forma. ¿Qué debes ignorar?', 'el color', 'la forma', 'la posición indicada', 'Si la regla nueva es la forma, el color deja de ser el criterio.'],
 ['El criterio pasa de «contiene A» a «termina en A». ¿Qué palabra cumple: mapa, canal, lápiz?', 'mapa', 'canal', 'lápiz', 'Mapa termina en a; canal y lápiz terminan en l y z.'],
 ['Al resolver un problema, una estrategia no funciona. ¿Qué acción muestra un cambio de enfoque?', 'probar otra representación del problema', 'repetir el mismo paso sin revisar', 'ignorar la información disponible', 'Cambiar la representación puede revelar relaciones que el método inicial no mostraba.'],
 ['La regla era elegir la figura más grande; cambia a «la que tiene más lados». ¿Cuál dato es relevante?', 'cantidad de lados', 'área', 'color', 'La regla nueva depende del número de lados.'],
 ['Empareja por función: llave-cerradura. Cambia a «empareja por material». ¿Qué información hace falta?', 'el material de cada objeto', 'qué abre la llave', 'quién los usa', 'La nueva regla pide comparar materiales.'],
 ['En una tarea, primero ordenas por apellido y luego por fecha. ¿Qué debe ir primero con la nueva regla?', 'la fecha', 'el apellido', 'el nombre de pila', 'La regla actual prioriza la fecha.'],
 ['Una señal verde antes significaba «avanza» y ahora significa «detente». ¿Qué respuesta refleja el cambio?', 'detenerse', 'avanzar', 'esperar a que cambie de color', 'La asociación vigente asigna detenerse al verde en este ejercicio.'],
 ['El criterio cambia de «todos los que vuelan» a «todos los animales». ¿Cuál pertenece al grupo nuevo?', 'un gato', 'una cometa', 'un avión', 'El grupo nuevo incluye animales aunque no vuelen.'],
 ['Tras ordenar números de menor a mayor, la instrucción cambia a mayor a menor. ¿Qué operación debes aplicar?', 'invertir el orden', 'sumar uno a cada número', 'quitar el número central', 'El orden descendente invierte la secuencia ascendente.'],
 ['Una clasificación por color se sustituye por una por textura. ¿Qué propiedad distingue ahora los elementos?', 'cómo se sienten al tacto', 'su tono', 'su posición', 'La textura describe la superficie que se percibe al tacto.'],
 ['Cuando dos reglas posibles producen grupos distintos, ¿qué ayuda a evitar un error?', 'identificar cuál regla está activa antes de responder', 'mantener la regla anterior', 'elegir siempre el grupo más grande', 'Confirmar la regla actual evita aplicar un criterio que ya cambió.']
], 35)

add('logical', 'Condiciones y decisiones', [
 ['Una sala se abre si A y B están activadas. A está activada, pero B no. ¿Se abre?', 'No', 'Sí', 'No se puede saber', 'La condición exige ambas señales; falta B.'],
 ['El acceso se concede si se presenta tarjeta o código. Una persona no tiene tarjeta, pero sí código. ¿Cumple la condición?', 'Sí', 'No', 'Solo si hay tarjeta', 'La condición permite cualquiera de las dos alternativas.'],
 ['El envío sale hoy si el pedido está listo antes de las 12. Se terminó a las 12:20. ¿Qué permite concluir la regla?', 'No garantiza que salga hoy.', 'Sale hoy necesariamente.', 'El pedido nunca se enviará.', 'La condición para garantizar la salida de hoy no se cumple; no se describe qué ocurre después.'],
 ['Para entrar hacen falta invitación y documento. Hay invitación, pero no documento. ¿Se cumple el requisito?', 'No', 'Sí', 'Depende del horario', 'Se necesitan ambos elementos.'],
 ['Se activa una alarma cuando una puerta está abierta y el sistema armado. La puerta está abierta, el sistema desarmado. ¿Qué predice la regla?', 'No se activa por esa condición.', 'Se activa siempre.', 'La puerta se cierra sola.', 'La regla requiere simultáneamente puerta abierta y sistema armado.'],
 ['Un equipo gana si suma más puntos que el rival. Ambos equipos tienen 12. ¿Qué se deduce?', 'No se cumple la condición de ganar descrita.', 'Gana el equipo local.', 'Ganan los dos.', 'Un empate no es tener más puntos que el rival.'],
 ['La ruta A es más corta que B; B es más corta que C. ¿Cuál es la ruta más larga?', 'C', 'A', 'B', 'Por transitividad, A<B<C.'],
 ['Si el paquete supera 5 kg, requiere envío especial. Pesa exactamente 5 kg. ¿Qué se deduce?', 'La regla no exige envío especial por peso.', 'Lo requiere necesariamente.', 'No puede enviarse.', '«Supera 5» no incluye exactamente 5; no hay otra condición dada.'],
 ['Un informe se publica solo después de revisarse. El informe aún no se ha revisado. ¿Qué se sigue?', 'No se publica todavía.', 'Ya está publicado.', 'No se podrá publicar nunca.', 'La revisión es condición previa a publicación; todavía no se cumple.'],
 ['Si ambas luces están apagadas, el pasillo queda oscuro. Una luz está encendida. ¿Qué se puede afirmar?', 'La regla no permite asegurar que el pasillo esté oscuro.', 'El pasillo está oscuro.', 'La segunda luz está rota.', 'La premisa solo describe el caso en que ambas están apagadas.'],
 ['Marta llegó antes que Leo; Leo llegó antes que Inés. ¿Quién llegó primero?', 'Marta', 'Inés', 'Leo', 'El orden es Marta, Leo, Inés.'],
 ['Un código es válido si tiene 6 caracteres y contiene una letra. Tiene 6 caracteres, todos dígitos. ¿Es válido?', 'No', 'Sí', 'Solo si empieza por cero', 'Falta el requisito de incluir una letra.'],
 ['Todos los recipientes sellados mantienen el contenido seco. El recipiente Q no está sellado. ¿Qué se sabe del contenido?', 'No se puede determinar si está seco.', 'Está mojado.', 'Está seco necesariamente.', 'La regla solo garantiza sequedad para los recipientes sellados.'],
 ['Una reserva se confirma si se paga o se usa un bono. No se pagó y no se usó bono. ¿Se confirma?', 'No', 'Sí', 'Solo en fin de semana', 'Ninguna de las dos condiciones alternativas se cumple.'],
 ['Si la temperatura baja de cero, el agua puede congelarse. Está a −2 °C. ¿Qué afirma la regla?', 'Puede congelarse.', 'Se congeló con certeza.', 'No puede congelarse.', '«Puede» expresa posibilidad, no certeza de que haya ocurrido.'],
 ['El tren sale después del autobús y el autobús después del tranvía. ¿Qué sale primero?', 'el tranvía', 'el tren', 'el autobús', 'El orden temporal es tranvía, autobús, tren.'],
 ['Una cuenta queda bloqueada tras tres intentos fallidos. Se han producido dos. ¿Qué se deduce?', 'Aún no se alcanza el umbral indicado.', 'Ya está bloqueada.', 'Nunca se bloqueará.', 'El umbral de tres intentos todavía no se ha alcanzado.'],
 ['Una sala está disponible si no está reservada. Está reservada hasta las 15:00. ¿Está disponible a las 14:00 según la regla?', 'No', 'Sí', 'No se puede saber la hora', 'A las 14:00 sigue dentro del periodo reservado.'],
 ['Un objeto es exactamente una de estas dos cosas: frágil o resistente. Si se sabe que no es frágil, ¿qué se concluye?', 'Es resistente.', 'Es frágil.', 'No pertenece a ninguna categoría.', 'La regla establece dos categorías excluyentes que cubren el objeto.'],
 ['La opción X cuesta menos que Y y más que Z. ¿Cuál cuesta menos?', 'Z', 'X', 'Y', 'El orden de menor a mayor es Z, X, Y.']
], 40)

export const questions = [...bank, ...generatedQuestions]
export const questionById = new Map(questions.map((question) => [question.id, question]))
export const bankVersion = '2026.3'
export function validateBank(items: Question[] = questions): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  const prompts = new Set<string>()
  for (const q of items) {
    if (ids.has(q.id)) errors.push(`ID duplicado: ${q.id}`)
    ids.add(q.id)
    const prompt = q.prompt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').replace(/[^\p{L}\p{N}\p{S}–-]+/gu, ' ').trim()
    if (prompts.has(prompt)) errors.push(`Enunciado duplicado: ${q.id}`)
    prompts.add(prompt)
    if (!q.prompt.trim()) errors.push(`Falta enunciado: ${q.id}`)
    if (q.options.length !== 4 || new Set(q.options).size !== q.options.length || q.options.some((option) => !option.trim() || /^opción alternativa\b/i.test(option))) errors.push(`Opciones inválidas: ${q.id}`)
    if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length) errors.push(`Respuesta inválida: ${q.id}`)
    if (!q.explanation.trim()) errors.push(`Falta explicación: ${q.id}`)
    if (!Number.isFinite(q.recommendedSeconds) || q.recommendedSeconds <= 0) errors.push(`Tiempo inválido: ${q.id}`)
  }
  return errors
}
