// src/controllers/auth.controller.js
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { pool } = require('../config/db');

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.username, u.password_hash, u.activo,
              u.nombres, u.apellidos, r.id_rol, r.nombre AS nombre_rol
       FROM usuarios u
       JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.username = ?`,
      [username]
    );

    if (!rows.length) {
      return res.status(401).json({ ok: false, message: 'Credenciales incorrectas' });
    }

    const user = rows[0];

    if (!user.activo) {
      return res.status(403).json({ ok: false, message: 'Usuario desactivado' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ ok: false, message: 'Credenciales incorrectas' });
    }

    // Actualizar último acceso
    await pool.query(
      'UPDATE usuarios SET ultimo_acceso = NOW() WHERE id_usuario = ?',
      [user.id_usuario]
    );

    // Registrar log de sesión
    await pool.query(
      'INSERT INTO sesiones_log (id_usuario, accion, ip_address, user_agent) VALUES (?, "Login", ?, ?)',
      [user.id_usuario, req.ip, req.headers['user-agent']]
    );

    const token = jwt.sign(
      {
        id_usuario: user.id_usuario,
        username:   user.username,
        id_rol:     user.id_rol,
        nombre_rol: user.nombre_rol,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '30m' }
    );

    return res.json({
      ok: true,
      token,
      user: {
        id_usuario: user.id_usuario,
        nombres:    user.nombres,
        apellidos:  user.apellidos,
        username:   user.username,
        rol:        user.nombre_rol,
      },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/logout
async function logout(req, res, next) {
  try {
    await pool.query(
      'INSERT INTO sesiones_log (id_usuario, accion, ip_address, user_agent) VALUES (?, "Logout", ?, ?)',
      [req.user.id_usuario, req.ip, req.headers['user-agent']]
    );
    return res.json({ ok: true, message: 'Sesión cerrada correctamente' });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
async function me(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.nombres, u.apellidos, u.correo, u.username,
              u.ultimo_acceso, r.nombre AS rol
       FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.id_usuario = ?`,
      [req.user.id_usuario]
    );
    if (!rows.length) return res.status(404).json({ ok: false, message: 'Usuario no encontrado' });
    return res.json({ ok: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/change-password
async function changePassword(req, res, next) {
  try {
    const { password_actual, password_nuevo } = req.body;

    const [rows] = await pool.query(
      'SELECT password_hash FROM usuarios WHERE id_usuario = ?',
      [req.user.id_usuario]
    );
    if (!rows.length) return res.status(404).json({ ok: false, message: 'Usuario no encontrado' });

    const match = await bcrypt.compare(password_actual, rows[0].password_hash);
    if (!match) return res.status(400).json({ ok: false, message: 'Contraseña actual incorrecta' });

    const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const hash   = await bcrypt.hash(password_nuevo, rounds);

    await pool.query(
      'UPDATE usuarios SET password_hash = ? WHERE id_usuario = ?',
      [hash, req.user.id_usuario]
    );
    return res.json({ ok: true, message: 'Contraseña actualizada correctamente' });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout, me, changePassword };
