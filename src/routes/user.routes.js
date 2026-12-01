const { Router } = require('express');
const userController = require('../controllers/user.controller');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const { roleRules } = require('../validators/auth.validator');

const router = Router();

// The guard comes first: a stranger or a player learns nothing about our rules.
router.use(requireUser('ADMIN'));

router.get('/', userController.listUsers);
router.patch('/:id/role', roleRules, validate, userController.changeRole);

module.exports = router;
