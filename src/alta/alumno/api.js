// PARTE 3 — Las dos llamadas a la API de la tienda. Las pruebas están en src/pruebas/P3-respuesta.test.jsx.
//
// Lo que hay que saber de fetch: SOLO lanza un error si la API no responde (apagada, sin red, CORS). Si responde
// con 400 o 401, fetch lo da por bueno: hay que mirar `respuesta.ok` (true solo con 200 a 299).
import { API_URL, ErrorApi } from "@comun/api-base.js";

// El cuerpo de la respuesta como JSON, o null si la API no mandó JSON (un error 500 en HTML, por ejemplo).
async function leerCuerpo(respuesta) {
  try {
    return await respuesta.json();
  } catch {
    return null;
  }
}

export async function listarProductos() {
  const respuesta = await fetch(`${API_URL}/api/productos/`);
  // TODO 12. Un 500 no hace lanzar a fetch: se revisa respuesta.ok a mano.
  const cuerpo = await leerCuerpo(respuesta);
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, cuerpo);
  return cuerpo;
}

export async function crearProducto(datos, llave) {
  // TODO 13. POST con JSON y la llave (token de la semana 8) en Authorization.
  const respuesta = await fetch(`${API_URL}/api/productos/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${llave}`,
    },
    body: JSON.stringify(datos),
  });
  const cuerpo = await leerCuerpo(respuesta);
  // Un 400 (datos rechazados) o un 401 (llave mala) NO son un «guardado»: se lanza ErrorApi.
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, cuerpo);
  return cuerpo; // el producto creado, con el id que le dio la API
}
