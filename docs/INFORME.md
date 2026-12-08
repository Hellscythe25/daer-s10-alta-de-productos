# Informe — Lab extra S10: el alta de productos

DAE remoto · semana 10 · en pareja · rama `entrega-v1`

> Las capturas se pegan donde dice **[captura]**. La salida completa de cada `npm run duelo` está en los mensajes de
> los commits y en las tablas de abajo.

## Paso 2 — Antes de ejecutar nada

| Pregunta | Respuesta |
|---|---|
| ¿De dónde salen ahora los productos y a qué dirección se piden? | Ya no están en el código de la página: los pide `Catalogo` con `listarProductos()` a `API_URL` (`src/comun/api-base.js`). Por defecto es la API falsa de `npm run api`, en `http://localhost:8008/api/productos/`. Con `VITE_API_URL` en `.env.local` se puede usar la API de la semana 8 |
| ¿Cómo le llega la llave al formulario y por qué no está en el código? | `App` la guarda en su **estado** (el campo «Llave de la API») y la baja por **props**: `App` → `Catalogo` → `FormularioAlta`. No se escribe en el código porque el repositorio es público: cualquiera la vería y podría dar de alta productos |
| ¿Qué carpeta se usa con cada comando? | `npm run dev` usa `src/alta/alumno/` (la nuestra). `npm run dev:ia` usa `src/alta/ia/` (la de la IA). Lo decide `vite.config.js` con el alias `@alta` |

## Paso 3 — El duelo al empezar

`npm run duelo` → **16 en rojo de 16**: P1 0/6, P2 0/5, P3 0/5. Las pruebas no se modificaron en ningún momento.

## Parte 1 — La carga (pasos 4 a 6)

`TablaProductos`:
- muestra un mensaje si no hay productos;
- usa `key={producto.id}`;
- pone el precio como `S/ 1.80`.

`Catalogo`:
- `useEffect(..., [])` pide la lista **una vez**;
- un `estado` (`"cargando"`, `"listo"` o `"error"`) decide qué se ve;
- `agregar` suma el producto nuevo con `setProductos((previos) => [...previos, nuevo])`.

| Después de… | Resultado de `npm run duelo` |
|---|---|
| Parte 1 | P1 **4 de 6**. Las dos que faltan dependen de las otras partes: «si la API falla» necesita que `listarProductos` lance un error (TODO 12) y «el alta aparece en la tabla» necesita el formulario |

**Paso 5 — Mi `Catalogo` frente al componente de la guía del aula:**

| | Guía del aula | Nuestro `Catalogo` |
|---|---|---|
| Tipo de componente | Clase (`class App extends Component`) | Función |
| Cuándo pide los datos | `componentWillMount` (React avisa que está obsoleto) | `useEffect(() => {...}, [])`, al montar |
| Qué se está mostrando | `recuperado: false/true` | `estado`: `"cargando"`, `"listo"` o `"error"` |
| Si la API está apagada | Se queda en «recuperando datos...» para siempre: el `fetch` no tiene `.catch` | Muestra «No se pudo cargar el catálogo. ¿Está encendida la API?» |

**Paso 6 — Sin el `[]`:**
- Quitamos un momento el arreglo de dependencias del `useEffect`.
- En **3 segundos**, la terminal de `npm run api` recibió **unos 540 GET** **[captura]**.
- Cada `setProductos` crea un arreglo nuevo y vuelve a pintar. Sin el `[]`, el efecto corre después de **cada**
  pintado, así que vuelve a pedir la lista, que vuelve a pintar… y así sin parar. La página se ve normal, pero la
  API recibe cientos de peticiones por segundo.
- Con el `[]` puesto, al abrir la página llegan **2 GET** y no 1. Es el `<StrictMode>` de `main.jsx`: en desarrollo,
  React monta, desmonta y vuelve a montar cada componente para descubrir efectos que no se limpian. Por eso el
  efecto tiene `vigente` y una función de limpieza. En producción es 1.

## Parte 2 — El formulario y sus eventos (pasos 7 y 8)

| Después de… | Resultado de `npm run duelo` |
|---|---|
| Parte 2 | P2 **2 de 5**. Las otras tres esperan que el POST llegue a la API, y `crearProducto` todavía lanzaba «todavía no está hecho (TODO 13)» |

**Paso 8 — Los eventos del formulario:**

