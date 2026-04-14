// src/routes/marketing.routes.js
const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/marketing.controller');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/error.middleware');

const auth        = [verifyToken];
const adminOAdmin = [verifyToken, authorize('Administrador', 'Administrativo')];

const contactoValidators = [
  body('nombres').trim().notEmpty().withMessage('El nombre es requerido'),
  validateRequest,
];

// Contactos
router.get('/contactos',          ...auth,        ctrl.getContactos);
router.post('/contactos',         ...adminOAdmin, contactoValidators, ctrl.createContacto);
router.put('/contactos/:id',      ...adminOAdmin, ctrl.updateContacto);
router.delete('/contactos/:id',   ...adminOAdmin, ctrl.deleteContacto);

// Información institucional
router.get('/institucional',            ...auth,        ctrl.getInstitucional);
router.put('/institucional/:clave',     ...adminOAdmin, ctrl.updateInstitucional);

module.exports = router;
