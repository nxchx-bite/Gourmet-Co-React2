import './Admin.css';
import { useState } from 'react';
import { formatoPrecio, validarProducto, validarUsuario, stockEditable } from '../utils/tienda';

const nuevoProducto = { codigo: '', nombre: '', categoria: '', precio: '', stock: '', imagen: '' };
const nuevoUsuario = { run: '', nombre: '', correo: '', rol: '' };
const categorias = ['Café & Té', 'Chocolates & Dulces', 'Quesos & Charcutería', 'Vinos & Licores'];

export default function Admin({
  productos,
  onCrearProducto,
  onActualizarProducto,
  onEliminarProducto,
  usuarios,
  onUsuarios
}) {
  const [seccion, setSeccion] = useState('productos');
  const [editor, setEditor] = useState(null);
  const [form, setForm] = useState({});
  const [original, setOriginal] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  function iniciar(tipo, item) {
    setEditor(tipo);
    setForm(item ? { ...item } : tipo === 'productos' ? { ...nuevoProducto } : { ...nuevoUsuario });
    setOriginal(item ? (tipo === 'productos' ? item.codigo : item.run) : '');
    setError('');
    setAviso('');
  }

  async function guardar(e) {
    e.preventDefault();
    setError('');
    setAviso('');

    const anterior = editor === 'productos'
      ? productos.find(p => p.codigo === original)
      : null;

    const bloqueadoStock = editor === 'productos' && !stockEditable() &&
      (!anterior || Number(form.stock) !== anterior.stock);

    if (bloqueadoStock) {
      setError('No se permite modificar el stock entre las 00:00 y las 06:00.');
      return;
    }

    const validacion = editor === 'productos'
      ? validarProducto(form, productos, original)
      : validarUsuario(form, usuarios, original);

    if (validacion) {
      setError(validacion);
      return;
    }

    setOcupado(true);
    try {
      if (editor === 'productos') {
        // Se envían los campos al backend. MongoDB gestiona el ID.
        const datos = {
          codigo: form.codigo.trim().toUpperCase(),
          nombre: form.nombre.trim(),
          categoria: form.categoria,
          precio: Number(form.precio),
          stock: Number(form.stock),
          imagen: form.imagen || anterior?.imagen || 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700'
        };

        if (anterior) {
          await onActualizarProducto(anterior.id, datos); // HTTP PUT
        } else {
          await onCrearProducto(datos); // HTTP POST
        }
      } else {
        // Los usuarios siguen siendo locales hasta implementar JWT y roles.
        const valor = {
          ...form,
          run: form.run.trim().toUpperCase(),
          nombre: form.nombre.trim(),
          correo: form.correo.trim()
        };
        onUsuarios(original
          ? usuarios.map(u => u.run === original ? valor : u)
          : [...usuarios, valor]);
      }

      setEditor(null);
      setAviso('Registro guardado correctamente.');
    } catch (fallo) {
      setError(fallo.message || 'No fue posible guardar el registro.');
    } finally {
      setOcupado(false);
    }
  }

  async function eliminar(tipo, clave) {
    if (!window.confirm('¿Eliminar este registro?')) return;

    setError('');
    setAviso('');
    setOcupado(true);

    try {
      if (tipo === 'productos') {
        const producto = productos.find(p => p.codigo === clave);
        if (!producto) throw new Error('Producto no encontrado.');
        await onEliminarProducto(producto.id); // HTTP DELETE
      } else {
        onUsuarios(usuarios.filter(u => u.run !== clave));
      }
      setAviso('Registro eliminado.');
    } catch (fallo) {
      setError(fallo.message || 'No fue posible eliminar el registro.');
    } finally {
      setOcupado(false);
    }
  }

  const cambioCampo = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <main className="container py-5">
      <h1 className="h2 mb-4">Panel de administración</h1>
      <p className="text-muted">
        Los productos se guardan en MongoDB Atlas mediante Spring Boot.
        Los usuarios siguen guardándose localmente hasta incorporar autenticación JWT.
      </p>

      <div className="d-flex gap-2 mb-4">
        <button className={'btn ' + (seccion === 'productos' ? 'btn-dark' : 'btn-outline-dark')} onClick={() => setSeccion('productos')}>Productos</button>
        <button className={'btn ' + (seccion === 'usuarios' ? 'btn-dark' : 'btn-outline-dark')} onClick={() => setSeccion('usuarios')}>Usuarios</button>
      </div>

      {aviso && <p className="alert alert-success" role="status">{aviso}</p>}
      {error && !editor && <p className="alert alert-danger" role="alert">{error}</p>}

      {seccion === 'productos' ? (
        <section>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 className="h4">Productos</h2>
            <button className="btn btn-dark" disabled={ocupado} onClick={() => iniciar('productos')}>Nuevo producto</button>
          </div>
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead><tr><th>Código</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead>
              <tbody>
                {productos.map(p => (
                  <tr key={p.id}>
                    <td>{p.codigo}</td><td>{p.nombre}</td><td>{p.categoria}</td>
                    <td>{formatoPrecio(p.precio)}</td><td>{p.stock}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button className="btn btn-sm btn-outline-primary" disabled={ocupado} onClick={() => iniciar('productos', p)}>Editar</button>
                        <button className="btn btn-sm btn-outline-danger" disabled={ocupado} onClick={() => eliminar('productos', p.codigo)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4">Usuarios</h2>
            <button className="btn btn-dark" disabled={ocupado} onClick={() => iniciar('usuarios')}>Nuevo usuario</button>
          </div>
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead><tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Acciones</th></tr></thead>
              <tbody>
                {usuarios.map(u => (
                  <tr key={u.run}>
                    <td>{u.run}</td><td>{u.nombre}</td><td>{u.correo}</td><td>{u.rol}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button className="btn btn-sm btn-outline-primary" disabled={ocupado} onClick={() => iniciar('usuarios', u)}>Editar</button>
                        <button className="btn btn-sm btn-outline-danger" disabled={ocupado} onClick={() => eliminar('usuarios', u.run)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {editor && (
        <>
          <div className="modal-backdrop fade show" onClick={() => !ocupado && setEditor(null)} />
          <div className="modal d-block show" role="dialog" aria-modal="true" aria-label={editor === 'productos' ? 'Formulario producto' : 'Formulario usuario'}>
            <div className="modal-dialog modal-dialog-scrollable">
              <div className="modal-content">
                <form onSubmit={guardar} noValidate>
                  <div className="modal-header">
                    <h3 className="modal-title h5">{original ? 'Editar' : 'Nuevo'} {editor === 'productos' ? 'producto' : 'usuario'}</h3>
                    <button className="btn-close" aria-label="Cerrar" type="button" disabled={ocupado} onClick={() => setEditor(null)} />
                  </div>
                  <div className="modal-body">
                    {(editor === 'productos'
                      ? ['codigo', 'nombre', 'categoria', 'precio', 'stock', 'imagen']
                      : ['run', 'nombre', 'correo', 'rol']
                    ).map(k => (
                      <div className="mb-3" key={k}>
                        <label htmlFor={'campo-' + k} className="form-label text-capitalize">{k === 'imagen' ? 'URL de imagen (opcional)' : k}</label>
                        {k === 'categoria' || k === 'rol' ? (
                          <select id={'campo-' + k} name={k} className="form-select" value={form[k] ?? ''} onChange={cambioCampo} disabled={ocupado}>
                            <option value="">Selecciona una opción</option>
                            {(k === 'categoria' ? categorias : ['Cliente', 'Vendedor', 'Administrador']).map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        ) : (
                          <input
                            id={'campo-' + k}
                            name={k}
                            className="form-control"
                            type={k === 'precio' || k === 'stock' ? 'number' : k === 'correo' ? 'email' : 'text'}
                            min={k === 'precio' || k === 'stock' ? 0 : undefined}
                            step={k === 'precio' ? 'any' : undefined}
                            value={form[k] ?? ''}
                            onChange={cambioCampo}
                            disabled={ocupado}
                          />
                        )}
                      </div>
                    ))}
                    {editor === 'productos' && !stockEditable() && (
                      <p className="alert alert-warning">Regla del caso: entre las 00:00 y 06:00 no se permite modificar el stock.</p>
                    )}
                    {error && <p role="alert" className="text-danger">{error}</p>}
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary" type="button" disabled={ocupado} onClick={() => setEditor(null)}>Cancelar</button>
                    <button
                      className="btn btn-dark"
                      type="submit"
                      disabled={ocupado || (editor === 'productos' && !stockEditable() && (!original || Number(form.stock) !== productos.find(p => p.codigo === original)?.stock))}
                    >
                      {ocupado ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}