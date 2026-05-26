import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import { validateForm, hasErrors, required, minLength } from '../utils/validators';

const RULES = {
  username: [required],
  password: [required, minLength(8)],
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]     = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    // clear field error on change
    setErrors((er) => ({ ...er, [name]: null }));
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm(form, RULES);
    if (hasErrors(errs)) { setErrors(errs); return; }

    setLoading(true);
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      setApiError(err.response?.data?.message ?? 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">
        {/* Brand */}
        <div className="text-center mb-8">
          <span className="text-4xl">🔩</span>
          <h1 className="mt-2 text-2xl font-bold text-slate-800">CRPMS</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to your account</p>
        </div>

        <Alert type="error" message={apiError} onClose={() => setApiError('')} />

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <Input
            id="username"
            name="username"
            label="Username"
            placeholder="Enter username"
            autoComplete="username"
            value={form.username}
            onChange={handleChange}
            error={errors.username}
            required
          />
          <Input
            id="password"
            name="password"
            type="password"
            label="Password"
            placeholder="Min. 8 characters"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            required
          />
          <Button type="submit" loading={loading} className="w-full mt-2">
            Sign In
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          No account?{' '}
          <Link to="/register" className="text-blue-600 hover:underline font-medium">
            Register
          </Link>
        </p>
        <p className="text-center text-sm text-slate-500 mt-2">
          <Link to="/forgot-password" className="text-slate-400 hover:text-blue-600 hover:underline transition">
            Forgot password?
          </Link>
        </p>
      </div>
    </div>
  );
}
