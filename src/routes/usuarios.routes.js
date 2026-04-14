// src/routes/usuarios.routes.js
const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/usuarios.controller');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/error.middleware');

const isAdmin = [verifyToken, authorize('Administrador')];

const createValidators = [
  body('id_rol').isInt({ min: 1 }).withMessage('Rol inválido'),
  body('nombres').trim().notEmpty(),
  body('apellidos').trim().notEmpty(),
  body('correo').isEmail().withMessage('Correo inválido'),
  body('username').trim().isLength({ min: 4 }).withMessage('Username mínimo 4 caracteres'),
  body('password').isLength({ min: 8 }).withMessage('Contraseña mínimo 8 caracteres'),
  validateRequest,
];

router.get('/roles', verifyToken, ctrl.getRoles);
router.get('/',      ...isAdmin, ctrl.getAll);
router.get('/:id',  ...isAdmin, ctrl.getById);
router.post('/',    ...isAdmin, createValidators, ctrl.create);
router.put('/:id',  ...isAdmin, ctrl.update);
router.delete('/:id', ...isAdmin, ctrl.remove);

module.exports = router;
