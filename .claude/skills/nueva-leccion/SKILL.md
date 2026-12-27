---
name: nueva-leccion
description: Crea una lección completa del portal Grammaire Progressive (nivel Perfectionnement, para hispanohablantes) a partir del PDF de la lección del libro, adjunto o guardado en el Google Drive del usuario - explicación en español, ejercicios con solucionario, página HTML interactiva, Markdown, tarjeta del portal y pull request. Úsala siempre que el usuario adjunte o mencione el PDF de una lección ("adjunto la clase 4", "aquí va la siguiente", "haz la lección 12"), pida generar, rehacer o corregir una lección de este repositorio, o entregue la infografía o el Blueprint de una lección ya creada, aunque no nombre la skill.
---

# Nueva lección

Conviertes el PDF de una lección del libro en una página publicada. Tú escribes **un solo archivo de contenido**, `leccion.json`; los scripts generan todo lo demás. Lo difícil no es la página, sino leer bien el libro y escribir francés y español correctos: dedica ahí el esfuerzo.

Habla con el usuario en español, sin tecnicismos.

## Reglas que no se negocian

- **Ni el PDF del libro ni el del solucionario entran en el repositorio.** Es público, y ambos tienen derechos de autor. Léelos donde estén adjuntos y guarda las imágenes de trabajo fuera del repositorio.
- **No transcribas los ejercicios del libro.** Por cada hueco escribe una pista breve, la solución y su porqué; el alumno trabaja con el libro abierto. Explica la teoría con tus palabras y con ejemplos propios.
- **Lo tachado en el libro es un error.** El texto extraído de un PDF pierde los tachados y ya ocurrió que una forma tachada se enseñó como correcta. Por eso se miran las páginas como imagen.
- **No fusiones el pull request.** El usuario revisa y publica.

## Proceso

Con varias lecciones, termina una (pasos 1 a 6, con su propio commit) antes de empezar la siguiente.

### 1. Leer el libro

**Dónde están los PDF.** Usa el que el usuario adjunte. Si solo da un número o un título («haz la lección 7»), búscalo en su Google Drive, con las herramientas del conector (`search_files`, `download_file_content`):

1. Localiza la carpeta privada `Grammaire_Progressive_Perfectionnement_por_Temas` por su título.
2. Dentro de ella (`parentId`), las lecciones 1 a 80 empiezan por su número con dos cifras: `07 - JOINDRE, …`. Las récréations y los tests están en una subcarpeta, con numeración propia: no los confundas.
3. Descarga el PDF y comprueba que su número y su título son los pedidos. El conector no descarga archivos de más de 10 MB.

Si no hay conector o falta el archivo, pide al usuario que lo adjunte. No escribas en el repositorio enlaces ni identificadores de su Drive, y no cambies nada allí.

```bash
pdftoppm -r 130 -png "<PDF de la lección>" "<carpeta temporal>/p"
```

Abre **cada página como imagen**. Usa `pdftotext -layout` solo para copiar palabras sin erratas. Anota:

- cada regla, excepción y nota del margen (incluida la fonética);
- cada forma tachada y qué la sustituye;
- la consigna exacta de cada ejercicio: qué palabras permite y si hay un ejemplo resuelto.

Si algo no se lee, dilo; no lo inventes.

**El solucionario.** El usuario tiene el oficial (*Corrigés*, 84 páginas escaneadas, sin texto que se pueda extraer). Búscalo entre los adjuntos de la conversación y, si no, en la misma carpeta de Drive: `Corriges_Perfectionnement_ligero.pdf` (el original de 17 MB, también guardado allí, supera el límite de descarga). En su Drive hay solucionarios de otros niveles: solo sirve el de Perfectionnement. Si no lo encuentras, pídeselo una vez; si no lo tiene a mano, sigue sin él y deduce las respuestas. Va ordenado por la página de los ejercicios («EXERCICES – page 21»): convierte unas pocas páginas en imagen, localiza ese título y léelas. Incluye también las récréations y los tests. Úsalo en el paso 4, no antes: así tus respuestas y las suyas se comprueban entre sí.

### 2. Situar la lección

```bash
python3 .claude/skills/nueva-leccion/scripts/generar.py --ruta 4
```

