// src/controllers/dashboard.controller.js
const { pool } = require('../config/db');

// GET /api/dashboard
async function getDashboard(req, res, next) {
  try {
    // 1. Ocupación de pacientes
    const [[ocupacion]] = await pool.query('SELECT * FROM v_ocupacion_actual');

    // 2. Turnos de hoy
    const [turnosHoy] = await pool.query('SELECT * FROM v_turnos_hoy');

    // 3. Ingresos y egresos del mes actual
    const [[finanzasMes]] = await pool.query(`
      SELECT
        SUM(CASE WHEN tipo='Ingreso' THEN monto ELSE 0 END) AS ingresos_mes,
        SUM(CASE WHEN tipo='Egreso'  THEN monto ELSE 0 END) AS egresos_mes,
        SUM(CASE WHEN tipo='Ingreso' THEN monto ELSE -monto END) AS saldo_mes
      FROM movimientos_financieros
      WHERE MONTH(fecha)=MONTH(CURDATE()) AND YEAR(fecha)=YEAR(CURDATE())
    `);

    // 4. Pagos pendientes
    const [[pendientes]] = await pool.query(`
      SELECT COUNT(*) AS total_pendientes,
             SUM(monto_total) AS monto_pendiente
      FROM facturas
      WHERE estado_pago IN ('Pendiente','Parcial')
    `);

    // 5. Personal activo por cargo
    const [personalPorCargo] = await pool.query(`
      SELECT c.nombre AS cargo, COUNT(*) AS cantidad
      FROM personal p JOIN cargos c ON p.id_cargo=c.id_cargo
      WHERE p.activo=1
      GROUP BY c.nombre
      ORDER BY cantidad DESC
    `);

    // 6. Últimos 6 meses financieros
    const [historialFinanciero] = await pool.query(`
      SELECT * FROM v_resumen_financiero_mensual LIMIT 6
    `);

    res.json({
      ok: true,
      data: {
        ocupacion,
        turnosHoy,
        finanzasMes,
        pendientes,
        personalPorCargo,
        historialFinanciero,
      },
    });
  } catch (err) { next(err); }
}

module.exports = { getDashboard };
