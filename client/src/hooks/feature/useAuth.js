import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth.store';
import { authService } from '@/services/auth.service';


export function useAuth() {
  const { user, token, setAuth, setUser, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const isAuthenticated = !!token && !!user;

  const login = useCallback(async (credentials) => {
    const { data } = await authService.login(credentials);
    setAuth(data.user, data.token);
    // Intercept token for axios
    localStorage.setItem('ef_token', data.token);
    return data.user;
  }, [setAuth]);

  const register = useCallback(async (formData) => {
    const { data } = await authService.register(formData);
    setAuth(data.user, data.token);
    localStorage.setItem('ef_token', data.token);
    return data.user;
  }, [setAuth]);

  const logout = useCallback(() => {
    clearAuth();
    localStorage.removeItem('ef_token');
    toast.success('Logged out');
    navigate('/login');
  }, [clearAuth, navigate]);

  const updateProfile = useCallback(async (updates) => {
    const { data } = await authService.updateProfile(updates);
    setUser(data.user);
    return data.user;
  }, [setUser]);

  const changePassword = useCallback(async (passwords) => {
    await authService.changePassword(passwords);
  }, []);

  /** Role helpers */
  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher';
  const isAdmin   = user?.role === 'admin';

  /** Redirect to correct dashboard by role */
  const redirectToDashboard = useCallback(() => {
    if (!user) return navigate('/login');
    const paths = { student: '/student', teacher: '/teacher', admin: '/admin' };
    navigate(paths[user.role] ?? '/login');
  }, [user, navigate]);

  return {
    user, token, isAuthenticated,
    isStudent, isTeacher, isAdmin,
    login, register, logout,
    updateProfile, changePassword,
    redirectToDashboard,
  };
}
