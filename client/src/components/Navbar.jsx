import { Link } from 'react-router-dom';

export default function Navbar() {
  const signedIn = Boolean(localStorage.getItem('token'));

  function signOut() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.assign('/');
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="GoodHarvest home">
        <span className="brand-mark" aria-hidden="true">g</span>
        <span>goodharvest<span className="brand-period">.</span></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        <Link to="/">Find food</Link>
        {signedIn && <Link to="/activity">My activity</Link>}
        <Link className="nav-share" to="/share">Share food <span aria-hidden="true">↗</span></Link>
        {signedIn ? (
          <button type="button" className="nav-signout" onClick={signOut}>Sign out</button>
        ) : <Link to="/login">Log in</Link>}
      </nav>
    </header>
  );
}
