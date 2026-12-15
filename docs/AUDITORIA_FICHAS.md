# Auditoría editorial automática de las fichas

Generado con `npm run auditar:fichas` (scripts/auditar-fichas.ts). **No editar a mano.**

Reglas (src/data/recallAudit.ts): campos obligatorios (id, concepto, respuesta, fuente y localización), ids únicos en todo el registro, sin conceptos repetidos, enlaces solo de dominios oficiales, y los mazos sin enlace deben estar declarados.

**Versión** = huella sha256 (16 caracteres) del contenido del mazo. Si cambia una ficha de un mazo **revisado**, el test `recallAudit.test.ts` falla hasta que se regenere este informe. Así cada cambio en contenido publicado queda visible en el diff y hay que revisarlo.

Problemas detectados: **0**.

| Mazo | Revisión | Fichas | Con enlace oficial | Problemas | Versión | Nota |
|---|---|---:|---:|---:|---|---|
| tema1 | revisado | 129 | 100 % | 0 | `685c7d6dbcf833da` |  |
| tema2 | revisado | 121 | 100 % | 0 | `026de90d662228de` |  |
| tema3 | revisado | 66 | 100 % | 0 | `c4552f857057dbfc` |  |
| tema4 | revisado | 28 | 100 % | 0 | `6e84da2108610bb2` |  |
| tema5 | revisado | 28 | 100 % | 0 | `eb04aba40f83c72a` |  |
| tema6 | revisado | 94 | 100 % | 0 | `4fd29b1f6e6f146b` |  |
| tema7 | revisado | 64 | 100 % | 0 | `2bd953ad56a2fdc3` |  |
| tema8 | revisado | 25 | 100 % | 0 | `12dfc9e8e3c283b3` |  |
| tema8-lote02 | revisado | 80 | 100 % | 0 | `e0b86421dcbd2b88` |  |
| tema9 | revisado | 84 | 100 % | 0 | `a3dab5375b88ffba` |  |
| tema10 | revisado | 34 | 100 % | 0 | `f52036b2833262cf` |  |
| tema10-lote02 | revisado | 13 | 100 % | 0 | `4dbd481541494ac3` |  |
| tema11 | revisado | 57 | 100 % | 0 | `bef6284e825ec84a` |  |
| tema12 | revisado | 21 | 100 % | 0 | `6cdecd270c4079b5` |  |
| tema12-lote02 | revisado | 23 | 100 % | 0 | `31dec5e0b9c093a4` |  |
| tema13 | revisado | 25 | 100 % | 0 | `876e7cc074a4b819` |  |
| tema13-lote02 | revisado | 47 | 100 % | 0 | `fb997e1f468503d0` |  |
| tema14 | revisado | 24 | 100 % | 0 | `21120d7cc971c334` |  |
| tema14-lote02 | revisado | 88 | 100 % | 0 | `b6f27d6068d2ed5e` |  |
| tema15 | revisado | 92 | 100 % | 0 | `17289f984caed4f2` |  |
| tema16 | revisado | 48 | 0 % | 0 | `6e058207cb7dd087` | sin enlace público |
| tema16-lote02 | revisado | 21 | 100 % | 0 | `dc82c612be1668e9` |  |
| tema17 | revisado | 14 | 100 % | 0 | `412a879010d41acc` |  |
| tema17-lote02 | revisado | 203 | 100 % | 0 | `f89f0c2a65766c80` |  |
| tema18 | revisado | 87 | 100 % | 0 | `d0858e7ce2e61f8b` |  |
| tema18-lote02 | revisado | 66 | 100 % | 0 | `05288c975b0d43c0` |  |
| tema20 | revisado | 24 | 100 % | 0 | `0b4c4913afacc656` |  |
| tema20-lote02 | revisado | 90 | 100 % | 0 | `1be92ef5d8802004` |  |
| tema21 | revisado | 42 | 100 % | 0 | `0d98869be8aec3c7` |  |
| tema21-lote02 | revisado | 73 | 100 % | 0 | `570e6f672012c4b3` |  |
| tema22 | revisado | 33 | 100 % | 0 | `4a7fbc8f71edcd76` |  |
| tema22-lote02 | revisado | 27 | 100 % | 0 | `5c1bd829625cfc84` |  |
| tema23 | revisado | 21 | 100 % | 0 | `4c6f711686cc4600` |  |
| tema23-lote02 | revisado | 23 | 100 % | 0 | `e103c613e915b985` |  |
| tema24 | revisado | 19 | 100 % | 0 | `664efe61a3312d95` |  |
| tema24-lote02 | revisado | 81 | 100 % | 0 | `47773fbe1ca87fd9` |  |
| tema25 | revisado | 47 | 100 % | 0 | `274647248a13635e` |  |
| tema25-lote02 | pendiente | 68 | 100 % | 0 | `4ede0836f0c9eeea` |  |
| tema25-lote03 | revisado | 52 | 100 % | 0 | `d7ac0064a558e1b1` |  |
| tema26 | revisado | 60 | 100 % | 0 | `3b47c30a9a7bd1e3` |  |
| tema27 | revisado | 22 | 100 % | 0 | `9c69d2a21da029c6` |  |
| tema27-lote02 | revisado | 30 | 100 % | 0 | `bae9f0f2535c226d` |  |
| tema28 | revisado | 29 | 100 % | 0 | `e559867e765bc635` |  |
| tema28-lote02 | revisado | 74 | 100 % | 0 | `b3bfdb127ded0df4` |  |
| tema29 | revisado | 81 | 100 % | 0 | `538f7dd425a9125c` |  |
| tema30 | revisado | 87 | 100 % | 0 | `30ee8e6e235730f1` |  |
| tema31 | revisado | 83 | 100 % | 0 | `8ec0f4305c1c067e` |  |
| tema32 | revisado | 91 | 100 % | 0 | `3bfb92cf5edc7674` |  |
| tema33 | revisado | 67 | 100 % | 0 | `a2cb9f71d99bcdfd` |  |
| tema33-lote02 | revisado | 30 | 100 % | 0 | `77e12ce543806e65` |  |
| tema34-lote01 | revisado | 58 | 100 % | 0 | `76aba034b055485a` |  |
| tema34-lote02 | revisado | 39 | 100 % | 0 | `68e2bb75aee5d96b` |  |
| tema34-lote03 | revisado | 35 | 100 % | 0 | `4dcbf919cfd72248` |  |
| tema35 | revisado | 150 | 0 % | 0 | `c617a5e07121a39c` | sin enlace público |
| tema36-lote01 | revisado | 78 | 0 % | 0 | `04f5dd8c7594fdf6` | sin enlace público |
| tema36-lote02 | revisado | 80 | 0 % | 0 | `ff4503d4d19f3a0d` | sin enlace público |
| tema36-lote03 | revisado | 80 | 0 % | 0 | `c8ed72a0d163e3a0` | sin enlace público |
| tema36-lote04 | revisado | 78 | 0 % | 0 | `038d23043505f314` | sin enlace público |
| tema36-lote05 | revisado | 50 | 0 % | 0 | `3d78a6518fc0e294` | sin enlace público |
| tema36-lote06 | revisado | 55 | 0 % | 0 | `dec31a096fd4be45` | sin enlace público |
| tema36-lote07 | revisado | 55 | 0 % | 0 | `48129d076a0c25a4` | sin enlace público |
| tema36-lote08 | revisado | 55 | 0 % | 0 | `f6a303626f601434` | sin enlace público |
| tema37 | revisado | 37 | 100 % | 0 | `52760234c15c455b` |  |
| tema38 | revisado | 198 | 0 % | 0 | `b6cea1fdfc24ec97` | sin enlace público |
| tema39 | revisado | 149 | 0 % | 0 | `968a1cd93a6f265f` | sin enlace público |
| tema40 | revisado | 213 | 0 % | 0 | `841cf5d962ed36ce` | sin enlace público |

