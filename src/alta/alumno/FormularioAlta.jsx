// PARTE 2 (y el final de la 3) — El formulario de alta. Las pruebas están en src/pruebas/P2-formulario.test.jsx
// y en P3-respuesta.test.jsx. Comprueben con: npm run duelo
import { useState } from "react";
import { categorias } from "@datos/productos.js";
import { ErrorApi } from "@comun/api-base.js";
import { crearProducto } from "./api.js";

const VACIO = { nombre: "", precio: "", stock: "", categoria: "", descripcion: "" };

// Devuelve { campo: "mensaje" } con lo que está mal; {} si todo está bien. Ya está hecha.
function validar(campos) {
  const errores = {};
  if (campos.nombre.trim() === "") errores.nombre = "Escribe el nombre.";
  if (!/^\d+(\.\d{1,2})?$/.test(campos.precio.trim()) || Number(campos.precio) <= 0) {
    errores.precio = "El precio debe ser un número mayor que cero, con hasta dos decimales.";
  }
  if (!/^\d+$/.test(campos.stock.trim())) errores.stock = "El stock debe ser un número entero, de 0 para arriba.";
  if (campos.categoria === "") errores.categoria = "Elige una categoría.";
  return errores;
}

export default function FormularioAlta({ llave, onCreado }) {
  const [campos, setCampos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState(null); // { tipo: "exito" | "error", texto }
  const [enviando, setEnviando] = useState(false);

  // TODO 6. Un solo manejador de onChange: el `name` del campo dice qué propiedad cambia (objeto NUEVO).
  function cambiar(evento) {
    const { name, value } = evento.target;
    setCampos((previos) => ({ ...previos, [name]: value }));
  }

  async function guardar(evento) {
    // TODO 7. Antes de cualquier await: cancelar el envío del navegador (si no, recarga la página).
    evento.preventDefault();
    if (enviando) return; // ya hay un alta en camino
    const encontrados = validar(campos);
    setErrores(encontrados);
    setAviso(null);
    if (Object.keys(encontrados).length > 0) return; // con errores no se llama a la API

    // TODO 8. Enviar: el botón se desactiva mientras tanto y se reactiva pase lo que pase (finally).
    setEnviando(true);
    try {
      const nuevo = await crearProducto(
        {
          nombre: campos.nombre.trim(),
          precio: campos.precio.trim(),
          stock: Number(campos.stock),
          categoria: Number(campos.categoria),
          descripcion: campos.descripcion.trim(),
        },
        llave,
      );
      onCreado(nuevo); // el evento «sube» al Catalogo, que suma el producto a la tabla
      setCampos(VACIO);
      setAviso({ tipo: "exito", texto: `Producto guardado: ${nuevo.nombre} (id ${nuevo.id}).` });
    } catch (error) {
      // TODO 14 (Parte 3): qué decir según el error. Lo escrito NO se borra: se puede corregir y reintentar.
      if (error instanceof ErrorApi && error.status === 400) {
        // DRF manda { campo: ["mensaje", ...] }: cada mensaje va debajo de su campo.
        const delServidor = {};
        for (const [nombreCampo, mensajes] of Object.entries(error.cuerpo ?? {})) {
          delServidor[nombreCampo] = Array.isArray(mensajes) ? mensajes.join(" ") : String(mensajes);
        }
        setErrores(delServidor);
        setAviso({ tipo: "error", texto: "La API rechazó el producto: revisen los campos marcados." });
      } else if (error instanceof ErrorApi && (error.status === 401 || error.status === 403)) {
        setAviso({ tipo: "error", texto: "Necesitas una llave válida para dar de alta productos." });
      } else if (error instanceof ErrorApi) {
        setAviso({ tipo: "error", texto: `La API respondió con un error (${error.status}).` });
      } else {
        // fetch lanzó: la API no respondió (apagada, sin red o CORS).
        setAviso({ tipo: "error", texto: "No se pudo conectar con la API." });
      }
    } finally {
      setEnviando(false);
    }
  }

  // Las propiedades de cada campo controlado: id (para el label), name, value y onChange.
  const campo = (name) => ({
    id: `alta-${name}`,
    name,
    value: campos[name],
    onChange: cambiar,
    className: `form-control${errores[name] ? " is-invalid" : ""}`,
    "aria-invalid": Boolean(errores[name]),
  });
  const error = (name) => errores[name] && <div className="invalid-feedback">{errores[name]}</div>;

  return (
    // TODO 9. onSubmit en el formulario (no onClick en el botón: así también se envía con Enter).
    <form aria-label="Alta de producto" noValidate onSubmit={guardar} className="card card-body mt-3">
      <h3 className="h5">Dar de alta un producto</h3>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="alta-nombre" className="form-label">Nombre</label>
          <input type="text" {...campo("nombre")} />
          {error("nombre")}
        </div>
        <div className="col-md-3">
          <label htmlFor="alta-precio" className="form-label">Precio (S/)</label>
          <input type="text" inputMode="decimal" {...campo("precio")} />
          {error("precio")}
        </div>
        <div className="col-md-3">
          <label htmlFor="alta-stock" className="form-label">Stock</label>
          <input type="text" inputMode="numeric" {...campo("stock")} />
          {error("stock")}
        </div>
        <div className="col-md-6">
          <label htmlFor="alta-categoria" className="form-label">Categoría</label>
          <select {...campo("categoria")} className={`form-select${errores.categoria ? " is-invalid" : ""}`}>
            <option value="">Elige una categoría</option>
            {/* TODO 10. Una opción por categoría. */}
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nombre}
              </option>
            ))}
          </select>
          {error("categoria")}
        </div>
        <div className="col-md-6">
          <label htmlFor="alta-descripcion" className="form-label">Descripción</label>
          <textarea rows={1} {...campo("descripcion")} />
          {error("descripcion")}
        </div>
      </div>
      {aviso && (
        <p className={`alert ${aviso.tipo === "exito" ? "alert-success" : "alert-danger"} mt-3 mb-0`}>{aviso.texto}</p>
      )}
      <div className="mt-3">
        {/* TODO 11. Desactivado mientras se envía: un doble clic no da dos altas. */}
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Guardando…" : "Guardar producto"}
        </button>
      </div>
    </form>
  );
}
