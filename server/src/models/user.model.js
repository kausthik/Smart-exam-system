import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name:       { type: String, required: true, trim: true },
    email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:   { type: String, required: true, minlength: 6, select: false },
    role:       { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
    isActive:   { type: Boolean, default: true },
    avatar:     { type: String, default: '' },

    // Student fields
    rollNumber: { type: String, default: '' },
    department: { type: String, default: '' },
    semester:   { type: Number, min: 1, max: 12 },

    // Teacher fields
    employeeId: { type: String, default: '' },
    subjects:   [{ type: String }],
  },
  { timestamps: true }
);

// Hash before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Strip password from all JSON output
userSchema.set('toJSON', {
  transform(_, obj) { delete obj.password; return obj; },
});

export default mongoose.model('User', userSchema);
