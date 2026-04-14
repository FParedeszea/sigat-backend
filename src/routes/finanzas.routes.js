// src/routes/finanzas.routes.js
const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/finanzas.controller');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/error.middleware');

const auth        = [verifyToken];
const adminOAdmin = [verifyToken, authorize('Administrador', 'Administrativo')];

const movValidators = [
  body('id_categoria').isInt({ min: 1 }),
  body('tipo').isIn(['Ingreso', 'Egreso']),
  body('concepto').trim().notEmpty(),
  body('monto').isFloat({ min: 0.01 }).withMessage('El monto debe ser mayor a 0'),
  body('fecha').isDate(),
  validateRequest,
];

router.get('/categorias',       ...auth, ctrl.getCategorias);
router.get('/resumen-mensual',  ...auth, ctrl.getResumenMensual);
router.get('/',                 ...auth, ctrl.getAll);
router.get('/:id',              ...auth, ctrl.getById);
router.post('/',                ...adminOAdmin, movValidators, ctrl.create);
router.put('/:id',              ...adminOAdmin, ctrl.update);
router.delete('/:id',           ...adminOAdmin, ctrl.remove);

module.exports = router;
