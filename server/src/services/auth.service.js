import User from '../models/user.model.js';
import { signToken } from '../utils/jwt.utils.js';

export async function registerUser(data) {
  const exists = await User.findOne({ email: data.email });
  if (exists) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }
  const user = await User.create(data);
  const token = signToken(user._id);
  return { user, token };
}

export async function loginUser(email, password) {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }
  if (!user.isActive) {
    const err = new Error('Account is deactivated. Contact admin.');
    err.statusCode = 403;
    throw err;
  }
  const token = signToken(user._id);
  return { user, token };
}

export async function updateProfile(userId, updates) {
  const allowed = ['name', 'department', 'semester', 'subjects', 'avatar'];
  const filtered = Object.fromEntries(
    Object.entries(updates).filter(([k]) => allowed.includes(k))
  );
  return User.findByIdAndUpdate(userId, filtered, { new: true, runValidators: true });
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    const err = new Error('Current password is incorrect');
    err.statusCode = 400;
    throw err;
  }
  user.password = newPassword;
  await user.save();
}
