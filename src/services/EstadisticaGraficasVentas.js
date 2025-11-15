export async function obtenerGraficasVentas() {
  try {
    const response = await fetch("http://127.0.0.1:8001/estadisticas/graficas-ventas/");
    if (!response.ok) throw new Error("Error al obtener gráficas de ventas");
    return await response.json();
  } catch (error) {
    console.error("Error obteniendo datos de ventas:", error);
    return [];
  }
}
