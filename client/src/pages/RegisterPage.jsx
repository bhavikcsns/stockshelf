import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Field from '../components/Field';
import ErrorBox from '../components/ErrorBox';
import AuthLayout from './AuthLayout';
import { toFieldErrors } from '../utils/fieldErrors';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

function validate({ name, email, password, confirm }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Enter your name';
  if (!email.trim()) errors.email = 'Enter your email';
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Enter a valid email, like name@store.in';
  if (!password) errors.password = 'Choose a password';
  else if (password.length < 8) errors.password = 'Use at least 8 characters';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = 'Use at least one letter and one number';
  if (!confirm) errors.confirm = 'Type the password again';
  else if (confirm !== password) errors.confirm = 'The passwords do not match';
  return errors;
}

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((errs) => ({ ...errs, [e.target.name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setFormError('');
    try {
      const user = await register(form.name.trim(), form.email.trim(), form.password);
      toast.success(`Account created, ${user.name.split(' ')[0]}. A store manager needs to approve it.`);
      navigate('/', { replace: true });
    } catch (err) {
      const fieldErrors = toFieldErrors(err);
      if (err.status === 409) fieldErrors.email = err.message;
      setErrors(fieldErrors);
      if (!Object.keys(fieldErrors).length) setFormError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      intro="A store manager approves new accounts before they can see or change the stock."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <ErrorBox message={formError} />
      <form onSubmit={handleSubmit} className="stack" noValidate>
        <Field label="Full name" name="name" autoComplete="name" value={form.name} onChange={update} error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={update} error={errors.email} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={update}
          error={errors.password}
          hint="At least 8 characters, with a letter and a number"
        />
        <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={update} error={errors.confirm} />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
