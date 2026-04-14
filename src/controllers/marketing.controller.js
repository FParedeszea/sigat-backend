// src/controllers/marketing.controller.js
const { pool } = require('../config/db');

// ── Contactos ─────────────────────────────────────────────────

// GET /api/marketing/contactos
async function getContactos(req, res, next) {
  try {
    const { estado, search } = req.query;
    let sql = `
      SELECT c.*, CONCAT(u.nombres,' ',u.apellidos) AS registrado_por
      FROM contactos_marketing c
      LEFT JOIN usuarios u ON c.id_usuario_reg=u.id_usuario
      WHERE 1=1`;
    const params = [];
    if (estado) { sql += ' AND c.estado=?'; params.push(estado); }
    if (search) {
      sql += ' AND (c.nombres LIKE ? OR c.apellidos LIKE ? OR c.correo LIKE ? OR c.telefono LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    sql += ' ORDER BY c.fecha_contacto DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, total: rows.length, data: rows });
  } catch (err) { next(err); }
}

// POST /api/marketing/contactos
async function createContacto(req, res, next) {
  try {
    const { nombres, apellidos, telefono, correo, canal_origen, interes, fecha_contacto } = req.body;
    const [result] = await pool.query(
      `INSERT INTO contactos_marketing
         (nombres, apellidos, telefono, correo, canal_origen, interes, fecha_contacto, id_usuario_reg)
       VALUES (?,?,?,?,?,?,?,?)`,
      [nombres, apellidos || null, telefono || null, correo || null,
       canal_origen || null, interes || null,
       fecha_contacto || new Date().toISOString().slice(0,10),
       req.user.id_usuario]
    );
    res.status(201).json({ ok: true, message: 'Contacto registrado', id_contacto: result.insertId });
  } catch (err) { next(err); }
}

// PUT /api/marketing/contactos/:id
async function updateContacto(req, res, next) {
  try {
    const { nombres, apellidos, telefono, correo, canal_origen, interes, estado, observaciones } = req.body;
    const [result] = await pool.query(
      `UPDATE contactos_marketing SET
         nombres=?, apellidos=?, telefono=?, correo=?, canal_origen=?,
         interes=?, estado=?, observaciones=?
       WHERE id_contacto=?`,
      [nombres, apellidos || null, telefono || null, correo || null,
       canal_origen || null, interes || null, estado || 'Nuevo',
       observaciones || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Contacto no encontrado' });
    res.json({ ok: true, message: 'Contacto actualizado' });
  } catch (err) { next(err); }
}

// DELETE /api/marketing/contactos/:id
async function deleteContacto(req, res, next) {
  try {
    const [result] = await pool.query(
      'DELETE FROM contactos_marketing WHERE id_contacto=?',
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Contacto no encontrado' });
    res.json({ ok: true, message: 'Contacto eliminado' });
  } catch (err) { next(err); }
}

// ── Información institucional ──────────────────────────────────

// GET /api/marketing/institucional
async function getInstitucional(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM informacion_institucional WHERE activo=1 ORDER BY clave'
    );
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

// PUT /api/marketing/institucional/:clave
async function updateInstitucional(req, res, next) {
  try {
    const { valor, tipo } = req.body;
    const [result] = await pool.query(
      'UPDATE informacion_institucional SET valor=?, tipo=? WHERE clave=?',
      [valor, tipo || 'Texto', req.params.clave]
    );
    if (!result.affectedRows) {
      // Crear si no existe
      await pool.query(
        'INSERT INTO informacion_institucional (clave, valor, tipo) VALUES (?,?,?)',
        [req.params.clave, valor, tipo || 'Texto']
      );
    }
    res.json({ ok: true, message: 'Información actualizada' });
  } catch (err) { next(err); }
}

module.exports = {
  getContactos, createContacto, updateContacto, deleteContacto,
  getInstitucional, updateInstitucional,
};
