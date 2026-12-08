// PARTE 1 — El catálogo: pide la lista a la API, la muestra y suma lo que da de alta el formulario.
// Las pruebas están en src/pruebas/P1-carga.test.jsx. Comprueben con: npm run duelo
//
// Es lo mismo que hace la guía del aula con componentWillMount, fetch y `recuperado`, pero con un componente
// funcional: useState para los datos y useEffect para pedirlos.
import { useEffect, useState } from "react";
import { listarProductos } from "./api.js";
import FormularioAlta from "./FormularioAlta.jsx";
import TablaProductos from "./TablaProductos.jsx";

export default function Catalogo({ llave }) {
  const [productos, setProductos] = useState([]);
  const [estado, setEstado] = useState("cargando"); // "cargando" | "listo" | "error"

  useEffect(() => {
    // TODO 3. Pedir la lista UNA vez al montar: el [] del final dice que el efecto no depende de nada.
    let vigente = true; // si el componente se desmonta antes de que responda la API, no se toca el estado
    listarProductos()
      .then((lista) => {
        if (!vigente) return;
        setProductos(lista);
        setEstado("listo");
      })
      .catch(() => {
        if (vigente) setEstado("error");
      });
    return () => {
      vigente = false;
    };
  }, []);

  function agregar(nuevo) {
    // TODO 4. Arreglo NUEVO con el producto al final (nada de push), sin volver a pedir la lista.
    setProductos((previos) => [...previos, nuevo]);
  }

  return (
    <section aria-labelledby="titulo-catalogo" className="mb-4">
      <h2 id="titulo-catalogo" className="h4">Catálogo</h2>
      {/* TODO 5. Lo que se ve según `estado` (el «recuperado» de la guía del aula, más el error). */}
      {estado === "cargando" && <p className="text-body-secondary">Cargando productos…</p>}
      {estado === "error" && (
        <p className="alert alert-danger">No se pudo cargar el catálogo. ¿Está encendida la API?</p>
      )}
      {estado === "listo" && <TablaProductos productos={productos} />}
      <FormularioAlta llave={llave} onCreado={agregar} />
    </section>
  );
}
