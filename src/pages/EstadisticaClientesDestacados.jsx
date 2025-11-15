import React, { useEffect, useState } from "react";
import { Container, Card, Row, Col, Table, Button } from "react-bootstrap";
import {
  BarChart, Bar, PieChart, Pie, LineChart, Line,
  XAxis, YAxis, Tooltip, Legend, CartesianGrid,
  ResponsiveContainer, Cell
} from "recharts";

import { obtenerClientesDestacados } from "../services/EstadisticaClientesDestacados";

export default function EstadisticaClientesDestacados() {
  const [clientes, setClientes] = useState([]);
  const [cantidad, setCantidad] = useState("10");
  const [filtro, setFiltro] = useState("mas-compras");

  const colores = ["#FF4C4C", "#FF9B3F", "#FFD23F", "#55C1FF", "#B95EFF", "#4EFFA1", "#FF77C5"];

  useEffect(() => {
    obtenerClientesDestacados().then((data) => {
      if (Array.isArray(data)) setClientes(data);
    });
  }, []);

  // --------------------------
  // FILTRO PRINCIPAL
  // --------------------------
  const ordenar = [...clientes].sort((a, b) => {
    if (filtro === "mas-compras") return b.total_compras - a.total_compras;
    if (filtro === "mas-facturas") return b.total_facturas - a.total_facturas;
    return 0;
  });

  const limite = cantidad === "todos" ? ordenar : ordenar.slice(0, Number(cantidad));

  // --------------------------
  // EXPORTAR PDF
  // --------------------------
  const handlePDF = () => {
    const w = window.open("", "_blank");
    w.document.write(`
      <html>
      <head><title>Clientes Destacados</title></head>
      <body>
      <h1>Reporte de Clientes Destacados</h1>
      <table border="1" width="100%" style="border-collapse: collapse;">
          <tr>
            <th>Cliente</th>
            <th>Total Facturas</th>
            <th>Total Compras</th>
            <th>Días desde última compra</th>
            <th>Promedio de Compra</th>
          </tr>
          ${limite.map(c => `
            <tr>
              <td>${c.nombre} ${c.apellido}</td>
              <td>${c.total_facturas}</td>
              <td>$${c.total_compras.toLocaleString()}</td>
              <td>${c.dias_desde_ultima_compra}</td>
              <td>$${c.promedio_por_compra.toLocaleString()}</td>
            </tr>`).join("")}
      </table>
      </body>
      </html>
    `);
    w.document.close();
    w.print();
  };

  // --------------------------
  // EXPORTAR EXCEL
  // --------------------------
  const handleExcel = () => {
    const encabezado = ["Cliente", "Facturas", "Total Compras", "Días sin Comprar", "Promedio de Compra"];
    const filas = limite.map((c) => [
      `${c.nombre} ${c.apellido}`,
      c.total_facturas,
      c.total_compras,
      c.dias_desde_ultima_compra,
      c.promedio_por_compra
    ]);

    const contenido = [encabezado, ...filas].map((fila) => fila.join("\t")).join("\n");
    const blob = new Blob([contenido], { type: "text/tab-separated-values" });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Clientes_Destacados.xls";
    a.click();
  };

  return (
    <Container className="py-4">
      <Card className="p-4 bg-dark text-light shadow-lg border-0">

        <h2 className="text-center text-danger mb-4">Clientes Destacados</h2>

        {/* FILTROS */}
        <Row className="mb-4 text-center">
          <Col md={4}>
            <label className="fw-bold">Cantidad</label>
            <select className="form-select" value={cantidad} onChange={e => setCantidad(e.target.value)}>
              <option value="5">Top 5</option>
              <option value="10">Top 10</option>
              <option value="todos">Todos</option>
            </select>
          </Col>

          <Col md={4}>
            <label className="fw-bold">Filtrar por:</label>
            <select className="form-select" value={filtro} onChange={e => setFiltro(e.target.value)}>
              <option value="mas-compras">Mayor gasto</option>
              <option value="mas-facturas">Más compras realizadas</option>
            </select>
          </Col>

          <Col md={4} className="mt-4 mt-md-0">
            <Button className="me-2" variant="outline-light" onClick={handlePDF}>📄 PDF</Button>
            <Button variant="outline-success" onClick={handleExcel}>📊 Excel</Button>
          </Col>
        </Row>

        {/* GRÁFICA BARRAS */}
        <h5 className="text-center mb-3">Total de Compras por Cliente</h5>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={limite}>
            <CartesianGrid strokeDasharray="3 3" stroke="#555" />
            <XAxis dataKey="nombre" stroke="#ccc" />
            <YAxis stroke="#ccc" />
            <Tooltip />
            <Bar dataKey="total_compras" fill="#FF4C4C" />
          </BarChart>
        </ResponsiveContainer>

        {/* TABLA */}
        <Table striped bordered hover variant="dark" className="mt-4 text-center">
          <thead>
            <tr>
              <th>#</th>
              <th>Cliente</th>
              <th>Total Facturas</th>
              <th>Total Compras</th>
              <th>Días sin Comprar</th>
              <th>Promedio Compra</th>
            </tr>
          </thead>
          <tbody>
            {limite.map((c, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{c.nombre} {c.apellido}</td>
                <td>{c.total_facturas}</td>
                <td>$ {c.total_compras.toLocaleString()}</td>
                <td>{c.dias_desde_ultima_compra}</td>
                <td>$ {c.promedio_por_compra.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </Table>

      </Card>
    </Container>
  );
}
