# Tests US-37 (en rojo)
Fichero: apps/api/src/routes/bonos.test.ts (12 tests, todos fallan con 404: la ruta no existe).
- CA1 -> "CA1 contratar un bono empezando hoy"; "CA1 ... queda guardado"; forma inválida (2 tests)
- CA2 -> "CA2 desde anterior a hoy"; "fecha antes que solapamiento"
- CA3 -> "CA3 bono solapado"
- CA4 -> "CA4 justo después del anterior"
- CA5 -> "CA5 solo el titular"; "forma antes que titular"; "titular antes que fecha"; "sin cabecera"
