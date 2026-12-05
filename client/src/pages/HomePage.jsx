import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api';

const categories = ['All food', 'Produce', 'Bakery', 'Prepared meals', 'Pantry'];
const categoryStyles = {
  produce: ['🥑', 'offer-art-produce'],
  bakery: ['🥖', 'offer-art-bakery'],
  'prepared meals': ['🥘', 'offer-art-meals'],
  pantry: ['🫙', 'offer-art-pantry'],
};

function OfferCard({ offer, onClaim, claiming }) {
  const [emoji, artStyle] =
    categoryStyles[offer.category.toLowerCase()] || categoryStyles.produce;

  return (
    <article className="offer-card">
      <div className={`offer-art ${artStyle}`} aria-hidden="true">
        <span className="food-emoji">{emoji}</span>
        <span className="offer-category">{offer.category}</span>
      </div>
      <div className="offer-card-body">
        <div className="offer-title-row">
          <h3>{offer.title}</h3>
          <span className="portion-count">{offer.availableQuantity} left</span>
        </div>
        <p className="offer-description">{offer.description}</p>
        <div className="offer-meta">
          <span><span aria-hidden="true">⌖</span> {offer.pickupLocation}</span>
          <span><span aria-hidden="true">◷</span> {offer.pickupWindow}</span>
        </div>
        <div className="offer-card-bottom">
          <span className="donor-name">Shared by {offer.donor?.displayName || 'a neighbour'}</span>
          <button className="button button-small" onClick={() => onClaim(offer)} disabled={claiming}>
            {claiming ? 'Reserving…' : 'Reserve one'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  const [offers, setOffers] = useState([]);
  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [impactError, setImpactError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All food');
  const [claimingId, setClaimingId] = useState(null);
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    const [offersResult, impactResult] = await Promise.allSettled([
      apiRequest('/offers'),
      apiRequest('/impact'),
    ]);
    if (offersResult.status === 'fulfilled') {
      setOffers(offersResult.value);
    } else {
      setError(offersResult.reason.message || 'Food offers could not be loaded.');
    }
    if (impactResult.status === 'fulfilled') {
      setImpact(impactResult.value);
      setImpactError('');
    } else {
      setImpactError('Live community impact is temporarily unavailable.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const visibleOffers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return offers.filter((offer) => {
      const matchesCategory =
        category === 'All food' ||
        offer.category.toLowerCase() === category.toLowerCase();
      const matchesSearch =
        !query ||
        [offer.title, offer.description, offer.pickupLocation]
          .some((value) => value.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [category, offers, search]);

  async function handleClaim(offer) {
    if (!localStorage.getItem('token')) {
      navigate('/login', { state: { from: { pathname: '/' } } });
      return;
    }
    setNotice('');
    setClaimingId(offer.id);
    try {
      await apiRequest(`/offers/${offer.id}/claims`, {
        method: 'POST',
        body: JSON.stringify({ quantity: 1 }),
      });
      setNotice(`One portion of ${offer.title} is reserved for you.`);
      await loadData();
    } catch (requestError) {
      setNotice(requestError.message || 'Could not reserve this food.');
    } finally {
      setClaimingId(null);
    }
  }

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> GOOD FOOD. GOOD NEIGHBOURS.</span>
          <h1>Good food<br />should go <em>further.</em></h1>
          <p>Give surplus food a second home. Find fresh local food shared by neighbours and nearby businesses.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#food-offers">Find food <span aria-hidden="true">↓</span></a>
            <Link className="button button-outline" to="/share">Share surplus <span aria-hidden="true">↗</span></Link>
          </div>
          <span className="sdg-tag"><span aria-hidden="true">◎</span> Supporting UN Sustainable Development Goal 2</span>
        </div>
        <div className="hero-illustration" aria-label="A basket of fresh food" role="img">
          <div className="sun-disc" />
          <div className="produce-emoji produce-one">🥕</div>
          <div className="produce-emoji produce-two">🥬</div>
          <div className="produce-emoji produce-three">🍊</div>
          <div className="produce-emoji produce-four">🍞</div>
          <div className="basket"><span>SHARE MORE, WASTE LESS</span></div>
          <div className="floating-note">A little goes<br />a long way <span>↗</span></div>
        </div>
      </section>

      <section className="impact-bar" aria-label="Community impact">
        <div className="impact-intro"><span className="impact-spark">✳</span><span>Our community in action</span></div>
        {impactError ? (
          <p className="impact-error">{impactError}</p>
        ) : (
          <>
            <div className="impact-stat"><strong>{impact?.portionsShared ?? '—'}</strong><span>portions reserved</span></div>
            <div className="impact-stat"><strong>{impact?.activeOffers ?? '—'}</strong><span>active food shares</span></div>
            <div className="impact-stat"><strong>{impact?.communityMembers ?? '—'}</strong><span>community members</span></div>
          </>
        )}
      </section>

      <section className="offers-section" id="food-offers">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FRESH FROM YOUR NEIGHBOURHOOD</span>
            <h2>Food looking for a good home<span className="brand-period">.</span></h2>
          </div>
          <span className="section-aside">Take what you need. Share what you can.</span>
        </div>
        <div className="offer-controls">
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search food or neighbourhood" aria-label="Search food or neighbourhood" />
          </label>
          <div className="category-list" role="group" aria-label="Filter by food category">
            {categories.map((item) => (
              <button key={item} className={category === item ? 'category-chip selected' : 'category-chip'} onClick={() => setCategory(item)}>{item}</button>
            ))}
          </div>
        </div>
        {notice && <p className="notice" role="status">{notice}</p>}
        {loading ? (
          <div className="state-card"><span className="loading-dot" /> Finding food near you…</div>
        ) : error ? (
          <div className="state-card error-state" role="alert">
            <h3>We couldn’t load the food board</h3><p>{error}</p>
            <button className="button button-outline" onClick={loadData}>Try again</button>
          </div>
        ) : visibleOffers.length ? (
          <div className="offer-grid">
            {visibleOffers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} onClaim={handleClaim} claiming={claimingId === offer.id} />
            ))}
          </div>
        ) : (
          <div className="state-card">
            <h3>No matching shares just yet</h3>
            <p>Try a different search, or be the first to share something in your area.</p>
            <Link className="button button-outline" to="/share">Share food</Link>
          </div>
        )}
        <div className="section-bottom">
          <p>Have good food to spare? Someone nearby could use it.</p>
          <Link to="/share">Post a food share <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </div>
  );
}
