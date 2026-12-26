# Métricas de aprendizaje (memorización)

Objetivo: que el alumno recuerde el día del examen el máximo de lo que más cae, con el menor tiempo de estudio.
Consulta lista para ejecutar: [`metricas_aprendizaje.sql`](metricas_aprendizaje.sql) (solo lectura, agregados por semana, sin datos personales, sin cuentas de prueba).

## Qué se registra ya (comprobado en producción el 26/12/2026)
- `concept_events`: cada ficha leída, tarjeta de recuerdo y pregunta de comprobación, con acierto, confianza, nota FSRS, **tiempo activo** (`response_ms`, solo con la pestaña visible, máx. 2 min) y **recuerdo previsto** antes de responder (`r_before`).
- `study_sessions`: inicio y fin de cada sesión.
- `_exam_coverage(usuario)`: «Examen cubierto» (preguntas de 50 que el alumno ya sabe, migraciones 66-67).
- No hace falta tabla nueva para las tres métricas principales.

## Métricas y objetivos

| Métrica | Definición | Objetivo piloto |
|---|---|---|
| **Recuerdo a 7 días** | % de preguntas de comprobación acertadas cuando el concepto se vio por última vez hace 5-10 días | ≥ 85 % |
| **Recuerdo a 30 días** | Lo mismo a 21-45 días | ≥ 80 % |
| **Calibración** | Recuerdo previsto por FSRS frente al real en esas mismas preguntas | diferencia ≤ 10 puntos |
| **Aciertos por minuto** | Aciertos en preguntas de comprobación ÷ minutos activos respondiendo (solo respuestas con tiempo medido; las de más de 120 s activos no cuentan en ninguno de los dos) | subir semana a semana |
| **Examen cubierto** | Mediana entre alumnos de preguntas de 50 que ya saben | +1 pregunta por semana de estudio regular |
| Primera pregunta tras ficha | % de acierto en la primera pregunta de un concepto leído en la última hora | 70-85 % (más alto = demasiado fácil; más bajo = la ficha no se lee) |
| Tiempo en ficha nueva | Mediana de segundos en una ficha | ≥ 5 s (una ficha media tiene 135 caracteres) |
| Sesiones terminadas | % de sesiones por conceptos empezadas que se terminan | ≥ 70 % |

Por qué estas: el recuerdo a 7 y 30 días mide lo que importa (memoria que dura); los aciertos por minuto, la eficiencia; el examen cubierto, el avance hacia la nota. Las tres últimas son diagnósticas: explican por qué se mueven las primeras.

## Línea base
Las cifras reales (agregadas) se guardan fuera del repositorio, en la carpeta privada del proyecto: el repositorio es público y no lleva datos de alumnos.

## Cómo usarlas
Cada lunes, ejecutar la consulta y mirar la última semana completa. Si el recuerdo a 7 días cae por debajo del objetivo con más de 30 respuestas, revisar primero la calibración (si FSRS prevé mucho más de lo real, se espacia de más) y después el tiempo en ficha.
