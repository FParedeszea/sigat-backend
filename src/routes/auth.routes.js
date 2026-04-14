// src/routes/auth.routes.js
const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/error.middleware');

router.post('/login',
  [
    body('username').trim().notEmpty().withMessage('El username es requerido'),
    body('password').notEmpty().withMessage('La contraseña es requerida'),
    validateRequest,
  ],
  ctrl.login
);

router.post('/logout', verifyToken, ctrl.logout);
router.get('/me', verifyToken, ctrl.me);

router.put('/change-password',
  verifyToken,
  [
    body('password_actual').notEmpty().withMessage('Contraseña actual requerida'),
    body('password_nuevo').isLength({ min: 8 }).withMessage('La nueva contraseña debe tener al menos 8 caracteres'),
    validateRequest,
  ],
  ctrl.changePassword
);

module.exports = router;
