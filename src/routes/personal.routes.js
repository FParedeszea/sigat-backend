// src/routes/personal.routes.js
const router = require('express').Router();
const ctrl = require('../controllers/personal.controller');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');

const auth      = [verifyToken];
const adminOnly = [verifyToken, authorize('Administrador')];
const adminOAdmin = [verifyToken, authorize('Administrador', 'Administrativo')];

router.get('/cargos',  ...auth, ctrl.getCargos);
router.get('/',        ...auth, ctrl.getAll);
router.get('/:id',     ...auth, ctrl.getById);
router.post('/',       ...adminOnly, ctrl.create);
router.put('/:id',     ...adminOnly, ctrl.update);
router.delete('/:id',  ...adminOnly, ctrl.remove);

module.exports = router;
