document.addEventListener("DOMContentLoaded", function () {
    const apiUrl = "http://127.0.0.1:8001/administrarusuarios/";

    let usuarios = [];
    let paginaActual = 1;
    const itemsPorPagina = 10;

    const tablaBody = document.getElementById("tabla-usuarios");
    const inputBuscar = document.getElementById("buscarTexto");
    const filtroEstado = document.getElementById("filtroEstado");
    const filtroRol = document.getElementById("filtroRol");

    const btnPrev = document.getElementById("btnPrev");
    const btnNext = document.getElementById("btnNext");
    const pagActual = document.getElementById("pagActual");

    let ordenColumna = null;
    let ordenAsc = true;

    // ------------------------------
    // 1. Cargar datos desde la API
    // ------------------------------
    fetch(apiUrl)
        .then(res => res.json())
        .then(data => {
            usuarios = data;
            renderTabla();
        })
        .catch(err => console.error("Error cargando usuarios:", err));


    // ------------------------------
    // 2. Filtrar datos
    // ------------------------------
    function aplicarFiltros() {
        let lista = [...usuarios];

        const texto = inputBuscar.value.toLowerCase().trim();
        const estadoFiltro = filtroEstado.value;
        const rolFiltro = filtroRol.value;

        // Búsqueda general
        if (texto !== "") {
            lista = lista.filter(u =>
                (u.nombre?.toLowerCase() + " " + u.apellido?.toLowerCase()).includes(texto) ||
                u.usuario.toLowerCase().includes(texto)
            );
        }

        // Filtro estado
        if (estadoFiltro !== "todos") {
            lista = lista.filter(u =>
                estadoFiltro === "activos" ? u.activo === 1 : u.activo === 0
            );
        }

        // Filtro rol
        if (rolFiltro !== "todos") {
            lista = lista.filter(u => u.nombre_rol.toLowerCase() === rolFiltro);
        }

        return lista;
    }


    // ------------------------------
    // 3. Ordenamiento por columnas
    // ------------------------------
    window.ordenarPor = function (col) {
        if (ordenColumna === col) {
            ordenAsc = !ordenAsc;
        } else {
            ordenColumna = col;
            ordenAsc = true;
        }
        renderTabla();
    };


    function ordenarLista(lista) {
        if (!ordenColumna) return lista;

        return lista.sort((a, b) => {
            let valA = a[ordenColumna] ?? "";
            let valB = b[ordenColumna] ?? "";

            if (typeof valA === "string") valA = valA.toLowerCase();
            if (typeof valB === "string") valB = valB.toLowerCase();

            if (valA < valB) return ordenAsc ? -1 : 1;
            if (valA > valB) return ordenAsc ? 1 : -1;
            return 0;
        });
    }


    // ------------------------------
    // 4. Renderizar tabla
    // ------------------------------
    function renderTabla() {
        let lista = aplicarFiltros();
        lista = ordenarLista(lista);

        const totalPaginas = Math.ceil(lista.length / itemsPorPagina);

        if (paginaActual > totalPaginas) paginaActual = totalPaginas || 1;

        const inicio = (paginaActual - 1) * itemsPorPagina;
        const paginados = lista.slice(inicio, inicio + itemsPorPagina);

        tablaBody.innerHTML = "";

        paginados.forEach((u, index) => {
            const colorRol =
                u.nombre_rol === "ADMINISTRADOR" ? "bg-danger" :
                u.nombre_rol === "VENDEDOR" ? "bg-info" :
                "bg-secondary";

            tablaBody.innerHTML += `
                <tr>
                    <td>${inicio + index + 1}</td>
                    <td>${u.nombre || "—"}</td>
                    <td>${u.apellido || "—"}</td>
                    <td><span class="badge bg-secondary">${u.usuario}</span></td>
                    <td>${u.correo || "—"}</td>

                    <td><span class="badge ${colorRol}">${u.nombre_rol}</span></td>

                    <td>
                        <span class="badge ${u.activo ? "bg-success" : "bg-danger"}">
                            ${u.activo ? "Activo" : "Inactivo"}
                        </span>
                    </td>

                    <td>
                        <button class="btn btn-warning btn-sm">Editar</button>
                        <button class="btn ${u.activo ? "btn-danger" : "btn-success"} btn-sm">
                            ${u.activo ? "Desactivar" : "Activar"}
                        </button>
                        <button class="btn btn-dark btn-sm">Eliminar</button>
                    </td>
                </tr>
            `;
        });

        // Actualizar paginación
        pagActual.innerText = `${paginaActual} / ${totalPaginas || 1}`;
        btnPrev.disabled = paginaActual === 1;
        btnNext.disabled = paginaActual === totalPaginas;
    }


    // ------------------------------
    // 5. Eventos
    // ------------------------------
    inputBuscar.addEventListener("input", () => {
        paginaActual = 1;
        renderTabla();
    });

    filtroEstado.addEventListener("change", () => {
        paginaActual = 1;
        renderTabla();
    });

    filtroRol.addEventListener("change", () => {
        paginaActual = 1;
        renderTabla();
    });

    btnPrev.addEventListener("click", () => {
        if (paginaActual > 1) paginaActual--;
        renderTabla();
    });

    btnNext.addEventListener("click", () => {
        paginaActual++;
        renderTabla();
    });
});
