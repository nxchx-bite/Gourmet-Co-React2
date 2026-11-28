
const RUTA_PRODUCTOS = '/api/v1/productos';

async function solicitar(ruta = '', opciones = {}) {
  let respuesta;

  try {
    respuesta = await fetch(
      `${RUTA_PRODUCTOS}${ruta}`,
      opciones
    );
  } catch {
    throw new Error('No se pudo conectar con Spring Boot.');
  }

  const datos = respuesta.status === 204
    ? null
    : await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      datos?.message ||
      datos?.error ||
      `Error HTTP ${respuesta.status}`
    );
  }

  return datos;
}

// Consultar todos los productos
export function obtenerProductos() {
  return solicitar();
}

// Crear un producto
export function crearProducto(producto) {
  return solicitar('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(producto)
  });
}

// Actualizar un producto
export function actualizarProducto(id, producto) {
  return solicitar(`/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(producto)
  });
}

// Eliminar un producto
export function eliminarProducto(id) {
  return solicitar(`/${id}`, {
    method: 'DELETE'
  });
}
