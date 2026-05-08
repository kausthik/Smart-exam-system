import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Hash, Building, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/feature/useAuth';
import { useForm } from '@/hooks/ui/useForm';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { RoleSelector } from '@/components/shared/RoleSelector';
import { validateForm, registerSchema } from '@/validators/auth.validator';

const INITIAL = {
  name: '', email: '', password: '',
  rollNumber: '', department: '', semester: '',
  employeeId: '',
};

export function RegisterPage() {
  const { register, redirectToDashboard } = useAuth();
  const { values, errors, onChange, setFieldValue, setAllErrors } = useForm(INITIAL);
  const [role, setRole] = useState('student');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = { ...values, role };
    console.log("this is ", payload)
    const { valid, errors: fieldErrors } = validateForm(registerSchema, payload);
    if(!valid) console.log(fieldErrors)
    if (!valid) return setAllErrors(fieldErrors);

    setLoading(true);
    try {
      const user = await register(payload);
      toast.success(`Welcome, ${user.name.split(' ')[0]}! 🎉`);
      redirectToDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-[var(--text)] mb-1 tracking-tight">
        Create account
      </h1>
      <p className="text-sm text-[var(--text-2)] mb-6">Join your institution's exam platform</p>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>

        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">I am a</label>
          <RoleSelector value={role} onChange={setRole} />
        </div>

      
        <Input
          label="Full name"
          name="name"
          placeholder="Your full name"
          value={values.name}
          onChange={onChange}
          error={errors.name}
          leftIcon={User}
          autoComplete="name"
        />

        <Input
          label="Email address"
          name="email"
          type="email"
          placeholder="you@college.edu"
          value={values.email}
          onChange={onChange}
          error={errors.email}
          leftIcon={Mail}
          autoComplete="email"
        />

        <Input
          label="Password"
          name="password"
          type={showPass ? 'text' : 'password'}
          placeholder="Min 6 characters"
          value={values.password}
          onChange={onChange}
          error={errors.password}
          leftIcon={Lock}
          autoComplete="new-password"
          rightElement={
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="text-[var(--text-3)] hover:text-[var(--text-2)] p-1"
              aria-label="Toggle password"
            >
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          }
        />

        
        {role === 'student' && (
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Roll number"
              name="rollNumber"
              placeholder="CS-2021-001"
              value={values.rollNumber}
              onChange={onChange}
              error={errors.rollNumber}
              leftIcon={Hash}
            />
            <Input
              label="Semester"
              name="semester"
              type="number"
              placeholder="5"
              min={1} max={12}
              value={values.semester}
              onChange={onChange}
              error={errors.semester}
            />
            <div className="col-span-2">
              <Input
                label="Department"
                name="department"
                placeholder="Computer Science"
                value={values.department}
                onChange={onChange}
                error={errors.department}
                leftIcon={Building}
              />
            </div>
          </div>
        )}

       
        {role === 'teacher' && (
          <Input
            label="Employee ID"
            name="employeeId"
            placeholder="EMP-1042"
            value={values.employeeId}
            onChange={onChange}
            error={errors.employeeId}
            leftIcon={BookOpen}
          />
        )}

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          Create account
        </Button>
      </form>

      <p className="text-sm text-center text-[var(--text-2)] mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-400 hover:text-brand-200 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
