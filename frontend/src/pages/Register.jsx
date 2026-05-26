import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import { validateForm, hasErrors, required, minLength, maxLength } from '../utils/validators';

const RULES = {
  username: [required, minLength(3), maxLength(30)],
  password: [required, minLength(8)],
  confirm:  [required],
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]         = useState({ username: '', password: '', confirm: '' });
  const [errors, setErrors]     = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: null }));
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm(form, RULES);
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    if (hasErrors(errs)) { setErrors(errs); return; }
    setLoading(true);
    try {
      await register({ username: form.username, password: form.password });
      navigate('/');
    } catch (err) {
      setApiError(err.response?.data?.message ?? 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <span className="text-4xl">🔩</span>
          <h1 className="mt-2 text-2xl font-bold text-slate-800">CRPMS</h1>
          <p className="text-sm text-slate-500 mt-1">Create your account</p>
        </div>
        <Alert type="error" message={apiError} onClose={() => setApiError('')} />
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <Input id="username" name="username" label="Username" placeholder="3-30 characters"
            autoComplete="username" value={form.username} onChange={handleChange}
            error={errors.username} required />
          <Input id="password" name="password" type="password" label="Password"
            placeholder="Min. 8 characters" autoComplete="new-password"
            value={form.password} onChange={handleChange} error={errors.password} required />
          <Input id="confirm" name="confirm" type="password" label="Confirm Password"
            placeholder="Repeat password" autoComplete="new-password"
            value={form.confirm} onChange={handleChange} error={errors.confirm} required />
          <Button type="submit" loading={loading} className="w-full mt-2">
            Create Account
          </Button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
