// src/controllers/facturacion.controller.js
const { pool } = require('../config/db');

// GET /api/facturacion
async function getAll(req, res, next) {
  try {
    const { id_paciente, estado_pago, mes, anio } = req.query;
    let sql = `
      SELECT f.id_factura, f.periodo_mes, f.periodo_anio, f.monto_total,
             f.estado_pago, f.fecha_emision, f.fecha_vencimiento, f.fecha_pago,
             CONCAT(p.nombres,' ',p.apellidos) AS paciente, p.dni
      FROM facturas f
      JOIN pacientes p ON f.id_paciente = p.id_paciente
      WHERE 1=1`;
    const params = [];

    if (id_paciente) { sql += ' AND f.id_paciente = ?';    params.push(id_paciente); }
    if (estado_pago) { sql += ' AND f.estado_pago = ?';    params.push(estado_pago); }
    if (mes)         { sql += ' AND f.periodo_mes = ?';    params.push(mes); }
    if (anio)        { sql += ' AND f.periodo_anio = ?';   params.push(anio); }

    sql += ' ORDER BY f.periodo_anio DESC, f.periodo_mes DESC, p.apellidos';

    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, total: rows.length, data: rows });
  } catch (err) { next(err); }
}

// GET /api/facturacion/:id
async function getById(req, res, next) {
  try {
    const [[factura]] = await pool.query(
      `SELECT f.*, CONCAT(p.nombres,' ',p.apellidos) AS paciente
       FROM facturas f JOIN pacientes p ON f.id_paciente=p.id_paciente
       WHERE f.id_factura=?`,
      [req.params.id]
    );
    if (!factura) return res.status(404).json({ ok: false, message: 'Factura no encontrada' });

    const [detalle] = await pool.query(
      `SELECT d.*, cp.nombre AS concepto_nombre
       FROM detalle_factura d
       JOIN conceptos_pago cp ON d.id_concepto=cp.id_concepto
       WHERE d.id_factura=?`,
      [req.params.id]
    );
    res.json({ ok: true, data: { ...factura, detalle } });
  } catch (err) { next(err); }
}

// POST /api/facturacion
async function create(req, res, next) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const {
      id_paciente, periodo_mes, periodo_anio,
      fecha_emision, fecha_vencimiento, observaciones, items,
    } = req.body;

    // Calcular monto total
    const monto_total = items.reduce((sum, i) => sum + i.cantidad * i.precio_unitario, 0);

    const [res1] = await conn.query(
      `INSERT INTO facturas
         (id_paciente, id_usuario_reg, periodo_mes, periodo_anio,
          monto_total, fecha_emision, fecha_vencimiento, observaciones)
       VALUES (?,?,?,?,?,?,?,?)`,
      [id_paciente, req.user.id_usuario, periodo_mes, periodo_anio,
       monto_total, fecha_emision || new Date().toISOString().slice(0,10),
       fecha_vencimiento || null, observaciones || null]
    );
    const id_factura = res1.insertId;

    // Insertar detalle
    for (const item of items) {
      await conn.query(
        `INSERT INTO detalle_factura (id_factura, id_concepto, descripcion, cantidad, precio_unitario)
         VALUES (?,?,?,?,?)`,
        [id_factura, item.id_concepto, item.descripcion || null,
         item.cantidad, item.precio_unitario]
      );
    }

    // Registrar como ingreso en movimientos financieros
    await conn.query(
      `INSERT INTO movimientos_financieros
         (id_categoria, id_usuario_reg, id_factura, tipo, concepto, monto, fecha)
       VALUES (1, ?, ?, 'Ingreso', 'Factura de servicio', ?, CURDATE())`,
      [req.user.id_usuario, id_factura, monto_total]
    );

    await conn.commit();
    res.status(201).json({ ok: true, message: 'Factura creada', id_factura });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

// PUT /api/facturacion/:id/pago  — registrar pago
async function registrarPago(req, res, next) {
  try {
    const { estado_pago, fecha_pago, observaciones } = req.body;
    const [result] = await pool.query(
      `UPDATE facturas SET estado_pago=?, fecha_pago=?, observaciones=?
       WHERE id_factura=?`,
      [estado_pago, fecha_pago || new Date().toISOString().slice(0,10),
       observaciones || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Factura no encontrada' });
    res.json({ ok: true, message: 'Pago registrado' });
  } catch (err) { next(err); }
}

// GET /api/facturacion/pendientes  — facturas vencidas o pendientes
async function getPendientes(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT f.id_factura, f.monto_total, f.estado_pago, f.fecha_vencimiento,
             CONCAT(p.nombres,' ',p.apellidos) AS paciente
      FROM facturas f
      JOIN pacientes p ON f.id_paciente = p.id_paciente
      WHERE f.estado_pago IN ('Pendiente','Parcial')
        AND p.estado = 'Activo'
      ORDER BY f.fecha_vencimiento ASC
    `);
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

// GET /api/facturacion/conceptos
async function getConceptos(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM conceptos_pago ORDER BY nombre');
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

// GET /api/facturacion/mes-actual
async function getMesActual(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM v_pagos_mes_actual');
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

module.exports = { getAll, getById, create, registrarPago, getPendientes, getConceptos, getMesActual };
