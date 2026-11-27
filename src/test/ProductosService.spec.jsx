import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} from '../services/productosService';

const cafe = { id: 13, codigo: 'CAF999', nombre: 'Café de prueba', categoria: 'Café & Té', precio: 3990, stock: 10, imagen: '' };
const respuesta = (status, datos) => ({
  status,
  ok: status >= 200 && status < 300,
  json: () => Promise.resolve(datos)
});

let solicitud;
beforeEach(() => {
  solicitud = spyOn(globalThis, 'fetch');
});

describe('productosService: solicitudes REST a Spring Boot', () => {
  it('GET obtiene la lista de productos', async () => {
    solicitud.and.returnValue(Promise.resolve(respuesta(200, [cafe])));
    const datos = await obtenerProductos();
    expect(datos.length).toBe(1);
    expect(datos[0].nombre).toBe('Café de prueba');
    expect(solicitud).toHaveBeenCalledWith('/api/v1/productos', {});
  });

  it('POST envía el producto como JSON', async () => {
    solicitud.and.returnValue(Promise.resolve(respuesta(201, cafe)));
    const resultado = await crearProducto(cafe);
    expect(resultado.id).toBe(13);
    const [ruta, opciones] = solicitud.calls.mostRecent().args;
    expect(ruta).toBe('/api/v1/productos');
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body).codigo).toBe('CAF999');
  });

  it('PUT envía los cambios al ID indicado', async () => {
    solicitud.and.returnValue(Promise.resolve(respuesta(200, cafe)));
    await actualizarProducto(13, cafe);
    expect(solicitud.calls.mostRecent().args[0]).toBe('/api/v1/productos/13');
    expect(solicitud.calls.mostRecent().args[1].method).toBe('PUT');
  });

  it('DELETE gestiona el HTTP 204 sin cuerpo', async () => {
    solicitud.and.returnValue(Promise.resolve(respuesta(204, null)));
    expect(await eliminarProducto(13)).toBeNull();
    expect(solicitud).toHaveBeenCalledWith('/api/v1/productos/13', { method: 'DELETE' });
  });

  it('comunica los errores HTTP al usuario', async () => {
    solicitud.and.returnValue(Promise.resolve(respuesta(409, { message: 'Código repetido' })));
    try {
      await crearProducto(cafe);
      fail('Debió rechazar el código duplicado');
    } catch (e) {
      expect(e.message).toBe('Código repetido');
    }
  });
});