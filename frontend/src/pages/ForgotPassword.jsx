import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resetPassword } from '../api/auth';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import { validateForm, hasErrors, required, minLength } from '../utils/validators';

const RULES = {
  username:        [required],
  newPassword:     [required, minLength(8)],
  confirmPassword: [required],
};

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [form,     setForm]     = useState({ username: '', newPassword: '', confirmPassword: '' });
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [success,  setSuccess]  = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: null }));
    setApiError(''); setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm(form, RULES);
    if (form.newPassword !== form.confirmPassword)
      errs.confirmPassword = 'Passwords do not match';
    if (hasErrors(errs)) { setErrors(errs); return; }
    setLoading(true);
    try {
      const { data } = await resetPassword({ username: form.username, newPassword: form.newPassword, confirmPassword: form.confirmPassword });
      setSuccess(data.message);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setApiError(err.response?.data?.message ?? 'Reset failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-slate-100 px-4'>
      <div className='w-full max-w-sm bg-white rounded-2xl shadow-lg p-8'>
        <div className='text-center mb-8'>
          <span className='text-4xl'>🔑</span>
          <h1 className='mt-2 text-2xl font-bold text-slate-800'>Reset Password</h1>
          <p className='text-sm text-slate-500 mt-1'>Enter your username and a new password</p>
        </div>

        <Alert type='error'   message={apiError} onClose={() => setApiError('')} />
        <Alert type='success' message={success}  onClose={() => setSuccess('')} />

        <form onSubmit={handleSubmit} noValidate className='mt-4 space-y-4'>
          <Input id='username' name='username' label='Username'
            placeholder='Your account username' autoComplete='username'
            value={form.username} onChange={handleChange}
            error={errors.username} required />
          <Input id='newPassword' name='newPassword' type='password' label='New Password'
            placeholder='Min. 8 characters' autoComplete='new-password'
            value={form.newPassword} onChange={handleChange}
            error={errors.newPassword} required />
          <Input id='confirmPassword' name='confirmPassword' type='password' label='Confirm New Password'
            placeholder='Repeat new password' autoComplete='new-password'
            value={form.confirmPassword} onChange={handleChange}
            error={errors.confirmPassword} required />
          <Button type='submit' loading={loading} className='w-full mt-2'>
            Reset Password
          </Button>
        </form>

        <p className='text-center text-sm text-slate-500 mt-6'>
          Remembered it?{' '}
          <Link to='/login' className='text-blue-600 hover:underline font-medium'>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
