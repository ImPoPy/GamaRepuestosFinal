export async function obtenerProyeccionDemanda() {
  try {
    const response = await fetch("http://127.0.0.1:8001/estadisticas/proyeccion-demanda/");
    if (!response.ok) throw new Error("Error al obtener la proyección de demanda");
    return await response.json();
  } catch (error) {
    console.error("Error obteniendo proyección de demanda:", error);
    return [];
  }
}
