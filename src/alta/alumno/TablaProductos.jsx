// PARTE 1 — La tabla del catálogo: solo muestra lo que recibe por props. Comprueben con: npm run duelo
export default function TablaProductos({ productos }) {
  // TODO 1. Sin productos, un mensaje en lugar de la tabla.
  if (productos.length === 0) {
    return <p className="text-body-secondary">No hay productos para mostrar.</p>;
  }

  return (
    <table className="table table-striped table-hover align-middle">
      <thead className="table-dark">
        <tr>
          <th scope="col">ID</th>
          <th scope="col">Nombre</th>
          <th scope="col">Categoría</th>
          <th scope="col" className="text-end">Precio</th>
          <th scope="col" className="text-end">Stock</th>
        </tr>
      </thead>
      <tbody>
        {/* TODO 2. Una fila por producto. key = id: es estable, no cambia si se agrega o se borra otro. */}
        {productos.map((producto) => (
          <tr key={producto.id}>
            <td>{producto.id}</td>
            <td>{producto.nombre}</td>
            <td>{producto.categoria_nombre}</td>
            {/* La API manda el precio como texto ("1.80"): Number y toFixed(2). */}
            <td className="text-end">S/ {Number(producto.precio).toFixed(2)}</td>
            <td className="text-end">{producto.stock}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