## Supuestos prácticos

Reglas (src/data/supuestos/supuestosAudit.ts): enunciado, temas de la parte específica (8-40), autoría «original», y en cada pregunta explicación, localización y fuente con enlace oficial (o educativo público admitido solo para fórmulas de física e hidráulica general sin fuente oficial: openstax.org, riunet.upv.es, recursos.edu.xunta.gal); test con 4 opciones distintas y una correcta; cálculo con fórmula y pasos cuya operación se recalcula y coincide con el resultado. Revisión por id en src/data/recallReview.ts (pendiente si no figura).

Problemas detectados: **0**.

| Supuesto | Revisión | Temas | Preguntas | De cálculo | Problemas | Versión |
|---|---|---|---:|---:|---:|---|
| supuesto-t21-ve-01 | revisado | T21 | 7 | 0 | 0 | `851ed87acc851cf1` |
| supuesto-t32-vivienda-01 | revisado | T32, T13 | 9 | 0 | 0 | `133f6044b47e5ac1` |
| supuesto-t33-agua-01 | revisado | T33 | 8 | 3 | 0 | `eb344ecc431002a9` |
| supuesto-t9-hidrostatica-01 | revisado | T9 | 6 | 4 | 0 | `3882290a537df0b2` |
| supuesto-t9-pascal-arquimedes-01 | revisado | T9 | 6 | 4 | 0 | `b6f4211c4bb85901` |
| supuesto-t9-caudal-01 | revisado | T9 | 5 | 3 | 0 | `a24b3409c042541c` |
| supuesto-t9-bernoulli-perdidas-01 | revisado | T9 | 7 | 4 | 0 | `f0846476ad9a748d` |
| supuesto-t9-descarga-chorro-01 | revisado | T9 | 5 | 3 | 0 | `1edbdd6869806cee` |
| supuesto-t9-bombeo-01 | revisado | T9 | 6 | 3 | 0 | `34bfeac4aad399e5` |
| supuesto-t22-poleas-01 | revisado | T22 | 6 | 3 | 0 | `65f29bf0193c6751` |
