import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { registerValidator, loginValidator, changePasswordValidator } from '../validators/auth.validator.js';
import * as ctrl from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', registerValidator, validate, ctrl.register);
router.post('/login',    loginValidator,    validate, ctrl.login);
router.get ('/me',       protect,                     ctrl.getMe);
router.put ('/profile',  protect,                     ctrl.updateProfile);
router.put ('/password', protect, changePasswordValidator, validate, ctrl.changePassword);

export default router;
