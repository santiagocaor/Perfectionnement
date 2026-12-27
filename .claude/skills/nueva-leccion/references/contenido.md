# El archivo `leccion.json`

1. [Criterios de calidad](#criterios-de-calidad)
2. [Marcas de texto](#marcas-de-texto)
3. [Campos de teoría](#campos-de-teoría)
4. [Tachados](#tachados)
5. [Ejercicios](#ejercicios)
6. [Bilans](#bilans)
7. [Recursos](#recursos)

## Criterios de calidad

El alumno es hispanohablante, de nivel B2 a C2. Necesita matices de nivel avanzado explicados con palabras sencillas.

- **Parte del error, no de la regla.** Muestra primero qué haría un hispanohablante por instinto y por qué falla en francés.
- **Traduce todo.** Cada ejemplo, enunciado y modelo en francés lleva su traducción. El script lo exige.
- **Ejemplos propios y verosímiles.** Situaciones de la vida diaria y del trabajo; una idea por frase. No reutilices los del libro.
- **Contrasta.** Un par mínimo cambia una sola cosa y explica qué cambia en el significado.
- **Di la verdad sobre el uso.** Si el libro es más estricto que la lengua corriente, enseña la norma del libro y añade el matiz.
- **Sin adornos.** Nada de saludos, citas de fuentes ni LaTeX. Símbolos permitidos: → ← • ✓ ✗ ≠.
- **Ortografía francesa completa:** mayúsculas con tilde (À, É), œ, espacio antes de `? ! : ;` y comillas « ».
- **Español neutro y coherente** dentro de la lección.

Fallos reales que conviene vigilar: pleonasmos (*reculer en arrière*), un hueco con dos respuestas válidas y solo una aceptada, la solución visible en la pista, y contracciones olvidadas (*de + le*).

## Marcas de texto

| Marca | Efecto |
| :--- | :--- |
| `**texto**` | Negrita. En las frases en francés resalta la palabra que se estudia |
| `*texto*` | Cursiva, **solo para francés** citado en una explicación. Suena al tocarlo |
| `__texto__` | Lo mismo, en negrita |
| `~~texto~~` | Tachado, solo para formas incorrectas |
| `[[derrière]]` | Hueco |
| `[[devant un\|en face d'un]]` | Hueco con varias respuestas; la primera es la que se muestra y se escucha |

**Todo el francés debe poder oírse**, porque así lo quiere el usuario: marca cada palabra francesa de las explicaciones, notas y títulos con `*…*` o `__…__`. El español citado va entre «» (con voz francesa sonaría mal). Las formas incorrectas van con `~~…~~` y no suenan, para no enseñar el error al oído.

No juntes negrita y cursiva (`***`). Mayúsculas y tipo de apóstrofo no cuentan al corregir. Una tilde o un guion olvidados tampoco quitan el punto, y la página muestra la forma correcta; la tilde solo se exige cuando cambia la palabra (*là, à, où, dès, sûr*…, o una *é* final como *rapporté*). No añadas variantes por eso. La lista está en `js/lecon-commun.js`: amplíala si la lección practica otra pareja.

## Campos de teoría

| Campo | Contenido |
| :--- | :--- |
| `id` | El del tema, por ejemplo `a-04` |
| `subtitulo_es` | Resumen del tema en español |
| `minutos` | Duración estimada |
| `tags` | Palabras para el buscador del portal, en francés |
| `slug` | Opcional. Solo si el nombre de carpeta automático resulta confuso |
| `tachados` | Ver [Tachados](#tachados) |
| `intro` | Lista de párrafos: el error raíz |
| `regla` | `titulo` y `puntos`: las preguntas o pasos que resuelven la duda |
| `contraste_raiz` | Opcional. `texto` y `pares` de `es` y `fr` |
| `tabla` | Una fila por **cada** caso del libro: `caso`, `estructura` (breve: una etiqueta larga se ve mal), `color` (1 o 2, para distinguir dos categorías), `criterio`, `fr`, `es`. `audio` es opcional, si `estructura` no se puede leer en voz alta |
| `modulos` | Contrastes de dos en dos: `titulo` y `grupos`; cada grupo tiene `idea` y `ejemplos` (`fr`, `es`, `nota`). El número de módulo se añade solo |
| `pares` | Pares mínimos: `titulo`, `a` y `b` (`fr`, `es`, `nota`) |
| `extra` | Opcional. Ejemplos de la vida diaria y profesional |
| `alertas` | `titulo`, `mal` (lista), `bien`, `es`, `por_que`. Primero los tachados del libro; puedes añadir otros errores típicos |
| `fonetica` | Opcional. `titulo`, `intro` e `items` (`texto`, `ipa`, `es`, `nota`). Inclúyela si el libro trae una nota de pronunciación o hay una confusión real |
| `formulas` | Opcional. Casos particulares y expresiones fijas: `emoji`, `titulo`, `items` (`fr`, `es`, `nota`) |

Las `nota` completan la frase tras una flecha: breves y sin punto final en `pares`, `extra` y `formulas`.

## Tachados

Una entrada por cada forma tachada del libro. El script comprueba que ninguna frase correcta ni respuesta aceptada la usa y que la lección la enseña como error.

```json
"tachados": [
  { "libro": "derrière de la maison", "patrones": ["derrière de", "devant de"] },
  { "libro": "de l'autre côté (ideas)", "patrones": [], "nota": "correcto para lugares, tachado para ideas" }
]
```

`patrones` son los trozos que delatan el error en cualquier frase, no la frase literal del libro. Déjalo vacío cuando la forma solo sea incorrecta en cierto sentido, explica cuál en `nota` y compruébalo a mano. Usa `"tachados": []` solo si has mirado las imágenes y no hay nada tachado.

## Ejercicios

`libro` lleva `pagina` (por ejemplo `"15"` o `"17-18"`) y `ejercicios`; `graduados` lleva solo `ejercicios`. Todos tienen `tipo`, `titulo` e `icono` (un nombre de Material Symbols).

**`frases`**: `consigna`, `consigna_es` (opcional) e `items` con exactamente un hueco cada uno.

```json
{ "n": "3a", "fr": "[[à l'avant de]] l'avion, près de la cabine",
  "es": "en la parte delantera del avión, cerca de la cabina",
  "por_que": "Posición dentro de un vehículo." }
```

`n` es opcional (por defecto 1, 2, 3…); en el libro, usa su numeración. `opciones` muestra una elección: `"avant / devant"`. `audio` es opcional, si lo que debe oírse no es la frase resuelta.

**`texto`**: `consigna`, `consigna_es`, `fr` con varios huecos, `es` y `por_que`, una lista con una justificación por hueco. Solo para los graduados.

**`redaccion`**: `fr` (la pregunta), `es`, `ayuda` (texto del recuadro vacío), `modelo_fr` y `modelo_es`.

### Los del libro

Recorre todos los ejercicios del manual, en orden. Los textos largos se tratan como `frases`: una pista por hueco. La pista contiene lo justo para reconocer el hueco («retourner [[…]]»), no el enunciado. Si el libro pide continuar una historia o responder libremente, añade una `redaccion`; ponle «(suite)» en el título si es la continuación de otro ejercicio.

Casos frecuentes:

- **Ejemplo ya resuelto en el libro:** no lleva hueco. Dilo en la consigna («El número 1 está resuelto en el libro»).
- **Ejercicio de solo lectura («Lisez, observez»):** conviértelo en unos pocos huecos con las palabras destacadas, para que el alumno las recupere tras leer.
- **Página:** `pagina` es la de los ejercicios, que suele ser la siguiente a la de la teoría que muestra `--ruta`.

Deduce las soluciones de la teoría y la consigna, y compruébalas después con el solucionario oficial (paso 4 de la skill). En `por_que`, explica el criterio y menciona las alternativas.

**Qué aceptar cuando hay varias respuestas posibles.** Acepta todas las que permiten a la vez la consigna y la regla de la lección. Si una forma se oye en la lengua corriente pero contradice la regla que se practica (*plusieurs parmi eux* cuando se enseña *plusieurs d'entre eux*), no la aceptes: menciónala en `por_que`. Aceptarla dejaría aprobar el ejercicio sin aprender la regla. Las variantes que da el solucionario se aceptan siempre que respondan a la misma pregunta.

### Los graduados

Cinco ejercicios nuevos, de menor a mayor dificultad:

1. Elección entre dos opciones (`frases` con `opciones`; la opción incorrecta debe ser un error real, a ser posible un tachado).
2. Frases o preguntas cortas para completar (`frases`).
3. Texto con contexto cotidiano o profesional (`texto`).
4. Relato más largo y exigente (`texto`).
5. Expresión escrita (`redaccion`), con un modelo que use de verdad lo estudiado.

Si la consigna da una lista de palabras, cada una se usa una sola vez y el contexto descarta las demás. Si un hueco admite dos, cambia la frase: es mejor que aceptar ambas. Reparte las reglas de la lección entre los cinco; no evalúes solo las fáciles.

## Bilans

La récréation y el sondage-test de cada parte van juntos en una página (`id`: `a-rec-1`). Modelo: `Materiales/1. Le lieu/Récréation n° 1 & Sondage-test n° 1/leccion.json`.

- No llevan `regla`, `tabla`, `modulos`, `pares`, `alertas` ni `tachados`. En su lugar:
- **`repaso`**: una entrada por lección de la parte, con `leccion` (número), `clave` (la idea que hay que recordar), `fr`, `es` y `nota`. La página enlaza cada lección.
- **`libro`**: los juegos de la récréation. Los textos con derechos de autor (humoristas, canciones) no se copian: unas pocas pistas breves, como en cualquier ejercicio del libro.
- **`test`**: `pagina`, `puntos` y `ejercicio`, de tipo `frases`, con un ítem por punto. Cada ítem lleva `leccion`, la que hay que repasar si falla; al corregir, la página da la nota y enlaza esas lecciones. `grupo` pone un título encima del ítem («Question 1 (6 points)»).
- **`graduados`**: repaso propio que mezcle todas las lecciones: elegir entre dos opciones, un relato y una redacción.

**`lectura`** es un tipo de ejercicio sin huecos, para textos de dominio público (autor muerto hace más de 70 años): `fr` (`\n` entre versos, `\n\n` entre estrofas), `es`, `fuente` y `nota` (lista de observaciones que enlazan el texto con las lecciones).

## Recursos

Opcional, cuando existan la infografía o el Blueprint en la carpeta de la página:

```json
"recursos": [
  { "archivo": "infographie.png", "titulo": "Infographie : …", "descripcion": "…" },
  { "archivo": "blueprint.pdf", "titulo": "Fiche synthèse : …", "descripcion": "…" }
]
```