| Evento | Dónde | Por qué |
|---|---|---|
| `onChange` | En cada campo (`cambiar`) | Los campos son **controlados**: su valor vive en el estado `campos`, así que cada tecla tiene que actualizarlo. Un solo manejador sirve para todos porque usa el `name` del campo: `{ ...previos, [name]: value }` |
| `onSubmit` | En el `<form>`, no `onClick` en el botón | Así el formulario también se envía con Enter, y la validación y el envío están en un solo lugar (`guardar`) |
| `evento.preventDefault()` | Primera línea de `guardar`, antes de cualquier `await` | Lo que haría el navegador por su cuenta es enviar el formulario y **recargar la página**. Si se llama después de un `await`, ya es tarde |
| `disabled={enviando}` | En el botón | Mientras el POST está en camino, el botón dice «Guardando…» y no se puede volver a pulsar: un doble clic no da dos altas. El `finally` lo vuelve a activar pase lo que pase |

**Sin la cancelación, en el navegador:** la versión de la IA no tiene `preventDefault`. Al guardar, la página se recarga con
los datos en la barra de direcciones, del tipo `/?nombre=...&precio=...&stock=...`. No aparece ningún aviso y se
pierde la llave **[captura]**.

## Parte 3 — La respuesta de la API (pasos 9 a 11)

| Después de… | Resultado de `npm run duelo` |
|---|---|
| Parte 3 | **Todo en verde: 16 de 16** |

**Paso 10:**
- `fetch` **solo** rechaza la promesa cuando la API no responde: está apagada, no hay red o CORS bloquea la respuesta.
- Si la API responde, aunque sea con un 400 (datos rechazados) o un 401 (llave mala), para `fetch` es una respuesta
  válida. Llega con `respuesta.ok === false`, que solo es `true` con los códigos 200 a 299.
- Por eso `api.js` revisa `ok` y lanza `ErrorApi(status, cuerpo)` a mano. Así el formulario puede distinguir:
  - un `ErrorApi` con 400, que muestra los mensajes de DRF debajo de cada campo;
  - un `ErrorApi` con 401 o 403, que pide la llave;
  - cualquier otro error, que significa que no hubo conexión.

**Paso 11 — Los cuatro casos en el navegador, con la pestaña Red abierta** **[capturas]**:

| Caso | Código | Qué muestra la página | Qué parte del código lo produce |
|---|---|---|---|
| Alta sin llave | `POST → 401` | «Necesitas una llave válida para dar de alta productos.» y lo escrito sigue en el formulario | `api.js` lanza `ErrorApi(401)` y el `catch` de `guardar` lo reconoce |
| Alta de «Fanta 500ml», que ya existe | `POST → 400` | «La API rechazó el producto…» y, debajo del nombre, «Ya existe un producto con ese nombre.» | `ErrorApi(400)`: `error.cuerpo` trae `{"nombre": [...]}` y se pasa a `setErrores` |
| Alta de «Inca Kola 500ml», 2.20, 12, Gaseosas | `POST → 201` | «Producto guardado: Inca Kola 500ml (id 11).»; aparece la fila 11 y el formulario se vacía | `onCreado(nuevo)` sube al `Catalogo`, que suma el producto sin volver a pedir la lista |
| Alta con la API detenida (Ctrl+C) | Sin respuesta | «No se pudo conectar con la API.», lo escrito se conserva y el botón vuelve a estar activo | `fetch` lanza `TypeError`, que no es `ErrorApi`, y el `finally` reactiva el botón |

Antes de cada `POST`, la API recibió un `OPTIONS → 204`. Es el *preflight* de CORS: el navegador pregunta si puede
mandar JSON con `Authorization` desde `localhost:5174`.

## Parte 4 — El duelo contra la IA (pasos 12 a 15)

`npm run duelo:ia` → **6 en rojo de 16**: P1 4/6, P2 3/5, P3 3/5. Con `--detalle`:

