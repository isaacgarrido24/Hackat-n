# Glosario de BiciCampus

> Fuente: `docs/epicas/E0.md`. Los nombres y códigos se usan TAL CUAL. Verificad esta copia contra la épica descargada.

## Roles
- USUARIO: comunidad UPV; consulta estaciones, reserva, desbloquea y devuelve, contrata bono y reporta incidencias.
- OPERARIO: personal de mantenimiento; atiende la cola de incidencias.
- GESTOR: personal de campus; panel de indicadores de la flota.

## Usuarios semilla
- u1 Laia Ferrer (USUARIO, sin bono) · u2 Marc Soler (USUARIO, BONO_PLUS 15-nov a 14-dic-2026) · u3 Nerea Climent (USUARIO, BONO_BASICO 1 a 30-nov-2026, dos préstamos excedidos el 2 y el 20 de noviembre) · u4 Pau Gisbert (OPERARIO) · u5 Joan Martí (GESTOR)

## Términos
- Estación: punto fijo de recogida y devolución con docks limitados. Dock: plaza; libre = sin vehículo.
- Vehículo: BICI (B-001…) o PATINETE (P-001…, con batería). Estados vistos: DISPONIBLE, RESERVADO, EN_USO, AVERIADO.
- Reserva: bloqueo de 10 minutos. Préstamo (viaje): del desbloqueo a la devolución; código legible, p. ej. BC-7K3Q.
- Bono: BASICO o PLUS (E3). Incidencia: avería o problema reportado (E4).

## Convenciones
- Errores de negocio: `{ code, message }` con 409 o 422; los `code` de cada épica son contrato.
- Importes: enteros en céntimos, se muestran en euros con coma decimal. Zona horaria: Europe/Madrid. Reloj inyectable.
- Sin IA en el producto. Sin login (selector de usuario de demo).
