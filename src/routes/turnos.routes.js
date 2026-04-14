// src/routes/turnos.routes.js
const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/turnos.controller');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/error.middleware');

const auth        = [verifyToken];
const adminOAdmin = [verifyToken, authorize('Administrador', 'Administrativo')];

const turnoValidators = [
  body('id_personal').isInt({ min: 1 }).withMessage('Personal inválido'),
  body('id_tipo_turno').isInt({ min: 1 }).withMessage('Tipo de turno inválido'),
  body('fecha').isDate().withMessage('Fecha inválida'),
  validateRequest,
];

router.get('/tipos',   ...auth, ctrl.getTipos);
router.get('/hoy',     ...auth, ctrl.getHoy);
router.get('/',        ...auth, ctrl.getAll);
router.get('/:id',     ...auth, ctrl.getById);
router.post('/',       ...adminOAdmin, turnoValidators, ctrl.create);
router.put('/:id',     ...adminOAdmin, ctrl.update);
router.delete('/:id',  ...adminOAdmin, ctrl.remove);

module.exports = router;
