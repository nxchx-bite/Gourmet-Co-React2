import { validarProducto, stockEditable } from '../utils/tienda';

describe('Pruebas de stock', () => {
  const cafe = {
    codigo: 'CAF003',
    nombre: 'Café Especial',
    categoria: 'Café & Té',
    precio: 12990,
    stock: 10,
    imagen: 'cafe.jpg'
  };

  it('13. Rechaza un stock negativo', () => {
    const producto = { ...cafe, stock: -5 };
    expect(validarProducto(producto, [])).toContain('stock');
  });

  it('14. Bloquea la edición de stock entre 00:00 y 06:00', () => {
    expect(stockEditable(2)).toBeFalse();
    expect(stockEditable(5)).toBeFalse();
    expect(stockEditable(6)).toBeTrue();
  });
});
