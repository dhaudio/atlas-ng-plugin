# PROMAX ATLAS para SoundBase

Plugin de SoundBase que convierte un analizador **PROMAX ATLAS NG** en un
analizador de espectro en vivo: el espectro que mide el ATLAS pasa a ser la
traza del gráfico y del waterfall de **Live Scan** en SoundBase.

Basado en el plugin de PROMAX
[atlas-sounbase-plugin](https://github.com/Promax-Test-Measurement/atlas-sounbase-plugin)
y en [soundbase-plugin-template](https://github.com/soundbase-lab/soundbase-plugin-template).

> **Estado: conexión, identificación y cambio de banda probados con un ATLAS NG
> real por cable directo; pendiente de probar Live Scan completo con la
> versión 0.1.8.** Lista de firmware validado: **4.5.4** y **4.5.6**. Con otra
> versión, el plugin conecta igualmente y lo avisa en el log.

## Cómo funciona

El ATLAS tiene un control remoto por red (**IP CTRL**) que acepta comandos
JSON por TCP, en el puerto **2222**. El plugin se conecta a ese puerto y:

1. **identifica el equipo** (fabricante, familia ATLAS, modelo, número de serie
   y firmware) antes de enviarle nada;
2. **pone el ATLAS en modo analizador de espectro** y en **dBm** si hace falta;
3. **aplica la banda elegida en SoundBase** como frecuencia central y span, y
   comprueba que el ATLAS la ha aplicado antes de publicar trazas;
4. **lee las trazas en continuo** por una conexión abierta y las publica en
   Live Scan;
5. si la red se corta, **se reconecta solo** durante unos 30 segundos y
   comprueba que vuelve a ser el mismo ATLAS (mismo número de serie) antes de
   seguir.

## Antes de empezar

- **El ATLAS y el ordenador en la misma subred.** Lo más fiable es un cable
  directo con IP fija en los dos:

  | Equipo | IP | Máscara | Router |
  | --- | --- | --- | --- |
  | ATLAS (*Ajustes → Red*, DHCP desactivado) | `192.168.0.10` | `255.255.255.0` | `192.168.0.1` |
  | Adaptador Ethernet del ordenador | `192.168.0.69` | `255.255.255.0` | vacío |

- **Reinicia el ATLAS después de cambiarle la IP.** Guarda la dirección nueva
  pero no la aplica hasta reiniciar.
- **Si el ordenador usa también Wi-Fi**, deja el cable en una subred distinta
  de la del Wi-Fi (por ejemplo, cable en `192.168.0.x` y Wi-Fi en
  `192.168.1.x`). Si coinciden, el ordenador puede mandar el tráfico del ATLAS
  por el Wi-Fi.
- **En macOS**, permite SoundBase en *Ajustes del Sistema → Privacidad y
  seguridad → Red local*.
- **Comprueba la conexión** antes de abrir SoundBase. Las dos órdenes tienen
  que responder:

  ```sh
  ping -c 5 192.168.0.10
  nc -vz 192.168.0.10 2222
  ```

  En Windows (PowerShell): `ping 192.168.0.10` y
  `Test-NetConnection 192.168.0.10 -Port 2222`.

## Usarlo en SoundBase

1. Instala **PROMAX ATLAS** desde el SoundBase Lab.
2. En un proyecto de **Coord**, abre el gráfico y pulsa el engranaje de
   **live scan**.
3. En *Select a device*, elige el ATLAS detectado o añade **PROMAX ATLAS** con
   su **IP** (puerto **2222**).
   Para que aparezca solo en la lista, escribe su IP en **Device IP addresses**,
   en los ajustes del plugin (varias, separadas por comas; `IP:puerto` si usa
   otro puerto).
4. Elige la banda y el modo de barrido, **Save** y **Live**.

En los controles del live scan aparecen:

- **Sweep mode**:
  - **Fast** (por defecto) lee la banda entera de una vez, por una conexión
    abierta, y publica cada traza nueva.
  - **High resolution** divide la banda en hasta 8 segmentos más estrechos y
    publica la traza cuando los ha leído todos. Más detalle, pero más lento.
- **Target segment width**: ancho de cada segmento en High resolution (40 MHz
  por defecto). Con bandas muy anchas el plugin puede usar segmentos más
  anchos para no pasar de 8; el estado del equipo muestra los que usa.
- **Input attenuation**: los pasos de atenuación que ofrece el ATLAS. Cada
  cambio se comprueba en el equipo. Si el ATLAS está en automático, aparece
  **Auto (instrument)**.
- **Antenna/cable profile**: los perfiles de compensación del ATLAS con la
  entrada a 75 Ω. En algunos firmware hay que aplicarlo en el propio equipo.

## Limitaciones

- **Mientras Live Scan está en marcha en modo Fast**, si cambias la banda en el
  ATLAS, el plugin vuelve a poner la de SoundBase. Con Live Scan parado puedes
  tocar el ATLAS libremente.
- **Al parar un barrido High resolution**, el plugin deja en el ATLAS la banda
  completa elegida. El ATLAS se queda en modo analizador y en dBm.
- **Si se corta la red**, el plugin muestra **Reconnecting** y reintenta unos
  30 segundos; la traza del gráfico es la última recibida. Si no vuelve,
  arranca Live Scan de nuevo cuando el ATLAS responda.
- **El ATLAS barre como máximo 250 MHz de una vez** (en el equipo probado).
  Si pides una banda más ancha, el plugin la divide en segmentos de 250 MHz
  como mucho, también en modo Fast, y el estado del equipo indica cuántos usa.
  Cada segmento tiene 1280 puntos; cuantos más segmentos, más lento cada
  barrido completo.
- **La RBW y el número de puntos los decide el ATLAS.** No se pueden cambiar
  por red: la RBW se ajusta en el propio equipo y cada traza trae 1280 puntos.
- **La banda se envía como frecuencia central y span.** Con inicio y fin
  (`SPAN_SSF`), un ATLAS NG responde "OK" pero deja otra banda; por eso las
  versiones anteriores a la 0.1.8 fallaban con *did not confirm the frequency
  band change*.

## Problemas frecuentes

| Mensaje o síntoma | Qué revisar |
| --- | --- |
| `EHOSTDOWN`, `EHOSTUNREACH` | El ordenador no encuentra el ATLAS en la red. Comprueba que están en la misma subred y que el ATLAS se reinició tras cambiar la IP. Sigue [Antes de empezar](#antes-de-empezar). |
| `Timed out waiting for a reply to EQUIPMENT` | Se ve el equipo pero no contesta en el puerto 2222. Comprueba con `nc -vz <IP> 2222` y que **IP CTRL** está activo en el ATLAS. |
| `The ATLAS did not apply the requested band` | El mensaje dice la banda pedida y la que tiene el ATLAS. Comprueba que está dentro del rango del equipo y cierra los menús abiertos en el ATLAS. |
| El ATLAS no aparece en *Select a device* | Revisa su IP y puerto en **Device IP addresses**. Solo aparece si se identifica como PROMAX ATLAS. |
| Solo se ve parte de la banda | Actualiza a la 0.1.9 o posterior. Las versiones anteriores dibujaban solo los 250 MHz centrales cuando la banda era más ancha. |
| Va lento | Usa **Fast**, o segmentos más anchos en **High resolution**. Revisa la RBW en el ATLAS. |
| Traza plana o más baja de lo normal | Revisa la antena o el cable, la atenuación y el perfil de compensación. |
| Aviso de firmware en el log | La versión no está en la lista validada. Comprueba si Live Scan funciona e indica el firmware si informas de un problema. |

Para informar de un problema, abre un
[issue](https://github.com/dhaudio/atlas-ng-plugin/issues) con la versión del
plugin y de SoundBase, el sistema operativo, el modelo y firmware del ATLAS, el
modo de barrido y las líneas de *Settings → Plugins → PROMAX ATLAS → Logs*.
Para la configuración del equipo, consulta el
[manual del ATLAS NG](https://www.promax.es/downloads/manuals/English/atlas.pdf).

## Probarlo con tu ATLAS

Sin SoundBase, desde un terminal (cambia la IP por la de tu ATLAS):

```sh
# identificación
printf '[{"get":{"EQUIPMENT":null}}]\r\n' | nc -w 3 192.168.0.10 2222
# banda actual
printf '[{"get":{"SPECTRUM":null}}]\r\n' | nc -w 3 192.168.0.10 2222
```

La primera devuelve `PROMAX`, el modelo y el número de serie; la segunda, la
banda en `SPAN_SSF` (inicio/fin) y `SPAN_CFS` (centro/span).

## Probarlo sin el equipo

```sh
npm ci
npm test         # protocolo, identificación, espectro y segmentos, con un ATLAS falso
npm run smoke    # arranca el plugin con el shell real de SoundBase y barre contra el ATLAS falso
```

El ATLAS falso (`test/fixtures/mock-atlas.mjs`) contesta por TCP como uno real,
incluido el comportamiento de `SPAN_SSF` del ATLAS NG.

## Publicar una versión

Desde la pestaña **Actions → Release → Run workflow**, con `bump` en `patch`
(o una `version` exacta): sube la versión, ejecuta las pruebas, genera el ZIP,
lo comprueba y publica la release. También vale con un tag:

```sh
npm run bump 0.1.9      # cambia la versión en los tres archivos
git commit -am "release: v0.1.9"
git tag v0.1.9 && git push origin main v0.1.9
```

Después, en el Lab: *my lab → submissions → update release → v0.1.9*.
[DEVELOPMENT.md](DEVELOPMENT.md) tiene los detalles para mantenerlo.

## Estructura

```
main.js                         arranque del plugin (shell de SoundBase)
soundbase-plugin.json           identidad, producto y campos de configuración
src/atlas/protocol.ts           comandos JSON por TCP al ATLAS
src/atlas/identify.ts           identificación y firmware
src/atlas/spectrum.ts           modo analizador, banda y lectura de trazas
src/atlas/segmented.ts          barrido High resolution por segmentos
src/atlas/attenuation.ts        atenuación de entrada
src/atlas/rf-compensation.ts    perfiles de compensación (75 Ω)
src/soundbase/discover.ts       descubrimiento por IP
src/soundbase/soundbase-adapter.ts   el analizador para SoundBase
test/fixtures/mock-atlas.mjs    ATLAS falso para las pruebas
scripts/package-desktop.py      genera el ZIP de la release
scripts/check-release-zip.mjs   comprueba el ZIP con las reglas del Lab
scripts/bump-version.mjs        cambia la versión
```

## Licencia

Copyright PROMAX Test & Measurement. Todos los derechos reservados. Puedes
instalar y usar versiones sin modificar con SoundBase Desktop. Consulta
[LICENSE](LICENSE).