Acepta el número del libro (1 a 85) o el id (`a-04`). Compara el título y la página con el PDF. Si no coinciden, manda el libro: corrige `js/temas-data.js` y `docs/temas.md`, y cuéntaselo al usuario. La récréation y el sondage-test que cierran cada parte forman una sola página, el «bilan» (`--ruta a-rec-1`, `b-rec-2`…). No tienen teoría: sigue el apartado [Bilans](references/contenido.md#bilans). Sus PDF están en la subcarpeta de extras del Drive.

### 3. Escribir el contenido

Lee [references/contenido.md](references/contenido.md): explica cada campo y los criterios de calidad. Como modelo, abre `Materiales/1. Le lieu/3. DEVANT, DERRIÈRE, EN HAUT, EN BAS/leccion.json`. Imita su nivel de detalle y su tono, no su estructura: el número de módulos, filas o alertas depende de lo que enseñe la lección.

Guarda el archivo en la ruta `json` que mostró el paso 2.

### 4. Revisar como si lo hubiera escrito otra persona

Los scripts detectan fallos de forma, no de lengua. Relee el archivo entero con las páginas del libro delante:

1. Lee cada frase con el hueco ya resuelto. ¿La diría un francófono? ¿Concuerda, contrae y elide bien?
2. En cada hueco, prueba **todas** las palabras que permite la consigna. Si otra también es correcta, acéptala o cambia la frase para que solo quepa una.
3. Comprueba que cada regla y cada tachado del libro aparece en la lección y que nada los contradice.
4. Comprueba que cada traducción dice lo mismo que el francés y suena natural.

5. Con el solucionario, compara hueco por hueco:
   - Lee cada respuesta junto a la pregunta del libro: hay pequeñas diferencias entre ediciones (en la página 13 responde *en photo* donde el libro pregunta por *Internet*). Si la pregunta no es la misma, manda el libro.
   - Acepta todas las variantes que da. La primera de tu lista, la que se muestra y se escucha, debe ser una de las suyas.
   - Si tu respuesta no está en él, busca por qué. Consérvala solo si es correcta y respeta la regla de la lección.
   - Es para consultar: no copies sus textos de ejemplo. Los porqués y los modelos de redacción son tuyos.

Corrige lo que encuentres antes de seguir.

### 5. Generar y probar

```bash
python3 .claude/skills/nueva-leccion/scripts/generar.py "<ruta de leccion.json>"
```

```bash
node .claude/skills/nueva-leccion/scripts/probar.js 4 "<carpeta temporal>/capturas"
```

Para un bilan, usa su id: `probar.js a-rec-1 …`.

- `generar.py` valida el contenido y escribe la página, el Markdown, la tarjeta del portal, el README del capítulo y los enlaces de las lecciones vecinas. Un `ERROR` detiene todo; un `AVISO` pide que lo compruebes tú.
- `probar.js` abre la lección en un navegador. **Mira las capturas**: ninguna prueba automática ve si algo queda feo.
- Las lecciones se abren en modo claro; el oscuro se activa con el botón de arriba. Así lo quiere el usuario.
- Corrige siempre en `leccion.json` y vuelve a generar. No edites a mano el HTML ni el Markdown: el siguiente cambio los sobrescribe.
- Si el fallo está en un script, en la plantilla (`assets/plantilla.html`), en `css/lecon.css` o en `js/lecon.js`, arréglalo allí y vuelve a probar también una lección anterior, porque todas lo comparten. `js/lecon-commun.js` (tildes y botón flotante) sirve también a las lecciones 1 y 2, que por lo demás llevan sus estilos dentro y no se generan así.

### 6. Entregar

1. Revisa `git status`: no debe haber ningún PDF del libro o del solucionario ni archivos temporales.
2. Commit: `feat(cours): ajout de la leçon 04 ENTRE et PARMI, PRÈS et PROCHE`.
3. Sube la rama de trabajo. Si ya tiene un pull request abierto, la lección se suma a él: actualiza su descripción. Si no, abre uno.
4. Resume al usuario, en pocas líneas: qué incluye, si las soluciones del libro están comprobadas con el solucionario o son deducidas, en qué te apartas de él, qué dudas quedan y qué debe revisar. El audio solo se puede confirmar con una voz real, en su navegador.

## Añadir una infografía o un Blueprint

Las lecciones no los llevan por defecto: el usuario retiró los de la 1 y la 2. Solo si te entrega uno para publicarlo:

1. Ábrelos y revísalos contra la lección: suelen traer erratas en francés o dar por buena una forma tachada. Si hay errores, enumerarlos es más útil que publicarlos.
2. Cópialos en la carpeta de la página, con un nombre sin espacios ni tildes.
3. Decláralos en `recursos` dentro de `leccion.json` y repite los pasos 5 y 6.
