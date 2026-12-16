# Material interno del CPEI servido desde el servidor (fase C, paso 4)

Estado: **exclusión obligatoria del bundle público**. Desde la corrección de #333 no existe una bandera
que permita volver a empaquetar el material interno; el servidor decide el acceso. La carga de las
fichas y la aceptación del cliente real siguen siendo requisitos separados.

## Qué es material interno

| Mazo | Fichas | Fuente | Tratamiento |
|---|---|---|---|
| T38 | 198 | ITF del CPEI (Horario, Vestuario/EPIs, Limpieza de EPIs, Gestión de EPIs colectivos) | entero desde el servidor |
| T39 | 42 de 149 | Manuales de la plataforma SOS (módulo operativo y de personal) | parte SOS desde el servidor |
| T39 | 107 de 149 | Protocolo de movilización, BOP Badajoz n.º 224/2025 (público) | **sigue en el bundle** |
| T40 | 213 | PT01 Conducción y PT03 Amianto | entero desde el servidor |

Restos fuera de los mazos, excluidos también del build público: 6 preguntas de la muestra de invitado
(`src/data/initialDataInterno.ts`: T38 ×2, SOS ×1, T40 ×3; la muestra pasa de 15 a 9) y los pasos de
«Ordena los pasos» (`src/data/procedimientoPasos.ts`, todo ITF/PT03; muestra su aviso de «sin fichas»).
El T37 (BOP n.º 117/2026) es público y no cambia.

## Build de Vite

- `VITE_INTERNAL_DECKS_FROM_SERVER`: obsoleta; se ignora. T38, SOS-T39 y T40 salen siempre del bundle.
- `VITE_PRO_DECKS_FROM_SERVER=true` (existente, fase C completa): todos los mazos Pro desde el servidor;
  el T39 se pide entero (cargar sus 149 fichas). El mazo gratis (`tema1`)
  sigue en local (antes de esta rama, con esta bandera el tema 1 fallaba al cargar).

Rollup elimina los `import()` de los módulos internos en el build predeterminado. Comprobado con
`npm run build && npm run auditar:bundle-interno`: ningún fichero de `dist/` contiene
textos de las ITF, la plataforma SOS, PT01 ni PT03 (solo los títulos de los temas, que están en el
anexo I del BOP 135/2026).

Vitest mantiene los datos locales históricos para pruebas unitarias no relacionadas con seguridad.
Las pruebas específicas de esta separación fijan `VITE_INTERNAL_DECKS_TEST_FIXTURE=false`. Ese
fixture exige a la vez `!import.meta.env.PROD` y `import.meta.env.MODE === 'test'`; un build mantiene
`PROD=true` incluso con `--mode test`, por lo que no puede habilitarlo.

## Cómo carga el cliente

- T38 y T40: `get_recall_deck_cards(p_deck_id)`; el servidor exige sesión y plan `pro` (migraciones 38 y 53).
- T39: une las 107 públicas del bundle con lo que devuelva el servidor para `tema39`, sin duplicados y por
  `orden`. Sin cuenta, sin plan o sin red (y sin copia) el alumno estudia las 107 públicas; no se guarda
  en memoria y se reintenta en la siguiente carga.
- Copia offline: cada respuesta correcta del servidor se guarda en localStorage con la clave
  `mira_mazo_servidor_v1:<mazo>:<userId>`. Solo se usa si la RPC falla y solo para la misma cuenta. Sin
  sesión no se guarda nada. Para estudiar sin conexión hay que haber abierto el mazo una vez con red.

## Qué falta para servirlo a cuentas autorizadas (cada paso de entorno requiere permiso escrito de JM)

1. **Cargar `recall_cards`** en staging y después en producción con el SQL generado fuera del repo
   (453 filas, idempotente, comprueba recuentos y que ningún mazo interno esté en `recall_free_decks`).
   Precondición: migraciones 38, 53 y 54 aplicadas en ese entorno. Las filas nunca van a un repositorio.
2. **Comprobar con una cuenta beta** (staging) que `get_recall_deck_cards` devuelve 198 / 42 / 213.
3. **Desplegar** solo tras revisión final y verificar en el `dist/` publicado que no hay texto interno.
4. **PR posterior** que retire `tema38Recall.ts`, `tema39SosRecall.ts`, `tema40Recall.ts`,
   `initialDataInterno.ts` y los pasos de `procedimientoPasos.ts` del repositorio (y adapte sus tests),
   **y también** `data/tema38/fichas_198.json`, `data/tema40/fichas_213.json` y la parte SOS de
   `data/tema39/fichas_149.json` (QA #333: no estaban en esta lista). Los ids de `OUT_OF_SYLLABUS_CARDS`
   (`CPEI-T38-GES-*`, `CPEI-T39-SPE-*`) siguen en el bundle sin texto: moverlos o quitarlos en esa PR.
   Ojo: retirarlos de `main` no los borra del historial de git.

Comprobación automática (QA #333): el workflow `bundle-interno.yml` construye el artefacto predeterminado y ejecuta
`npm run auditar:bundle-interno`, que busca en `dist/` huellas sha256 de frases de los módulos internos
(`scripts/centinelas-mazos-internos.json`, sin texto) y sus ids. Si cambian las fichas internas:
`npm run auditar:bundle-interno -- --generar`. Informe: `docs/QA_BANDERA_MAZOS_INTERNOS_2026-11-20.md`.

Consecuencias: las personas sin cuenta dejan de ver T38, T40 y la parte SOS del T39 (el
servidor exige sesión); las cuentas `free` del servidor también (exige plan `pro`). Los revisores dejan
de ver fichas que el servidor no tenga marcadas como `revisado`.

Marcha atrás segura: revertir el despliegue completo si hay una regresión. No reintroducir el material
interno en el bundle público como mecanismo de recuperación.
