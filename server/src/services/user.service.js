import User from '../models/user.model.js';

export async function getAllUsers({ role, page = 1, limit = 20 }) {
  const filter = role ? { role } : {};
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
    User.countDocuments(filter),
  ]);
  return { users, total, page: Number(page), pages: Math.ceil(total / limit) };
}

export async function toggleUserActive(userId) {
  const user = await User.findById(userId);
  if (!user) { const e = new Error('User not found'); e.statusCode = 404; throw e; }
  user.isActive = !user.isActive;
  await user.save();
  return user;
}
