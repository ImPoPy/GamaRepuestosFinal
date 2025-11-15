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

import { obtenerProyeccionDemanda } from "../services/EstadisticaProyeccionDemanda";

export default function ProyeccionDemanda() {
  const [productos, setProductos] = useState([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 10;

  const colores = ["#FF4C4C", "#FFD23F", "#55C1FF", "#B95EFF", "#4EFFA1", "#FF77C5", "#FF9B3F"];

  useEffect(() => {
    async function cargarDatos() {
      const data = await obtenerProyeccionDemanda();
      const formateado = data.map((p) => ({
        id: p.id_producto,
        nombre: p.nombre_producto,
        categoria: p.nombre_categoria,
        ventas: p.ventas_12_meses,
        stock_actual: p.stock_actual,
        stock_minimo: p.stock_minimo,
        proyeccion: p.demanda_proyectada_3meses,
        estado: p.estado_inventario,
      }));
      setProductos(formateado);
    }
    cargarDatos();
  }, []);

  // Paginación
  const totalPaginas = Math.ceil(productos.length / itemsPorPagina);
  const indexUltimo = paginaActual * itemsPorPagina;
  const indexPrimero = indexUltimo - itemsPorPagina;
  const productosPaginados = productos.slice(indexPrimero, indexUltimo);

  const totalActual = productos.reduce((acc, p) => acc + p.ventas, 0);
  const totalProyectado = productos.reduce((acc, p) => acc + p.proyeccion, 0);
  const diferencia = totalProyectado - totalActual;

  return (
    <Container className="py-4">
      <Card className="p-4 bg-dark text-light shadow-lg border-0">
        <h2 className="text-center text-danger mb-4">Proyección de Demanda</h2>

        {/* Estadísticas rápidas */}
        <Row className="text-center mb-4">
          <Col>
            <h5>Total actual vendido:</h5>
            <h4 className="text-info">{totalActual} unidades</h4>
          </Col>
          <Col>
            <h5>Proyección de demanda:</h5>
            <h4 className="text-success">{totalProyectado} unidades</h4>
          </Col>
          <Col>
            <h5>Crecimiento estimado:</h5>
            <h4 className={diferencia >= 0 ? "text-warning" : "text-danger"}>
              {diferencia >= 0 ? "+" : ""}{diferencia} unidades
            </h4>
          </Col>
        </Row>

        {/* Gráficas */}
        <Row className="gy-4">
          <Col md={6}>
            <h5 className="text-center mb-2">Ventas vs Proyección (Barras)</h5>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={productosPaginados}>
                <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                <XAxis dataKey="nombre" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip />
                <Legend />
                <Bar dataKey="ventas" fill="#FF4C4C" name="Ventas Actuales" />
                <Bar dataKey="proyeccion" fill="#4EFFA1" name="Proyección" />
              </BarChart>
            </ResponsiveContainer>
          </Col>

          <Col md={6}>
            <h5 className="text-center mb-2">Distribución de Proyección (Pastel)</h5>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={productosPaginados}
                  dataKey="proyeccion"
                  nameKey="nombre"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {productosPaginados.map((entry, index) => (
                    <Cell key={index} fill={colores[index % colores.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Col>
        </Row>

        <Row className="mt-5">
          <Col>
            <h5 className="text-center mb-2">Tendencia (Línea)</h5>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={productosPaginados}>
                <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                <XAxis dataKey="nombre" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="ventas" stroke="#FF4C4C" name="Ventas" />
                <Line type="monotone" dataKey="proyeccion" stroke="#00C49F" name="Proyección" />
              </LineChart>
            </ResponsiveContainer>
          </Col>
        </Row>

        {/* Tabla */}
        <Table striped bordered hover variant="dark" responsive className="text-center mt-5">
          <thead>
            <tr>
              <th>#</th>
              <th>Producto</th>
              <th>Ventas 12 meses</th>
              <th>Proyección 3 meses</th>
              <th>Stock Actual</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {productosPaginados.map((p, index) => (
              <tr key={p.id}>
                <td>{indexPrimero + index + 1}</td>
                <td>{p.nombre}</td>
                <td>{p.ventas}</td>
                <td>{p.proyeccion}</td>
                <td>{p.stock_actual}</td>
                <td>{p.estado}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        {/* Paginación extrema */}
        <Row className="mt-3 justify-content-center">
          <Col md="auto" className="text-center">
            <Button
              variant="outline-light"
              className="me-2"
              disabled={paginaActual === 1}
              onClick={() => setPaginaActual(1)}
            >
              « Inicio
            </Button>
            <Button
              variant="outline-light"
              className="me-2"
              disabled={paginaActual === 1}
              onClick={() => setPaginaActual(paginaActual - 1)}
            >
              ‹ Anterior
            </Button>

            <span style={{ margin: "0 10px", fontWeight: "bold" }}>
              {paginaActual} de {totalPaginas}
            </span>

            <Button
              variant="outline-light"
              className="ms-2"
              disabled={paginaActual === totalPaginas}
              onClick={() => setPaginaActual(paginaActual + 1)}
            >
              Siguiente ›
            </Button>
            <Button
              variant="outline-light"
              className="ms-2"
              disabled={paginaActual === totalPaginas}
              onClick={() => setPaginaActual(totalPaginas)}
            >
              Fin »
            </Button>
          </Col>
        </Row>
      </Card>
    </Container>
  );
}
