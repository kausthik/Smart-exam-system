import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/feature/useAuth';
import { useForm } from '@/hooks/ui/useForm';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { validateForm, loginSchema } from '@/validators/auth.validator';

export function LoginPage() {
  const { login, redirectToDashboard } = useAuth();
  const { values, errors, onChange, setAllErrors } = useForm({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Layer 2: validate before service call
    const { valid, errors: fieldErrors } = validateForm(loginSchema, values);
    if (!valid) return setAllErrors(fieldErrors);

    setLoading(true);
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      redirectToDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Login failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-[var(--text)] mb-1 tracking-tight">
        Welcome back
      </h1>
      <p className="text-sm text-[var(--text-2)] mb-8">Sign in to your account to continue</p>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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
          placeholder="••••••••"
          value={values.password}
          onChange={onChange}
          error={errors.password}
          leftIcon={Lock}
          autoComplete="current-password"
          rightElement={
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="text-[var(--text-3)] hover:text-[var(--text-2)] transition-colors p-1"
              aria-label="Toggle password visibility"
            >
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          }
        />

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          Sign in
        </Button>
      </form>

      <p className="text-sm text-center text-[var(--text-2)] mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-brand-400 hover:text-brand-200 font-medium transition-colors">
          Create one
        </Link>
      </p>
    </div>
  );
}
