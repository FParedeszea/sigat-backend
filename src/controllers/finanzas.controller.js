// src/controllers/finanzas.controller.js
const { pool } = require('../config/db');

// GET /api/finanzas
async function getAll(req, res, next) {
  try {
    const { tipo, fecha_inicio, fecha_fin, id_categoria } = req.query;
    let sql = `
      SELECT m.id_movimiento, m.tipo, m.concepto, m.monto, m.fecha,
             m.comprobante, m.observaciones, m.fecha_creacion,
             cat.nombre AS categoria,
             CONCAT(u.nombres,' ',u.apellidos) AS registrado_por
      FROM movimientos_financieros m
      JOIN categorias_movimiento cat ON m.id_categoria = cat.id_categoria
      LEFT JOIN usuarios u ON m.id_usuario_reg = u.id_usuario
      WHERE 1=1`;
    const params = [];

    if (tipo)         { sql += ' AND m.tipo = ?';          params.push(tipo); }
    if (id_categoria) { sql += ' AND m.id_categoria = ?';  params.push(id_categoria); }
    if (fecha_inicio) { sql += ' AND m.fecha >= ?';        params.push(fecha_inicio); }
    if (fecha_fin)    { sql += ' AND m.fecha <= ?';        params.push(fecha_fin); }

    sql += ' ORDER BY m.fecha DESC, m.id_movimiento DESC';

    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, total: rows.length, data: rows });
  } catch (err) { next(err); }
}

// GET /api/finanzas/:id
async function getById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT m.*, cat.nombre AS categoria
       FROM movimientos_financieros m
       JOIN categorias_movimiento cat ON m.id_categoria=cat.id_categoria
       WHERE m.id_movimiento=?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ ok: false, message: 'Movimiento no encontrado' });
    res.json({ ok: true, data: rows[0] });
  } catch (err) { next(err); }
}

// POST /api/finanzas
async function create(req, res, next) {
  try {
    const { id_categoria, tipo, concepto, monto, fecha, comprobante, observaciones } = req.body;
    const [result] = await pool.query(
      `INSERT INTO movimientos_financieros
         (id_categoria, id_usuario_reg, tipo, concepto, monto, fecha, comprobante, observaciones)
       VALUES (?,?,?,?,?,?,?,?)`,
      [id_categoria, req.user.id_usuario, tipo, concepto, monto,
       fecha, comprobante || null, observaciones || null]
    );
    res.status(201).json({ ok: true, message: 'Movimiento registrado', id_movimiento: result.insertId });
  } catch (err) { next(err); }
}

// PUT /api/finanzas/:id
async function update(req, res, next) {
  try {
    const { id_categoria, tipo, concepto, monto, fecha, comprobante, observaciones } = req.body;
    const [result] = await pool.query(
      `UPDATE movimientos_financieros SET
         id_categoria=?, tipo=?, concepto=?, monto=?, fecha=?,
         comprobante=?, observaciones=?
       WHERE id_movimiento=?`,
      [id_categoria, tipo, concepto, monto, fecha,
       comprobante || null, observaciones || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Movimiento no encontrado' });
    res.json({ ok: true, message: 'Movimiento actualizado' });
  } catch (err) { next(err); }
}

// DELETE /api/finanzas/:id
async function remove(req, res, next) {
  try {
    const [result] = await pool.query(
      'DELETE FROM movimientos_financieros WHERE id_movimiento=?',
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Movimiento no encontrado' });
    res.json({ ok: true, message: 'Movimiento eliminado' });
  } catch (err) { next(err); }
}

// GET /api/finanzas/resumen-mensual
async function getResumenMensual(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM v_resumen_financiero_mensual LIMIT 24');
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

// GET /api/finanzas/categorias
async function getCategorias(req, res, next) {
  try {
    const { tipo } = req.query;
    let sql = 'SELECT * FROM categorias_movimiento WHERE 1=1';
    const params = [];
    if (tipo) { sql += ' AND tipo = ?'; params.push(tipo); }
    sql += ' ORDER BY tipo, nombre';
    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

module.exports = { getAll, getById, create, update, remove, getResumenMensual, getCategorias };
