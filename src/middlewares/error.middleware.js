// src/middlewares/error.middleware.js
const { validationResult } = require('express-validator');

/**
 * Middleware global de manejo de errores.
 * Se registra al final de todas las rutas en app.js
 */
function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err);

  // Error de duplicado MySQL (código 1062)
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      ok: false,
      message: 'Ya existe un registro con ese valor único (duplicado)',
    });
  }

  // Error de restricción de FK
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      ok: false,
      message: 'No se puede eliminar: el registro está referenciado por otros datos',
    });
  }

  const status = err.status || 500;
  res.status(status).json({
    ok: false,
    message: err.message || 'Error interno del servidor',
  });
}

/**
 * Valida los resultados de express-validator.
 * Coloca este middleware DESPUÉS de los validators en la ruta.
 */
function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      ok: false,
      message: 'Datos de entrada inválidos',
      errors: errors.array().map((e) => ({ campo: e.path, mensaje: e.msg })),
    });
  }
  next();
}

module.exports = { errorHandler, validateRequest };
