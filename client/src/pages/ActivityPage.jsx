import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../lib/api';

export default function ActivityPage() {
  const [offers, setOffers] = useState([]);
  const [claims, setClaims] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest('/offers/mine'), apiRequest('/claims/mine')])
      .then(([myOffers, myClaims]) => {
        if (active) {
          setOffers(myOffers);
          setClaims(myClaims);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Your activity could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <section className="activity-page">
      <span className="eyebrow">YOUR GOOD HARVEST</span>
      <h1>My activity<span className="brand-period">.</span></h1>
      {location.state?.notice && <p className="notice" role="status">{location.state.notice}</p>}
      {loading ? <div className="state-card">Loading your activity…</div> : error ? (
        <div className="state-card error-state" role="alert">{error}</div>
      ) : (
        <div className="activity-columns">
          <section>
            <div className="activity-heading"><h2>Food you’ve shared</h2><span>{offers.length}</span></div>
            {offers.length ? offers.map((offer) => (
              <article className="activity-item" key={offer.id}>
                <div><h3>{offer.title}</h3><p>{offer.pickupLocation} · {offer.pickupWindow}</p></div>
                <strong>{offer.availableQuantity} / {offer.quantity} left</strong>
              </article>
            )) : <p className="activity-empty">You haven’t shared food yet. <Link to="/share">Post your first share →</Link></p>}
          </section>
          <section>
            <div className="activity-heading"><h2>Food you’ve reserved</h2><span>{claims.length}</span></div>
            {claims.length ? claims.map((claim) => (
              <article className="activity-item" key={claim.id}>
                <div><h3>{claim.offer.title}</h3><p>{claim.offer.pickupLocation} · {claim.offer.pickupWindow}</p></div>
                <strong>{claim.quantity} {claim.quantity === 1 ? 'portion' : 'portions'}</strong>
              </article>
            )) : <p className="activity-empty">Your reserved portions will show up here.</p>}
          </section>
        </div>
      )}
      <Link className="button button-outline activity-back" to="/">Browse available food</Link>
    </section>
  );
}
