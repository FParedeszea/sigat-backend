// src/routes/facturacion.routes.js
const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/facturacion.controller');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/error.middleware');

const auth        = [verifyToken];
const adminOAdmin = [verifyToken, authorize('Administrador', 'Administrativo')];

const facturaValidators = [
  body('id_paciente').isInt({ min: 1 }).withMessage('Paciente inválido'),
  body('periodo_mes').isInt({ min: 1, max: 12 }).withMessage('Mes inválido (1-12)'),
  body('periodo_anio').isInt({ min: 2020 }).withMessage('Año inválido'),
  body('items').isArray({ min: 1 }).withMessage('Debe incluir al menos un ítem'),
  body('items.*.id_concepto').isInt({ min: 1 }),
  body('items.*.cantidad').isFloat({ min: 0.01 }),
  body('items.*.precio_unitario').isFloat({ min: 0 }),
  validateRequest,
];

router.get('/conceptos',    ...auth, ctrl.getConceptos);
router.get('/pendientes',   ...auth, ctrl.getPendientes);
router.get('/mes-actual',   ...auth, ctrl.getMesActual);
router.get('/',             ...auth, ctrl.getAll);
router.get('/:id',          ...auth, ctrl.getById);
router.post('/',            ...adminOAdmin, facturaValidators, ctrl.create);
router.put('/:id/pago',     ...adminOAdmin, ctrl.registrarPago);

module.exports = router;
