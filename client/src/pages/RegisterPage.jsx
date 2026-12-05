import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api';

export default function RegisterPage() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ displayName, email, password }),
      });
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <form className="surface-form auth-form" onSubmit={handleSubmit}>
        <span className="eyebrow">A BETTER WAY TO SHARE</span>
        <h1>Join GoodHarvest</h1>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label htmlFor="register-name">Your name</label>
        <input id="register-name" autoComplete="name" minLength={2} maxLength={60} value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
        <label htmlFor="register-email">Email</label>
        <input id="register-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <label htmlFor="register-password">Password</label>
        <input id="register-password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
        <button className="button button-primary button-wide" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        <p>Already part of the community? <Link to="/login">Log in</Link></p>
      </form>
    </section>
  );
}
