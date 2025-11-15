// services/EstadisticaProductosMasVendidos.js
const API_URL = "http://127.0.0.1:8001/estadistica-productos/";

export const estadisticaService = {

    obtenerProductosMasVendidos: async () => {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Error obteniendo estadísticas");
        return await res.json();
    }
};
