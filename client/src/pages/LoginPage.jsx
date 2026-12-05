import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to log in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <form className="surface-form auth-form" onSubmit={handleSubmit}>
        <span className="eyebrow">WELCOME BACK TO THE TABLE</span>
        <h1>Log in</h1>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label htmlFor="login-email">Email</label>
        <input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <label htmlFor="login-password">Password</label>
        <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        <button className="button button-primary button-wide" type="submit" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
        <p>New to the community? <Link to="/register">Create an account</Link></p>
      </form>
    </section>
  );
}
