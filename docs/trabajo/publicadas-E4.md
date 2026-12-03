# Publicación de historias E4 · Incidencias, mantenimiento y panel de flota

Fuente: `docs/trabajo/historias-E4.md` (ESTADO: APROBADO, aprobado por una persona tras la puerta G1). Épica: `docs/epicas/E4.md`.

Se crearon 19 issues nuevos (#52 a #70), uno por historia. Antes de publicar, `gh issue list --label historia --state all` no mostró ningún issue US-41 a US-59. Ninguna historia estaba BLOQUEADA, así que no se omitió ninguna.

## Historias publicadas

| US | Issue | Título | Labels | Enlace |
|---|---|---|---|---|
| US-41 | #52 | [US-41] Reportar una incidencia sobre un vehículo (API) | `historia`, `prioridad:alta`, `estimacion:S`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/52 |
| US-42 | #53 | [US-42] Validar la descripción de la incidencia | `historia`, `prioridad:alta`, `estimacion:S`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/53 |
| US-43 | #54 | [US-43] Rechazar `BATERIA` sobre una bici | `historia`, `prioridad:alta`, `estimacion:S`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/54 |
| US-44 | #55 | [US-44] Impedir incidencias duplicadas sin resolver | `historia`, `prioridad:alta`, `estimacion:S`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/55 |
| US-45 | #56 | [US-45] Limitar a 5 incidencias por usuario y día | `historia`, `prioridad:media`, `estimacion:S`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/56 |
| US-46 | #57 | [US-46] Aplicar la gravedad al estado del vehículo y anular la reserva | `historia`, `prioridad:alta`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/57 |
| US-47 | #58 | [US-47] Dejar `AVERIADO` al devolver el vehículo que se averió en uso | `historia`, `prioridad:alta`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/58 |
| US-48 | #59 | [US-48] No cobrar el viaje cuando el titular reporta una avería grave | `historia`, `prioridad:alta`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/59 |
| US-49 | #60 | [US-49] Consultar la cola de incidencias del operario (API) | `historia`, `prioridad:alta`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/60 |
| US-50 | #61 | [US-50] Cambiar el estado de una incidencia (ciclo de vida) | `historia`, `prioridad:alta`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/61 |
| US-51 | #62 | [US-51] Devolver el vehículo a `DISPONIBLE` al resolver | `historia`, `prioridad:alta`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/62 |
| US-52 | #63 | [US-52] Recargar la batería al resolver una incidencia `BATERIA` | `historia`, `prioridad:media`, `estimacion:S`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/63 |
| US-53 | #64 | [US-53] Panel (API): acceso del gestor y disponibilidad de flota | `historia`, `prioridad:media`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/64 |
| US-54 | #65 | [US-54] Panel (API): viajes de hoy e ingresos de hoy | `historia`, `prioridad:media`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/65 |
| US-55 | #66 | [US-55] Panel (API): incidencias abiertas con desglose | `historia`, `prioridad:media`, `estimacion:S`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/66 |
| US-56 | #67 | [US-56] Panel (API): top 3 estaciones por salidas en 7 días | `historia`, `prioridad:baja`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/67 |
| US-57 | #68 | [US-57] Pantalla de reporte de incidencia | `historia`, `prioridad:media`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/68 |
| US-58 | #69 | [US-58] Pantalla de cola del operario | `historia`, `prioridad:media`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/69 |
| US-59 | #70 | [US-59] Pantalla del panel de flota | `historia`, `prioridad:baja`, `estimacion:M`, `estado:listo` | https://github.com/isaacgarrido24/Hackat-n/issues/70 |

## Historias omitidas

Ninguna: US-41 a US-59 no tenían issue previo y ninguna está BLOQUEADA.

## Labels

Se usaron solo labels ya existentes (usadas en E1 a E3): `historia`, `prioridad:alta|media|baja`, `estimacion:S|M` y `estado:listo`. No se creó ninguna label nueva. Ninguna historia de E4 es `estimacion:L`.
