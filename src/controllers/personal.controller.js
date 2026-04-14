// src/controllers/personal.controller.js
const { pool } = require('../config/db');

// GET /api/personal
async function getAll(req, res, next) {
  try {
    const { activo, search, id_cargo } = req.query;
    let sql = `
      SELECT p.id_personal, p.dni, p.nombres, p.apellidos, p.sexo,
             p.telefono, p.correo, p.tipo_contrato, p.fecha_ingreso,
             p.fecha_cese, p.activo, c.nombre AS cargo
      FROM personal p
      JOIN cargos c ON p.id_cargo = c.id_cargo
      WHERE 1=1`;
    const params = [];

    if (activo !== undefined) { sql += ' AND p.activo = ?'; params.push(activo); }
    if (id_cargo)             { sql += ' AND p.id_cargo = ?'; params.push(id_cargo); }
    if (search) {
      sql += ' AND (p.nombres LIKE ? OR p.apellidos LIKE ? OR p.dni LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    sql += ' ORDER BY p.apellidos, p.nombres';

    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, total: rows.length, data: rows });
  } catch (err) { next(err); }
}

// GET /api/personal/:id
async function getById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.nombre AS cargo
       FROM personal p JOIN cargos c ON p.id_cargo = c.id_cargo
       WHERE p.id_personal = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ ok: false, message: 'Personal no encontrado' });
    res.json({ ok: true, data: rows[0] });
  } catch (err) { next(err); }
}

// POST /api/personal
async function create(req, res, next) {
  try {
    const {
      id_cargo, id_usuario, dni, nombres, apellidos, sexo,
      fecha_nacimiento, telefono, correo, direccion,
      tipo_contrato, fecha_ingreso, observaciones,
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO personal
         (id_cargo, id_usuario, dni, nombres, apellidos, sexo,
          fecha_nacimiento, telefono, correo, direccion,
          tipo_contrato, fecha_ingreso, observaciones)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [id_cargo, id_usuario || null, dni, nombres, apellidos, sexo,
       fecha_nacimiento || null, telefono || null, correo || null,
       direccion || null, tipo_contrato || 'Honorarios',
       fecha_ingreso, observaciones || null]
    );
    res.status(201).json({ ok: true, message: 'Personal registrado', id_personal: result.insertId });
  } catch (err) { next(err); }
}

// PUT /api/personal/:id
async function update(req, res, next) {
  try {
    const {
      id_cargo, id_usuario, dni, nombres, apellidos, sexo,
      fecha_nacimiento, telefono, correo, direccion,
      tipo_contrato, fecha_ingreso, fecha_cese, activo, observaciones,
    } = req.body;

    const [result] = await pool.query(
      `UPDATE personal SET
         id_cargo=?, id_usuario=?, dni=?, nombres=?, apellidos=?, sexo=?,
         fecha_nacimiento=?, telefono=?, correo=?, direccion=?,
         tipo_contrato=?, fecha_ingreso=?, fecha_cese=?, activo=?, observaciones=?
       WHERE id_personal=?`,
      [id_cargo, id_usuario || null, dni, nombres, apellidos, sexo,
       fecha_nacimiento || null, telefono || null, correo || null,
       direccion || null, tipo_contrato, fecha_ingreso,
       fecha_cese || null, activo ?? 1, observaciones || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Personal no encontrado' });
    res.json({ ok: true, message: 'Personal actualizado' });
  } catch (err) { next(err); }
}

// DELETE /api/personal/:id  (desactivar)
async function remove(req, res, next) {
  try {
    const [result] = await pool.query(
      'UPDATE personal SET activo=0, fecha_cese=CURDATE() WHERE id_personal=?',
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Personal no encontrado' });
    res.json({ ok: true, message: 'Personal dado de baja' });
  } catch (err) { next(err); }
}

// GET /api/personal/cargos
async function getCargos(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM cargos ORDER BY nombre');
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

module.exports = { getAll, getById, create, update, remove, getCargos };
