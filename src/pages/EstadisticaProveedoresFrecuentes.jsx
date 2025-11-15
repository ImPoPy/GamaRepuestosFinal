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

import { obtenerProveedoresFrecuentes } from "../services/EstadisticaProveedoresFrecuentes";

export default function EstadisticaProveedoresFrecuentes() {
  const [proveedores, setProveedores] = useState([]);

  const colores = [
    "#FF4C4C",
    "#FF9B3F",
    "#FFD23F",
    "#55C1FF",
    "#B95EFF",
    "#4EFFA1",
    "#FF77C5",
  ];

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const data = await obtenerProveedoresFrecuentes();

    // adaptamos formato
    const adaptado = data.map((p) => ({
      nombre: `${p.nombre} ${p.apellido}`,
      pedidos: p.total_pedidos,
      total: p.total_comprado,
      promedio: p.promedio_por_pedido,
      ultimo: p.ultimo_pedido,
      dias: p.dias_desde_ultimo_pedido,
      nit: p.nit,
      ciudad: p.ciudad,
    }));

    setProveedores(adaptado);
  };

  // Totales
  const totalPedidos = proveedores.reduce((acc, p) => acc + p.pedidos, 0);
  const totalCompras = proveedores.reduce((acc, p) => acc + p.total, 0);

  // PDF
  const handleDescargarPDF = () => {
    const ventana = window.open("", "_blank");
    ventana.document.write(`
      <html>
        <head>
          <title>Proveedores Frecuentes</title>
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
          <img src="/imagenes/android-chrome-192x192.png" alt="Logo">
          <h1>GAMA REPUESTOS QUIBDÓ</h1>
          <h2>PROVEEDORES MÁS FRECUENTES</h2>
          <table>
            <tr><th>Proveedor</th><th>Pedidos</th><th>Total (COP)</th></tr>
            ${proveedores
              .map(
                (p) =>
                  `<tr><td>${p.nombre}</td><td>${p.pedidos}</td><td>$${p.total.toLocaleString()}</td></tr>`
              )
              .join("")}
          </table>
          <h3 style="text-align:right;margin-top:15px;">Total Comprado: $${totalCompras.toLocaleString()}</h3>
        </body>
      </html>
    `);
    ventana.document.close();
    ventana.print();
  };

  // Excel
  const handleDescargarExcel = () => {
    const encabezado = ["Proveedor", "Pedidos", "Total (COP)"];
    const filas = proveedores.map((p) => [p.nombre, p.pedidos, p.total]);
    const contenido = [encabezado, ...filas]
      .map((fila) => fila.join("\t"))
      .join("\n");

    const blob = new Blob([contenido], { type: "text/tab-separated-values" });

    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = "Proveedores_Frecuentes.xls";
    enlace.click();
  };

  return (
    <Container className="py-4">
      <Card className="p-4 bg-dark text-light shadow-lg border-0">
        <h2 className="text-center text-danger mb-4">Proveedores Frecuentes</h2>

        {/* Botones */}
        <Row className="mb-4 justify-content-end">
          <Col md="auto">
            <Button variant="outline-light" className="me-2" onClick={handleDescargarPDF}>
              📄 PDF
            </Button>
            <Button variant="outline-success" onClick={handleDescargarExcel}>
              📊 Excel
            </Button>
          </Col>
        </Row>

        {/* Stats rápidas */}
        <Row className="text-center mb-4">
          <Col>
            <h5>Total proveedores:</h5>
            <h4 className="text-warning">{proveedores.length}</h4>
          </Col>
          <Col>
            <h5>Total pedidos:</h5>
            <h4 className="text-info">{totalPedidos}</h4>
          </Col>
          <Col>
            <h5>Total comprado:</h5>
            <h4 className="text-success">$ {totalCompras.toLocaleString()}</h4>
          </Col>
        </Row>

        {/* Gráficas */}
        <Row className="gy-4">
          <Col md={6}>
            <h5 className="text-center text-light mb-2">Pedidos por proveedor</h5>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={proveedores}>
                <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                <XAxis dataKey="nombre" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip />
                <Legend />
                <Bar dataKey="pedidos" fill="#FF4C4C" />
              </BarChart>
            </ResponsiveContainer>
          </Col>

          <Col md={6}>
            <h5 className="text-center text-light mb-2">Distribución de pedidos</h5>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={proveedores} dataKey="pedidos" nameKey="nombre" outerRadius={100} label>
                  {proveedores.map((_, i) => (
                    <Cell key={i} fill={colores[i % colores.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </Col>
        </Row>

        {/* Línea de tendencia */}
        <Row className="mt-5">
          <Col>
            <h5 className="text-center text-light mb-2">Tendencia de compras</h5>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={proveedores}>
                <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                <XAxis dataKey="nombre" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip />
                <Legend />
                <Line dataKey="pedidos" stroke="#FF4C4C" />
                <Line dataKey="total" stroke="#00C49F" />
              </LineChart>
            </ResponsiveContainer>
          </Col>
        </Row>

        {/* Tabla */}
        <Table striped bordered hover variant="dark" className="mt-4 text-center">
          <thead>
            <tr>
              <th>#</th>
              <th>Proveedor</th>
              <th>NIT</th>
              <th>Ciudad</th>
              <th>Pedidos</th>
              <th>Total (COP)</th>
              <th>Promedio</th>
              <th>Último Pedido</th>
              <th>Días Sin Comprar</th>
            </tr>
          </thead>
          <tbody>
            {proveedores.map((p, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{p.nombre}</td>
                <td>{p.nit}</td>
                <td>{p.ciudad}</td>
                <td>{p.pedidos}</td>
                <td>$ {p.total.toLocaleString()}</td>
                <td>$ {p.promedio.toLocaleString()}</td>
                <td>{p.ultimo || "—"}</td>
                <td>{p.dias}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </Container>
  );
}
