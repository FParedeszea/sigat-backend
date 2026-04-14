// src/controllers/pacientes.controller.js
const { pool } = require('../config/db');

// GET /api/pacientes
async function getAll(req, res, next) {
  try {
    const { estado, search } = req.query;
    let sql = `
      SELECT p.id_paciente, p.dni, p.nombres, p.apellidos, p.sexo,
             p.fecha_nacimiento, p.fecha_ingreso, p.fecha_egreso,
             p.estado, p.nivel_dependencia, p.telefono,
             CONCAT(r.nombres,' ',r.apellidos) AS responsable,
             r.telefono AS tel_responsable
      FROM pacientes p
      LEFT JOIN responsables r ON p.id_responsable = r.id_responsable
      WHERE 1=1`;
    const params = [];

    if (estado) { sql += ' AND p.estado = ?'; params.push(estado); }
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

// GET /api/pacientes/:id
async function getById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, CONCAT(r.nombres,' ',r.apellidos) AS responsable_nombre,
              r.telefono AS responsable_telefono, r.parentesco
       FROM pacientes p
       LEFT JOIN responsables r ON p.id_responsable = r.id_responsable
       WHERE p.id_paciente = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ ok: false, message: 'Paciente no encontrado' });
    res.json({ ok: true, data: rows[0] });
  } catch (err) { next(err); }
}

// POST /api/pacientes
async function create(req, res, next) {
  try {
    const {
      id_responsable, dni, nombres, apellidos, sexo, fecha_nacimiento,
      telefono, correo, direccion_origen, fecha_ingreso,
      nivel_dependencia, observaciones_medicas, observaciones,
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO pacientes
         (id_responsable, dni, nombres, apellidos, sexo, fecha_nacimiento,
          telefono, correo, direccion_origen, fecha_ingreso,
          nivel_dependencia, observaciones_medicas, observaciones)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [id_responsable || null, dni, nombres, apellidos, sexo, fecha_nacimiento,
       telefono || null, correo || null, direccion_origen || null, fecha_ingreso,
       nivel_dependencia || 'Semidependiente', observaciones_medicas || null, observaciones || null]
    );
    res.status(201).json({ ok: true, message: 'Paciente registrado', id_paciente: result.insertId });
  } catch (err) { next(err); }
}

// PUT /api/pacientes/:id
async function update(req, res, next) {
  try {
    const {
      id_responsable, dni, nombres, apellidos, sexo, fecha_nacimiento,
      telefono, correo, direccion_origen, fecha_ingreso, fecha_egreso,
      estado, nivel_dependencia, observaciones_medicas, observaciones,
    } = req.body;

    const [result] = await pool.query(
      `UPDATE pacientes SET
         id_responsable=?, dni=?, nombres=?, apellidos=?, sexo=?,
         fecha_nacimiento=?, telefono=?, correo=?, direccion_origen=?,
         fecha_ingreso=?, fecha_egreso=?, estado=?, nivel_dependencia=?,
         observaciones_medicas=?, observaciones=?
       WHERE id_paciente=?`,
      [id_responsable || null, dni, nombres, apellidos, sexo, fecha_nacimiento,
       telefono || null, correo || null, direccion_origen || null, fecha_ingreso,
       fecha_egreso || null, estado || 'Activo', nivel_dependencia,
       observaciones_medicas || null, observaciones || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Paciente no encontrado' });
    res.json({ ok: true, message: 'Paciente actualizado' });
  } catch (err) { next(err); }
}

// DELETE /api/pacientes/:id  (cambiar estado a Alta)
async function remove(req, res, next) {
  try {
    const [result] = await pool.query(
      "UPDATE pacientes SET estado='Alta', fecha_egreso=CURDATE() WHERE id_paciente=?",
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Paciente no encontrado' });
    res.json({ ok: true, message: 'Paciente dado de alta' });
  } catch (err) { next(err); }
}

// ── Responsables ──────────────────────────────────────────────

// GET /api/pacientes/responsables
async function getResponsables(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM responsables ORDER BY apellidos');
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

// POST /api/pacientes/responsables
async function createResponsable(req, res, next) {
  try {
    const { dni, nombres, apellidos, parentesco, telefono, telefono_alt, correo, direccion } = req.body;
    const [result] = await pool.query(
      'INSERT INTO responsables (dni, nombres, apellidos, parentesco, telefono, telefono_alt, correo, direccion) VALUES (?,?,?,?,?,?,?,?)',
      [dni, nombres, apellidos, parentesco || null, telefono || null, telefono_alt || null, correo || null, direccion || null]
    );
    res.status(201).json({ ok: true, message: 'Responsable registrado', id_responsable: result.insertId });
  } catch (err) { next(err); }
}

module.exports = { getAll, getById, create, update, remove, getResponsables, createResponsable };
