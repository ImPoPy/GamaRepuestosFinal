import React, { useEffect, useState } from "react";

export default function AdministrarUsuarios() {
    const API_URL = "http://127.0.0.1:8001/administrarusuarios/";

    const [usuarios, setUsuarios] = useState([]);
    const [roles, setRoles] = useState([]);

    // filtros
    const [estadoFiltro, setEstadoFiltro] = useState("TODOS");
    const [rolFiltro, setRolFiltro] = useState("TODOS");
    const [busqueda, setBusqueda] = useState("");

    // lista filtrada visible
    const [usuariosFiltrados, setUsuariosFiltrados] = useState([]);

    // modal
    const [modalAbierto, setModalAbierto] = useState(false);
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [nuevoUsuario, setNuevoUsuario] = useState("");
    const [nuevoRol, setNuevoRol] = useState("");

    // paginación simple (si quieres activarla luego)
    const [pagina, setPagina] = useState(1);
    const porPagina = 10;

    // Cargar datos
    const cargarUsuarios = () => {
        fetch(API_URL)
            .then((res) => res.json())
            .then((data) => {
                setUsuarios(data);
                setUsuariosFiltrados(data);
            })
            .catch((err) => console.error("Error:", err));
    };

    const cargarRoles = () => {
        fetch(API_URL + "roles")
            .then((res) => res.json())
            .then((data) => setRoles(data))
            .catch((err) => console.error("Error roles:", err));
    };

    useEffect(() => {
        cargarUsuarios();
        cargarRoles();
    }, []);
    
    // Aplicar filtros + búsqueda
    useEffect(() => {
        let lista = [...usuarios];

        // filtro por estado
        if (estadoFiltro !== "TODOS") {
            lista = lista.filter((u) =>
                estadoFiltro === "ACTIVOS" ? u.activo === 1 : u.activo === 0
            );
        }

        // filtro por rol
        if (rolFiltro !== "TODOS") {
            lista = lista.filter((u) => u.nombre_rol === rolFiltro);
        }

        // búsqueda libre por nombre, apellido, usuario o correo
        if (busqueda.trim() !== "") {
            const q = busqueda.trim().toLowerCase();
            lista = lista.filter((u) => {
                const nombre = (u.nombre || "").toLowerCase();
                const apellido = (u.apellido || "").toLowerCase();
                const usuario = (u.usuario || "").toLowerCase();
                const correo = (u.correo || "").toLowerCase();
                return (
                    nombre.includes(q) ||
                    apellido.includes(q) ||
                    usuario.includes(q) ||
                    correo.includes(q)
                );
            });
        }

        setUsuariosFiltrados(lista);
        setPagina(1); // resetear página al cambiar filtros/búsqueda
    }, [estadoFiltro, rolFiltro, busqueda, usuarios]);

    // abrir modal editar
    const abrirModalEditar = (u) => {
        setUsuarioEditando(u);
        setNuevoUsuario(u.usuario);
        setNuevoRol(u.id_rol);
        setModalAbierto(true);
    };

    const cerrarModal = () => {
        setModalAbierto(false);
    };

    const guardarCambios = async () => {
        if (!usuarioEditando) return;

        const data = {
            usuario: nuevoUsuario,
            id_rol: nuevoRol,
        };

        await fetch(`${API_URL}${usuarioEditando.id_usuario}/editar`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        cerrarModal();
        cargarUsuarios();
    };

    // acciones
    const activar = async (id) => {
        await fetch(`${API_URL}${id}/activar`, { method: "PUT" });
        cargarUsuarios();
    };

    const desactivar = async (id) => {
        await fetch(`${API_URL}${id}/desactivar`, { method: "PUT" });
        cargarUsuarios();
    };

    const eliminar = async (id) => {
        if (!confirm("¿Eliminar este usuario?")) return;
        await fetch(`${API_URL}${id}/eliminar`, { method: "DELETE" });
        cargarUsuarios();
    };

    const colorRol = (rol) => {
        if (!rol) return "bg-secondary";
        if (rol.toUpperCase() === "ADMINISTRADOR") return "bg-danger";
        if (rol.toUpperCase() === "VENDEDOR") return "bg-info";
        return "bg-secondary";
    };

    // paginación slice
    const indexStart = (pagina - 1) * porPagina;
    const paginated = usuariosFiltrados.slice(indexStart, indexStart + porPagina);
    const totalPages = Math.max(1, Math.ceil(usuariosFiltrados.length / porPagina));

    return (
        <div className="container mt-4">
            <h2 className="text-white fw-bold">Administrar Usuarios</h2>

            {/* filtros + barra de búsqueda */}
            <div className="row mt-3 g-3">
                <div className="col-md-4">
                    <label className="text-white fw-bold">Buscar (nombre, user, correo)</label>
                    <input
                        className="form-control"
                        placeholder="Escribe nombre, usuario o correo..."
                        value={busqueda}
                        onChange={(e) => {
                            setBusqueda(e.target.value);
                        }}
                    />
                </div>

                <div className="col-md-4">
                    <label className="text-white fw-bold">Filtrar por Estado</label>
                    <select
                        className="form-select"
                        value={estadoFiltro}
                        onChange={(e) => setEstadoFiltro(e.target.value)}
                    >
                        <option value="TODOS">Todos</option>
                        <option value="ACTIVOS">Activos</option>
                        <option value="INACTIVOS">Inactivos</option>
                    </select>
                </div>

                <div className="col-md-4">
                    <label className="text-white fw-bold">Filtrar por Rol</label>
                    <select
                        className="form-select"
                        value={rolFiltro}
                        onChange={(e) => setRolFiltro(e.target.value)}
                    >
                        <option value="TODOS">Todos</option>
                        {roles.map((r) => (
                            <option key={r.id_rol} value={r.nombre_rol}>
                                {r.nombre_rol}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* tabla */}
            <div className="table-responsive mt-4">
                <table className="table table-dark table-hover text-center align-middle">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Nombre</th>
                            <th>Apellido</th>
                            <th>Usuario</th>
                            <th>Correo</th>
                            <th>Rol</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {paginated.length > 0 ? (
                            paginated.map((u, i) => (
                                <tr key={u.id_usuario}>
                                    <td>{indexStart + i + 1}</td>
                                    <td>{u.nombre || "—"}</td>
                                    <td>{u.apellido || "—"}</td>
                                    <td><span className="badge bg-secondary">{u.usuario}</span></td>
                                    <td>{u.correo || "—"}</td>

                                    <td>
                                        <span className={`badge ${colorRol(u.nombre_rol)}`}>
                                            {u.nombre_rol}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={`badge ${u.activo ? "bg-success" : "bg-danger"}`}>
                                            {u.activo ? "Activo" : "Inactivo"}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="btn btn-warning btn-sm me-2"
                                            onClick={() => {
                                                abrirModalEditar(u);
                                            }}
                                        >
                                            Editar
                                        </button>

                                        {u.activo ? (
                                            <button
                                                className="btn btn-danger btn-sm me-2"
                                                onClick={() => desactivar(u.id_usuario)}
                                            >
                                                Desactivar
                                            </button>
                                        ) : (
                                            <button
                                                className="btn btn-success btn-sm me-2"
                                                onClick={() => activar(u.id_usuario)}
                                            >
                                                Activar
                                            </button>
                                        )}

                                        <button
                                            className="btn btn-dark btn-sm"
                                            onClick={() => eliminar(u.id_usuario)}
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="8" className="text-center text-muted">
                                    No se encontraron resultados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* paginación */}
            <div className="d-flex justify-content-between align-items-center mt-3">
                <button
                    className="btn btn-outline-light"
                    disabled={pagina === 1}
                    onClick={() => setPagina((p) => Math.max(1, p - 1))}
                >
                    ◀
                </button>

                <span className="text-white fw-bold">
                    Página {pagina} / {totalPages || 1}
                </span>

                <button
                    className="btn btn-outline-light"
                    disabled={pagina === totalPages}
                    onClick={() => setPagina((p) => Math.min(totalPages, p + 1))}
                >
                    ▶
                </button>
            </div>

            {/* modal editar */}
            {modalAbierto && (
                <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">

                            <div className="modal-header">
                                <h5 className="modal-title fw-bold">Editar Usuario</h5>
                                <button className="btn-close" onClick={cerrarModal}></button>
                            </div>

                            <div className="modal-body">
                                <label className="fw-bold">Usuario:</label>
                                <input
                                    type="text"
                                    className="form-control mb-3"
                                    value={nuevoUsuario}
                                    onChange={(e) => setNuevoUsuario(e.target.value)}
                                />

                                <label className="fw-bold">Rol:</label>
                                <select
                                    className="form-select"
                                    value={nuevoRol}
                                    onChange={(e) => setNuevoRol(e.target.value)}
                                >
                                    <option value="">Seleccione un rol</option>
                                    {roles.map((r) => (
                                        <option key={r.id_rol} value={r.id_rol}>
                                            {r.nombre_rol}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="modal-footer">
                                <button className="btn btn-secondary" onClick={cerrarModal}>
                                    Cancelar
                                </button>
                                <button className="btn btn-primary" onClick={guardarCambios}>
                                    Guardar Cambios
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
