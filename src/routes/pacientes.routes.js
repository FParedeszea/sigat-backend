// src/routes/pacientes.routes.js
const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/pacientes.controller');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/error.middleware');

const auth    = [verifyToken];
const adminOAdmin = [verifyToken, authorize('Administrador', 'Administrativo')];

const pacienteValidators = [
  body('dni').trim().isLength({ min: 8, max: 8 }).withMessage('DNI debe tener 8 dígitos'),
  body('nombres').trim().notEmpty(),
  body('apellidos').trim().notEmpty(),
  body('sexo').isIn(['M','F','Otro']),
  body('fecha_nacimiento').isDate(),
  body('fecha_ingreso').isDate(),
  validateRequest,
];

router.get('/responsables',      ...auth, ctrl.getResponsables);
router.post('/responsables',     ...adminOAdmin, ctrl.createResponsable);
router.get('/',                  ...auth, ctrl.getAll);
router.get('/:id',               ...auth, ctrl.getById);
router.post('/',                 ...adminOAdmin, pacienteValidators, ctrl.create);
router.put('/:id',               ...adminOAdmin, ctrl.update);
router.delete('/:id',            ...adminOAdmin, ctrl.remove);

module.exports = router;
