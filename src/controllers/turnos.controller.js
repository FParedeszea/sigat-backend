// src/controllers/turnos.controller.js
const { pool } = require('../config/db');

// GET /api/turnos  (con filtros: fecha, id_personal, estado)
async function getAll(req, res, next) {
  try {
    const { fecha, fecha_inicio, fecha_fin, id_personal, estado } = req.query;
    let sql = `
      SELECT t.id_turno, t.fecha, t.estado, t.observaciones,
             CONCAT(p.nombres,' ',p.apellidos) AS personal,
             c.nombre AS cargo,
             tt.nombre AS tipo_turno, tt.hora_inicio, tt.hora_fin
      FROM turnos t
      JOIN personal    p  ON t.id_personal   = p.id_personal
      JOIN cargos      c  ON p.id_cargo      = c.id_cargo
      JOIN tipos_turno tt ON t.id_tipo_turno = tt.id_tipo_turno
      WHERE 1=1`;
    const params = [];

    if (fecha)        { sql += ' AND t.fecha = ?';           params.push(fecha); }
    if (fecha_inicio) { sql += ' AND t.fecha >= ?';          params.push(fecha_inicio); }
    if (fecha_fin)    { sql += ' AND t.fecha <= ?';          params.push(fecha_fin); }
    if (id_personal)  { sql += ' AND t.id_personal = ?';     params.push(id_personal); }
    if (estado)       { sql += ' AND t.estado = ?';          params.push(estado); }

    sql += ' ORDER BY t.fecha DESC, tt.hora_inicio';

    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, total: rows.length, data: rows });
  } catch (err) { next(err); }
}

// GET /api/turnos/hoy
async function getHoy(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM v_turnos_hoy');
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

// GET /api/turnos/:id
async function getById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT t.*, CONCAT(p.nombres,' ',p.apellidos) AS personal,
              tt.nombre AS tipo_turno, tt.hora_inicio, tt.hora_fin
       FROM turnos t
       JOIN personal    p  ON t.id_personal   = p.id_personal
       JOIN tipos_turno tt ON t.id_tipo_turno = tt.id_tipo_turno
       WHERE t.id_turno = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ ok: false, message: 'Turno no encontrado' });
    res.json({ ok: true, data: rows[0] });
  } catch (err) { next(err); }
}

// POST /api/turnos
async function create(req, res, next) {
  try {
    const { id_personal, id_tipo_turno, fecha, observaciones } = req.body;

    // Verificar que el personal existe y está activo
    const [pers] = await pool.query(
      'SELECT id_personal FROM personal WHERE id_personal=? AND activo=1',
      [id_personal]
    );
    if (!pers.length) {
      return res.status(400).json({ ok: false, message: 'Personal no encontrado o inactivo' });
    }

    const [result] = await pool.query(
      `INSERT INTO turnos (id_personal, id_tipo_turno, fecha, observaciones, id_usuario_reg)
       VALUES (?,?,?,?,?)`,
      [id_personal, id_tipo_turno, fecha, observaciones || null, req.user.id_usuario]
    );
    res.status(201).json({ ok: true, message: 'Turno asignado', id_turno: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ ok: false, message: 'Este personal ya tiene ese turno en esa fecha' });
    }
    next(err);
  }
}

// PUT /api/turnos/:id
async function update(req, res, next) {
  try {
    const { id_personal, id_tipo_turno, fecha, estado, observaciones } = req.body;
    const [result] = await pool.query(
      'UPDATE turnos SET id_personal=?, id_tipo_turno=?, fecha=?, estado=?, observaciones=? WHERE id_turno=?',
      [id_personal, id_tipo_turno, fecha, estado || 'Programado', observaciones || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Turno no encontrado' });
    res.json({ ok: true, message: 'Turno actualizado' });
  } catch (err) { next(err); }
}

// DELETE /api/turnos/:id
async function remove(req, res, next) {
  try {
    const [result] = await pool.query(
      "UPDATE turnos SET estado='Cancelado' WHERE id_turno=?",
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Turno no encontrado' });
    res.json({ ok: true, message: 'Turno cancelado' });
  } catch (err) { next(err); }
}

// GET /api/turnos/tipos
async function getTipos(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM tipos_turno ORDER BY hora_inicio');
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
}

module.exports = { getAll, getHoy, getById, create, update, remove, getTipos };
