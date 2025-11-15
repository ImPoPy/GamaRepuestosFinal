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

import { obtenerGraficasVentas } from "../services/EstadisticaGraficasVentas";

export default function GraficasVentas() {
  const [ventas, setVentas] = useState([]);

  const colores = ["#FF4C4C", "#FF9B3F", "#FFD23F", "#55C1FF", "#B95EFF", "#4EFFA1"];

  // 🔹 Cargar datos desde el backend
  useEffect(() => {
    async function cargarDatos() {
      const data = await obtenerGraficasVentas();

      // Normalizar estructura para el JSX
      const formateado = data.map((v) => ({
        mes: v.nombre_mes,
        total: v.total_ventas,
        productos: v.total_facturas,
      }));

      setVentas(formateado);
    }

    cargarDatos();
  }, []);

  // 📊 Totales
  const totalVentas = ventas.reduce((acc, v) => acc + v.total, 0);
  const totalProductos = ventas.reduce((acc, v) => acc + v.productos, 0);

  // 📄 Descargar PDF
  const handleDescargarPDF = () => {
    const ventana = window.open("", "_blank");
    ventana.document.write(`
      <html>
        <head>
          <title>Gráficas Comparativas de Ventas</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; color: #222; }
            h1, h2 { color: #c00; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #999; padding: 8px; text-align: center; }
            th { background-color: #f0f0f0; }
            img { display: block; margin: 0 auto; width: 80px; }
          </style>
        </head>
        <body>
          <img src="/imagenes/android-chrome-192x192.png" />
          <h1>GAMA REPUESTOS QUIBDÓ</h1>
          <h2>GRÁFICAS COMPARATIVAS DE VENTAS</h2>

          <table>
            <tr><th>Mes</th><th>Total (COP)</th><th>Facturas</th></tr>
            ${ventas
              .map(
                (v) =>
                  `<tr><td>${v.mes}</td><td>$${v.total.toLocaleString()}</td><td>${v.productos}</td></tr>`
              )
              .join("")}
          </table>

          <h3 style="text-align:right;">Total Ventas: $${totalVentas.toLocaleString()}</h3>
        </body>
      </html>
    `);
    ventana.document.close();
    ventana.print();
  };

  // 📊 Descargar Excel
  const handleDescargarExcel = () => {
    const encabezado = ["Mes", "Total (COP)", "Facturas"];
    const filas = ventas.map((v) => [v.mes, v.total, v.productos]);
    const contenido = [encabezado, ...filas]
      .map((fila) => fila.join("\t"))
      .join("\n");

    const blob = new Blob([contenido], { type: "text/tab-separated-values" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = "Graficas_Ventas.xls";
    enlace.click();
  };

  return (
    <Container className="py-4">
      <Card className="p-4 bg-dark text-light shadow-lg border-0">
        <h2 className="text-center text-danger mb-4">Gráficas Comparativas de Ventas</h2>

        {/* Botones */}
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

        {/* Estadísticas */}
        <Row className="text-center mb-4">
          <Col>
            <h5>Total de ventas:</h5>
            <h4 className="text-success">$ {totalVentas.toLocaleString()}</h4>
          </Col>
          <Col>
            <h5>Total facturas:</h5>
            <h4 className="text-warning">{totalProductos}</h4>
          </Col>
        </Row>

        {/* Gráfica Barras */}
        <Row className="gy-4">
          <Col md={6}>
            <h5 className="text-center text-light mb-2">Ventas Mensuales (Barras)</h5>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ventas}>
                <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                <XAxis dataKey="mes" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#FF4C4C" name="Total Ventas (COP)" />
              </BarChart>
            </ResponsiveContainer>
          </Col>

          {/* Pastel */}
          <Col md={6}>
            <h5 className="text-center text-light mb-2">Distribución por Mes (Pastel)</h5>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={ventas}
                  dataKey="total"
                  nameKey="mes"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {ventas.map((entry, index) => (
                    <Cell key={index} fill={colores[index % colores.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Col>
        </Row>

        {/* Línea */}
        <Row className="mt-5">
          <Col>
            <h5 className="text-center text-light mb-2">Tendencia de Ventas</h5>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={ventas}>
                <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                <XAxis dataKey="mes" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total" stroke="#FF4C4C" name="Total Ventas (COP)" />
                <Line type="monotone" dataKey="productos" stroke="#00C49F" name="Facturas" />
              </LineChart>
            </ResponsiveContainer>
          </Col>
        </Row>

        {/* Tabla */}
        <Table striped bordered hover variant="dark" responsive className="text-center mt-5">
          <thead>
            <tr>
              <th>#</th>
              <th>Mes</th>
              <th>Total Ventas (COP)</th>
              <th>Facturas</th>
            </tr>
          </thead>
          <tbody>
            {ventas.map((v, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>{v.mes}</td>
                <td>$ {v.total.toLocaleString()}</td>
                <td>{v.productos}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </Container>
  );
}
