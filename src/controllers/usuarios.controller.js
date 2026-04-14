// src/controllers/usuarios.controller.js
const bcrypt   = require('bcryptjs');
const { pool } = require('../config/db');

// GET /api/usuarios
async function getAll(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.nombres, u.apellidos, u.correo, u.username,
              u.activo, u.ultimo_acceso, u.fecha_creacion, r.nombre AS rol
       FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol
       ORDER BY u.apellidos, u.nombres`
    );
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

// GET /api/usuarios/:id
async function getById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.nombres, u.apellidos, u.correo, u.username,
              u.activo, u.ultimo_acceso, u.fecha_creacion, r.id_rol, r.nombre AS rol
       FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.id_usuario = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ ok: false, message: 'Usuario no encontrado' });
    res.json({ ok: true, data: rows[0] });
  } catch (err) { next(err); }
}

// POST /api/usuarios
async function create(req, res, next) {
  try {
    const { id_rol, nombres, apellidos, correo, username, password } = req.body;
    const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const hash   = await bcrypt.hash(password, rounds);

    const [result] = await pool.query(
      `INSERT INTO usuarios (id_rol, nombres, apellidos, correo, username, password_hash)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_rol, nombres, apellidos, correo, username, hash]
    );
    res.status(201).json({ ok: true, message: 'Usuario creado', id_usuario: result.insertId });
  } catch (err) { next(err); }
}

// PUT /api/usuarios/:id
async function update(req, res, next) {
  try {
    const { id_rol, nombres, apellidos, correo, username, activo } = req.body;
    const [result] = await pool.query(
      `UPDATE usuarios SET id_rol=?, nombres=?, apellidos=?, correo=?, username=?, activo=?
       WHERE id_usuario=?`,
      [id_rol, nombres, apellidos, correo, username, activo ?? 1, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Usuario no encontrado' });
    res.json({ ok: true, message: 'Usuario actualizado' });
  } catch (err) { next(err); }
}

// DELETE /api/usuarios/:id  (desactivar, no borrar)
async function remove(req, res, next) {
  try {
    if (req.user.id_usuario == req.params.id) {
      return res.status(400).json({ ok: false, message: 'No puedes desactivar tu propia cuenta' });
    }
    const [result] = await pool.query(
      'UPDATE usuarios SET activo = 0 WHERE id_usuario = ?',
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Usuario no encontrado' });
    res.json({ ok: true, message: 'Usuario desactivado' });
  } catch (err) { next(err); }
}

// GET /api/usuarios/roles
async function getRoles(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM roles ORDER BY id_rol');
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

module.exports = { getAll, getById, create, update, remove, getRoles };
