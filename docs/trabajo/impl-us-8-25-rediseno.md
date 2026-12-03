# Implementación us-8-25-rediseno (capa web)

Tocado: apps/web/src/{App,Estaciones,Vehiculos,FichaVehiculo}.tsx y styles.css. api.ts y mensajes.ts sin cambios.

- Cabecera con «Hola, {nombre de pila}» y select «Usuario» discreto con marca «demo» (aria-hidden).
- Tarjetas de estación (título, chip de semáforo con icono y texto, cifras, barra de ocupación progressbar capacidad-docksLibres/capacidad, «Docks libres N») y de vehículo (id como botón, barra de batería, chip «batería baja»).
- Filtros en una barra común; ficha como panel sobre superposición (bottom sheet en móvil), con «Cerrar», «Desbloquear» primario y «Reservar 10 min» secundario.
- Carga y lista vacía en castellano. Destino común: resaltado 1,8 s de tarjeta de vehículo y de estación tras una acción.
- CSS propio con variables (--color-ok/aviso/alerta, escala --e1..--e4), rejilla minmax(260px,1fr), objetivos táctiles de 44 px, foco visible, reduced-motion.

## Resultados
- `npm test`: web 2 ficheros, 14 tests en verde (9 previos + 5 nuevos); total 28 ficheros, 253 tests en verde.
- `npm run build`: web (tsc + vite) y api OK.
- Pendiente: comprobación visual manual en `npm run dev` (no realizada por el agente; contraste AA elegido por diseño, no medido con herramienta).
- Desviaciones: ninguna.
