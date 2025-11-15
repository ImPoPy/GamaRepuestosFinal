const API_URL_CLIENTES_DESTACADOS = "http://127.0.0.1:8001/estadisticas/clientes-destacados";

export async function obtenerClientesDestacados() {
    try {
        const res = await fetch(API_URL_CLIENTES_DESTACADOS);
        if (!res.ok) return [];
        return await res.json();
    } catch (error) {
        console.error("Error obteniendo clientes destacados:", error);
        return [];
    }
}
