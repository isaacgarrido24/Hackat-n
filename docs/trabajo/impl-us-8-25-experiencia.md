# Implementación us-8-25-experiencia (capa web)

Tocado: apps/web/src/{Paso.tsx (nuevo), App.tsx, Estaciones.tsx, Vehiculos.tsx, styles.css}; tasks.md marcadas.
Sin commit ni push, sin dependencias nuevas.

## Resultado
- `npm run build`: verde.
- Web: 17 de 18 en verde (14 existentes + 3 nuevos). Falla `[US-8] Resumen de la flota`.
- API: 300 tests verdes.

## Bloqueo: test
El test espera «59 bicis» y «20 patinetes», pero la suma del fetch simulado (ESTACIONES) es 43 bicis y 16 patinetes
(bicis 10+8+0+6+7+5+3+4; patinetes 4+3+0+2+3+2+0+2). La app muestra `43 bicis · 16 patinetes · 8 estaciones`,
que es lo que dice el diseño (suma de bicisDisponibles/patinetesDisponibles). Spec y test usan cifras
que no salen del fixture. Hay que corregir spec y test (43 y 16) o el fixture.
