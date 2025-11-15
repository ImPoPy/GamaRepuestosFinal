import React, { useEffect, useState } from "react";
import {
  Container,
  Card,
  Row,
  Col,
  Button,
  Table,
} from "react-bootstrap";

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from "recharts";

export default function ProductosMasVendidos() {
  const API_URL = "http://127.0.0.1:8001/estadisticas/productos-mas-vendidos";

  const [productos, setProductos] = useState([]);
  const [mostrarCantidad, setMostrarCantidad] = useState("10"); 
  const [tipoOrden, setTipoOrden] = useState("masvendidos");

  const colores = ["#FF4C4C", "#FF9B3F", "#FFD23F", "#55C1FF", "#B95EFF", "#4EFFA1", "#FF77C5"];

  // =============================
  // 🔹 Cargar datos desde backend
  // =============================
  const cargarDatos = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setProductos(data);
    } catch (error) {
      console.error("Error cargando datos:", error);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // =============================
  // 🔹 Procesar Datos
  // =============================
  let productosFiltrados = [...productos];

  if (tipoOrden === "masvendidos") {
    productosFiltrados.sort((a, b) => b.total_vendido - a.total_vendido);
  } else {
    productosFiltrados.sort((a, b) => b.ingresos_totales - a.ingresos_totales);
  }

  if (mostrarCantidad !== "todos") {
    productosFiltrados = productosFiltrados.slice(0, parseInt(mostrarCantidad));
  }

  // Totales generales
  const totalVentas = productosFiltrados.reduce((acc, p) => acc + p.ingresos_totales, 0);
  const totalUnidades = productosFiltrados.reduce((acc, p) => acc + p.total_vendido, 0);

  // =============================
  // 🔹 PDF
  // =============================
  const handleDescargarPDF = () => {
    const ventana = window.open("", "_blank");
    ventana.document.write(`
      <html>
        <head>
          <title>Productos Más Vendidos</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; color: #222; }
            h1, h2 { color: #c00; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #999; padding: 8px; text-align: center; }
            th { background-color: #f0f0f0; }
            .footer { text-align: center; margin-top: 30px; font-size: 13px; color: #555; }
            img { display: block; margin: 0 auto 10px; width: 80px; }
          </style>
        </head>
        <body>
          <h1>GAMA REPUESTOS QUIBDÓ</h1>
          <h2>REPORTE DE PRODUCTOS MÁS VENDIDOS</h2>
          <table>
            <tr><th>Producto</th><th>Unidades Vendidas</th><th>Total COP</th></tr>
            ${productosFiltrados
              .map(
                (p) =>
                  `<tr><td>${p.nombre_producto}</td><td>${p.total_vendido}</td><td>$${p.ingresos_totales.toLocaleString()}</td></tr>`
              )
              .join("")}
          </table>
          <h3 style="text-align:right;margin-top:15px;">Total Ventas: $${totalVentas.toLocaleString()}</h3>
          <div class="footer">
            <p>Documento generado automáticamente por el sistema</p>
          </div>
        </body>
      </html>
    `);
    ventana.document.close();
    ventana.print();
  };

  // =============================
  // 🔹 Excel
  // =============================
  const handleDescargarExcel = () => {
    const encabezado = ["Producto", "Unidades Vendidas", "Total COP"];
    const filas = productosFiltrados.map((p) => [
      p.nombre_producto,
      p.total_vendido,
      p.ingresos_totales,
    ]);

    const contenido = [encabezado, ...filas].map((f) => f.join("\t")).join("\n");
    const blob = new Blob([contenido], { type: "text/tab-separated-values" });

    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = "Productos_Mas_Vendidos.xls";
    enlace.click();
  };

  return (
    <Container className="py-4">
      <Card className="p-4 bg-dark text-light shadow-lg border-0">
        <h2 className="text-center text-danger mb-4">Productos Más Vendidos</h2>

        {/* ================== Controles ================== */}
        <Row className="bg-secondary p-3 rounded mb-4">
          <Col md={6}>
            <label className="fw-bold">Mostrar:</label>
            <select
              className="form-select"
              value={mostrarCantidad}
              onChange={(e) => setMostrarCantidad(e.target.value)}
            >
              <option value="5">Top 5</option>
              <option value="10">Top 10</option>
              <option value="todos">Todos</option>
            </select>
          </Col>

          <Col md={6}>
            <label className="fw-bold">Ordenar por:</label>
            <select
              className="form-select"
              value={tipoOrden}
              onChange={(e) => setTipoOrden(e.target.value)}
            >
              <option value="masvendidos">Más Vendidos (Cantidad)</option>
              <option value="mayorventas">Mayor Ventas (Ingresos)</option>
            </select>
          </Col>
        </Row>

        {/* ================== Exportación ================== */}
        <Row className="mb-4 justify-content-end">
          <Col md="auto">
            <Button variant="outline-light" onClick={handleDescargarPDF} className="me-2">
              📄 Exportar PDF
            </Button>
            <Button variant="outline-success" onClick={handleDescargarExcel}>
              📊 Exportar Excel
            </Button>
          </Col>
        </Row>

        {/* ================== Estadísticas ================== */}
        <Row className="text-center mb-4">
          <Col>
            <h5>Total unidades vendidas:</h5>
            <h4 className="text-warning">{totalUnidades.toLocaleString()}</h4>
          </Col>
          <Col>
            <h5>Total facturado:</h5>
            <h4 className="text-success">$ {totalVentas.toLocaleString()}</h4>
          </Col>
        </Row>

        {/* ================== Gráfica de Barras ================== */}
        <Row className="gy-4">
          <Col md={6}>
            <h5 className="text-center">Gráfica de Barras</h5>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={productosFiltrados}>
                <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                <XAxis dataKey="nombre_producto" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip />
                <Legend />
                <Bar dataKey="total_vendido" fill="#FF4C4C" name="Unidades Vendidas" />
              </BarChart>
            </ResponsiveContainer>
          </Col>

          {/* ================== Gráfica de Pastel ================== */}
          <Col md={6}>
            <h5 className="text-center">Gráfica de Pastel</h5>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={productosFiltrados}
                  dataKey="total_vendido"
                  nameKey="nombre_producto"
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  label
                >
                  {productosFiltrados.map((entry, index) => (
                    <Cell key={index} fill={colores[index % colores.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Col>
        </Row>

        {/* ================== Tendencia ================== */}
        <Row className="mt-5">
          <Col>
            <h5 className="text-center">Tendencia de Ventas</h5>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={productosFiltrados}>
                <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                <XAxis dataKey="nombre_producto" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total_vendido" stroke="#FF4C4C" name="Unidades" />
                <Line type="monotone" dataKey="ingresos_totales" stroke="#00C49F" name="Ingresos COP" />
              </LineChart>
            </ResponsiveContainer>
          </Col>
        </Row>

        {/* ================== Tabla ================== */}
        <Table striped bordered hover variant="dark" responsive className="text-center mt-5">
          <thead>
            <tr>
              <th>#</th>
              <th>Producto</th>
              <th>Unidades Vendidas</th>
              <th>Total (COP)</th>
            </tr>
          </thead>
          <tbody>
            {productosFiltrados.map((p, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>{p.nombre_producto}</td>
                <td>{p.total_vendido}</td>
                <td>$ {p.ingresos_totales.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </Container>
  );
}
