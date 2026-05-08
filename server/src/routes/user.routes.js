import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import * as userService from '../services/user.service.js';

const router = Router();

router.get('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const result = await userService.getAllUsers(req.query);
  res.json({ success: true, ...result });
}));

router.put('/:id/toggle', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const user = await userService.toggleUserActive(req.params.id);
  res.json({ success: true, user });
}));

export default router;