| # | Archivo y línea (`src/alta/ia/`) | Qué hizo la IA | Prueba que lo detecta y su mensaje | Qué ven el cliente y la tienda |
|---|---|---|---|---|
| 1 | `Catalogo.jsx:19-29` | `useEffect` **sin `[]`** | P1 «pide la lista a la API una sola vez…» → `expected 30 to be 1`; P1 «el producto que se da de alta aparece…» → `expected 58 to be 1` | El cliente no nota nada. La tienda recibe un bucle de peticiones: con `npm run dev:ia`, **unos 650 GET en 3 segundos**, y eso por cada visitante |
| 2 | `FormularioAlta.jsx:38` | `guardar()` **sin `preventDefault`** | P2 «enviar el formulario no recarga la página» → `expected false to be true` | La página se recarga con los datos en la dirección. No hay aviso y, si la API dice que no, se pierde lo escrito. Los datos quedan en el historial |
| 3 | `FormularioAlta.jsx:128` | Botón «Guardando…» **sin `disabled`** | P2 «mientras guarda, el botón se desactiva…» → `expect(element).toBeDisabled()` | Con un doble clic salen dos POST. En una API sin control de duplicados serían dos productos, o **dos cobros** si fuera un pago |
| 4 | `api.js:28` | `crearProducto` devuelve `respuesta.json()` **sin mirar `ok`** | P3 «si la API rechaza el producto (400)…» y «con una llave que no vale (401)…» → `Unable to find an element with the text: …` | Muestra «Producto guardado: undefined (id undefined)» y suma una fila vacía cuando la API dijo que no. El usuario cree que guardó |

**El archivo sin fallo es `TablaProductos.jsx`:**
- Está escrito distinto, pero está bien.
- La key `producto-${producto.id}` sigue siendo **estable**: el prefijo no cambia nada.
- `productos?.length` y `?? "—"` son prudencia de sobra, no errores.
- Ninguna prueba falla por él, y en la corrección no se tocó.

**El más peligroso:**
- Para la tienda, el **1**: no se ve en la pantalla y multiplica la carga de la API por cada cliente con la página
  abierta.
- Para el usuario, el **4**: la página **miente**, porque dice «guardado» cuando no lo está.

**La respuesta de la IA justificaba sus propios errores dos veces:**
- en el `Catalogo` dijo que así la tabla queda «siempre sincronizada con la API»: eso es el bucle;
- en `api.js` dijo que «si la API falla, fetch lanza un error»: es falso para un 400 o un 401.

**Paso 14 — La corrección, un fallo y un commit por vez** (solo en `src/alta/corregida/`):

| Commit | Arreglo | `npm run duelo:corregida` |
|---|---|---|
| `0736257` | Copia de la IA (`npm run corregida:iniciar`) | 6 en rojo |
| `cbce6e8` | Fallo 1: `}, []);` en el `useEffect` | 4 en rojo (P1 completa) |
| `4e5c540` | Fallo 2: `evento.preventDefault()` al empezar `guardar` | 3 en rojo |
| `50fcd28` | Fallo 3: `disabled={enviando}` en el botón | 2 en rojo (P2 completa) |
| `a201d2b` | Fallo 4: `if (!respuesta.ok) throw new ErrorApi(...)` en `crearProducto` | **Todo en verde: 16 de 16** |

`git diff main -- src/pruebas src/alta/ia` está vacío: no se cambiaron las pruebas ni la versión de la IA.

**Paso 15 — `npm run dev:corregida` con la API encendida** **[capturas]**:
- Al abrir la página llegan **2 GET**, por el StrictMode, y después ninguno más.
- Un **doble clic** en «Guardar producto» da **un solo POST** (`201`, «Guaraná 500ml (id 11)»).

## Uso de IA y reparto del trabajo

| Qué se le pidió a la IA | Qué respondió | Qué se aceptó o rechazó y por qué |
|---|---|---|
| *(completar con lo que la pareja haya consultado)* | | |

| Integrante | Qué hizo |
|---|---|
| *(nombre)* | *(partes, commits)* |
| *(nombre)* | *(partes, commits)* |

## Conclusión

Si una IA escribe el código que habla con la API de la tienda, antes de aceptarlo revisaríamos siempre tres cosas.
1. **Cuántas veces habla con la API:** cada `useEffect` tiene que tener sus dependencias. Se comprueba mirando la
   terminal de la API o la pestaña Red mientras la página está abierta: si los GET no paran, hay un bucle.
2. **Qué hace con un «no»:** todo `fetch` tiene que mirar `respuesta.ok`. Se comprueba probando a propósito un 400,
   un 401 y la API apagada: la página nunca debe decir «guardado» si no se guardó.
3. **Qué hace el usuario impaciente:** enviar sin recargar y no enviar dos veces. Se comprueba con Enter, con doble
   clic y mirando cuántos POST llegan.

Las pruebas automáticas detectaron los cuatro fallos sin tener que adivinar. Además, la «explicación» de la IA no
sirve como prueba: dos de sus fallos venían presentados como ventajas.
