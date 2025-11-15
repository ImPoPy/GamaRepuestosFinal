const API_URL_PROVEEDORES = "http://127.0.0.1:8001/estadisticas/proveedores-frecuentes/";

export async function obtenerProveedoresFrecuentes() {
    try {
        const res = await fetch(API_URL_PROVEEDORES);
        if (!res.ok) {
            console.error("Error HTTP:", res.status);
            return [];
        }
        return await res.json();
    } catch (err) {
        console.error("Error obteniendo proveedores frecuentes:", err);
        return [];
    }
}
