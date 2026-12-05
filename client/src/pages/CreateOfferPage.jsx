import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api';

const initialForm = {
  title: '',
  category: 'Produce',
  description: '',
  quantity: '1',
  pickupLocation: '',
  pickupWindow: '',
  expiresAt: '',
};

export default function CreateOfferPage() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiRequest('/offers', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
          expiresAt: new Date(form.expiresAt).toISOString(),
        }),
      });
      navigate('/activity', { state: { notice: 'Your food share is live. Thank you for making it count!' } });
    } catch (requestError) {
      setError(requestError.message || 'Your food share could not be posted.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-page">
      <div className="form-intro">
        <span className="eyebrow">MAKE A DIFFERENCE CLOSE TO HOME</span>
        <h1>Share good food.</h1>
        <p>List surplus food that is safe to eat and let a neighbour reserve a portion for pickup.</p>
        <Link className="back-link" to="/">← Back to food board</Link>
      </div>
      <form className="surface-form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label htmlFor="offer-title">What are you sharing?</label>
        <input id="offer-title" name="title" value={form.title} onChange={updateField} maxLength={100} placeholder="e.g. Fresh vegetable box" required />
        <div className="form-two-col">
          <div>
            <label htmlFor="offer-category">Food type</label>
            <select id="offer-category" name="category" value={form.category} onChange={updateField}>
              <option>Produce</option><option>Bakery</option><option>Prepared meals</option><option>Pantry</option>
            </select>
          </div>
          <div>
            <label htmlFor="offer-quantity">Portions available</label>
            <input id="offer-quantity" name="quantity" type="number" min="1" max="500" value={form.quantity} onChange={updateField} required />
          </div>
        </div>
        <label htmlFor="offer-description">A few details</label>
        <textarea id="offer-description" name="description" rows="4" value={form.description} onChange={updateField} maxLength={1000} placeholder="What is in it, and how should it be stored?" required />
        <label htmlFor="offer-location">Pickup location</label>
        <input id="offer-location" name="pickupLocation" value={form.pickupLocation} onChange={updateField} maxLength={160} placeholder="Neighbourhood or public pickup point" required />
        <label htmlFor="offer-window">Pickup window</label>
        <input id="offer-window" name="pickupWindow" value={form.pickupWindow} onChange={updateField} maxLength={100} placeholder="Today, 4:00–6:00 PM" required />
        <label htmlFor="offer-expiry">Remove listing at</label>
        <input id="offer-expiry" name="expiresAt" type="datetime-local" value={form.expiresAt} onChange={updateField} min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)} required />
        <button className="button button-primary button-wide" type="submit" disabled={loading}>{loading ? 'Posting share…' : 'Post food share'}</button>
        <p className="form-footnote">Only share food that has been stored and handled safely. Coordinate pickup details respectfully.</p>
      </form>
    </section>
  );
}
