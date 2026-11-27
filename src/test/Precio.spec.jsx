import { validarProducto, formatoPrecio } from '../utils/tienda';

describe('Pruebas de precio', () => {
  const cafe = {
    codigo: 'CAF002',
    nombre: 'Café Premium',
    categoria: 'Café & Té',
    precio: 15990,
    stock: 10,
    imagen: 'cafe.jpg'
  };

  it('11. Muestra el precio en pesos chilenos', () => {
    expect(formatoPrecio(cafe.precio)).toBe('$15.990');
  });

  it('12. Rechaza un precio negativo', () => {
    const producto = { ...cafe, precio: -5000 };
    expect(validarProducto(producto, [])).toContain('precio');
  });
});
