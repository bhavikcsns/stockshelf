import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Field from '../components/Field';
import ErrorBox from '../components/ErrorBox';
import AuthLayout from './AuthLayout';
import { toFieldErrors } from '../utils/fieldErrors';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const update = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((errs) => ({ ...errs, [e.target.name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.email.trim()) found.email = 'Enter your email';
    else if (!EMAIL_RE.test(form.email.trim())) found.email = 'Enter a valid email, like name@store.in';
    if (!form.password) found.password = 'Enter your password';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setFormError('');
    try {
      const user = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setErrors(toFieldErrors(err));
      setFormError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Log in"
      intro="Use the email your store account was created with."
      footer={
        <>
          New to the store team? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <ErrorBox message={formError} />
      <form onSubmit={handleSubmit} className="stack" noValidate>
        <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={update} error={errors.email} />
        <div className="password-field">
          <Field
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={form.password}
            onChange={update}
            error={errors.password}
          />
          <button type="button" className="reveal-btn" onClick={() => setShowPassword((s) => !s)}>
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
}
