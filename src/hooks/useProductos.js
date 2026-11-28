
import { useCallback, useEffect, useState } from 'react';

import {
  obtenerProductos,
  crearProducto as apiCrear,
  actualizarProducto as apiActualizar,
  eliminarProducto as apiEliminar
} from '../services/productosService';

export default function useProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(async () => {
    setCargando(true);
    setError('');

    try {
      const datos = await obtenerProductos();

      if (!Array.isArray(datos)) {
        throw new Error('La API no devolvió una lista.');
      }

      setProductos(datos);
    } catch (fallo) {
      setProductos([]);
      setError(fallo.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  async function crear(datos) {
    const creado = await apiCrear(datos);

    setProductos(actual => [...actual, creado]);
    return creado;
  }

  async function actualizar(id, datos) {
    const guardado = await apiActualizar(id, datos);

    setProductos(actual =>
      actual.map(p => p.id === id ? guardado : p)
    );

    return guardado;
  }

  async function eliminar(id) {
    await apiEliminar(id);

    setProductos(actual =>
      actual.filter(p => p.id !== id)
    );
  }

  return {
    productos,
    cargando,
    error,
    recargar,
    crear,
    actualizar,
    eliminar
  };
}
