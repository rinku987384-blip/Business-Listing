import React, { useMemo, useState } from 'react';
import BusinessCard from './BusinessCard.jsx';
import AddBusinessFormPage from './AddBusinessPage.jsx';
import AdminPanel from './AdminPanel.jsx';
import ProfilePage from './ProfilePage.jsx';
import DashboardOverview from './DashboardOverview.jsx';
import { supabase } from './supabaseClient.js';
import { createBusinessSlug } from './businessRoutes.js';
import './directory.css';
import './directory-enhancements.css';

const starterBusinesses = [
  { id: 1, name: 'Mitti Café & Kitchen', category: 'Restaurants', area: 'Indiranagar, Bengaluru', locationLabel: 'Bengaluru, India', rating: 4.9, reviews: 328, price: '₹₹', tag: 'Local favourite', tint: 'sage', emoji: '🥗', imageUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80', open: true, description: 'Seasonal plates, fresh coffee, and a sunny little patio. A neighbourhood favourite for slow brunches and good conversations.', phone: '+91 98765 43210', owner: 'Aarav Mehta', status: 'Approved' },
  { id: 2, name: 'Sunday Coffee Roasters', category: 'Coffee & tea', area: 'Koramangala, Bengaluru', locationLabel: 'Bengaluru, India', rating: 4.8, reviews: 214, price: '₹₹', tag: 'Great coffee', tint: 'peach', emoji: '☕', imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80', open: true, description: 'Small-batch coffee roasted right here in Bengaluru, with thoughtful bakes and plenty of room to stay awhile.', phone: '+91 98765 43211', owner: 'Nisha Rao', status: 'Approved' },
  { id: 3, name: 'The Good Hair Studio', category: 'Beauty & wellness', area: 'Jubilee Hills, Hyderabad', locationLabel: 'Hyderabad, India', rating: 4.9, reviews: 186, price: '₹₹₹', tag: 'Top rated', tint: 'lilac', emoji: '✂️', imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80', open: true, description: 'A friendly, appointment-first studio for a fresh cut, colour, and a little well-deserved self-care.', phone: '+91 98765 43212', owner: 'Maya Shah', status: 'Approved' },
  { id: 4, name: 'Namma Home Fix', category: 'Home services', area: 'HSR Layout, Bengaluru', locationLabel: 'Bengaluru, India', rating: 4.7, reviews: 142, price: '₹₹', tag: 'Quick response', tint: 'blue', emoji: '🛠️', imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80', open: false, description: 'Reliable neighbourhood repairs, from plumbing and electrical jobs to those small fixes you have been putting off.', phone: '+91 98765 43213', owner: 'Kiran Kumar', status: 'Pending' },
  { id: 5, name: 'Little Loom Store', category: 'Shopping', area: 'Bandra West, Mumbai', locationLabel: 'Mumbai, India', rating: 4.8, reviews: 97, price: '₹₹', tag: 'Made nearby', tint: 'yellow', emoji: '🧵', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80', open: true, description: 'Handwoven home goods, small-batch textiles, and gifts made by independent makers across India.', phone: '+91 98765 43214', owner: 'Rhea D’Souza', status: 'Approved' },
  { id: 6, name: 'Saffron & Stone', category: 'Restaurants', area: 'Koregaon Park, Pune', locationLabel: 'Pune, India', rating: 4.7, reviews: 263, price: '₹₹₹', tag: 'Worth a visit', tint: 'rose', emoji: '🍲', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80', open: true, description: 'Comforting regional dishes with a seasonal menu, warm service, and a table ready for friends.', phone: '+91 98765 43215', owner: 'Dev Kulkarni', status: 'Approved' },
  { id: 7, name: 'Saffron Courtyard', category: 'Restaurant', area: 'Connaught Place, Delhi', locationLabel: 'Delhi, India', rating: 4.8, reviews: 142, price: '₹₹', tag: 'North Indian favourites', tint: 'peach', emoji: '🍽️', imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80', open: true, description: 'A welcoming dining room serving regional Indian plates, seasonal specials, and generous lunches in central Delhi.', services: ['North Indian Food', 'Chinese Food', 'Catering'], phone: '+91 98765 43216', website: '', hours: '10 AM - 10 PM', owner: 'Aman Verma', status: 'Pending' },
  { id: 8, name: 'Northstar Digital Studio', category: 'IT Company', area: 'Greater Noida, Uttar Pradesh', locationLabel: 'Greater Noida, India', rating: 4.7, reviews: 68, price: '₹₹', tag: 'Small business specialists', tint: 'blue', emoji: '💻', imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80', open: true, description: 'An independent digital studio helping growing businesses with thoughtful websites, branding, and practical software.', phone: '+91 98765 43217', owner: 'Rohit Singh', status: 'Approved' },
  { id: 9, name: 'Rasa Delhi Kitchen', category: 'Restaurant', area: 'Saket, Delhi', locationLabel: 'Delhi, India', rating: 4.6, reviews: 89, price: '₹₹', tag: 'Family dining', tint: 'sage', emoji: '🍛', imageUrl: 'https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=900&q=80', open: true, description: 'A relaxed family restaurant in south Delhi with generous portions, familiar favourites, and friendly service.', phone: '+91 98765 43218', owner: 'Neha Kapoor', status: 'Approved' },
];
const categories = ['All businesses', 'Restaurant', 'Restaurants', 'Hotel', 'Hospital', 'Salon', 'IT Company', 'School', 'Gym', 'Lawyer', 'Coffee & tea', 'Beauty & wellness', 'Home services', 'Shopping'];
const popularCategories = [
  { name: 'Restaurant', icon: '🍴' }, { name: 'Hotel', icon: '🛏️' }, { name: 'Hospital', icon: '✚' }, { name: 'Salon', icon: '✂️' },
  { name: 'IT Company', icon: '⌘' }, { name: 'School', icon: '▤' }, { name: 'Gym', icon: '🏋️' }, { name: 'Lawyer', icon: '⚖' },
];
const storageKeys = { businesses: 'nearwise-businesses', user: 'nearwise-user', saved: 'nearwise-saved' };
const adminEmail = 'rinku987384@gmail.com';
const readStorage = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const Icon = ({ name }) => {
  const paths = { home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-7h6v7"/></>, store: <><path d="M3 10h18l-2-6H5l-2 6Z"/><path d="M5 10v10h14V10M9 20v-6h6v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></>, user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>, plus: <><path d="M12 5v14M5 12h14"/></>, shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>, heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>, search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/></>, pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/></>, arrow: <><path d="M7 17 17 7M7 7h10v10"/></>, back: <><path d="m15 18-6-6 6-6"/><path d="M20 12H9"/></> };
  return <svg className="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

export default function DirectoryApp() {
  const basePath = import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL.replace(/\/$/, '');
  const toAppHref = (path) => basePath ? `${basePath}/#${path}` : `/#${path}`;
  const getAppRoute = () => {
    if (window.location.hash.startsWith('#/')) return window.location.hash.slice(1);
    const pathname = window.location.pathname;
    return basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) || '/' : pathname;
  };
  const [route, setRoute] = useState(getAppRoute);
  const [businesses, setBusinesses] = useState(() => {
    const stored = readStorage(storageKeys.businesses, starterBusinesses);
    const refreshed = stored.map((item) => {
      const sample = starterBusinesses.find((seed) => seed.id === item.id);
      return sample ? { ...item, ...sample, status: item.status || sample.status } : item;
    });
    return [...refreshed, ...starterBusinesses.filter((seed) => !stored.some((item) => item.id === seed.id))];
  });
  const [user, setUser] = useState(() => supabase ? null : readStorage(storageKeys.user, null));
  const [saved, setSaved] = useState(() => readStorage(storageKeys.saved, []));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All businesses');
  const [location, setLocation] = useState('');
  const [toast, setToast] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [detailId, setDetailId] = useState(() => {
    const segment = getAppRoute().split('/')[2];
    return /^\d+$/.test(segment || '') ? Number(segment) : null;
  });
  const [adminStatus, setAdminStatus] = useState('All statuses');

  const navigate = (path) => { window.history.pushState({}, '', toAppHref(path)); setRoute(path); setMobileNavOpen(false); window.scrollTo(0, 0); };
  React.useEffect(() => {
    const onRouteChange = () => setRoute(getAppRoute());
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);
  React.useEffect(() => { localStorage.setItem(storageKeys.businesses, JSON.stringify(businesses)); }, [businesses]);
  React.useEffect(() => { localStorage.setItem(storageKeys.user, JSON.stringify(user)); }, [user]);
  React.useEffect(() => { localStorage.setItem(storageKeys.saved, JSON.stringify(saved)); }, [saved]);
  React.useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const applySession = (session) => {
      if (!active) return;
      const authUser = session?.user;
      setUser(authUser ? {
        name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'Neighbour',
        email: authUser.email || '',
        id: authUser.id,
      } : null);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => applySession(session));
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setToast(`Could not restore your sign-in: ${error.message}`);
        return;
      }
      applySession(data.session);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  const link = (path, label, className = '') => <a className={className} href={toAppHref(path)} onClick={(event) => { event.preventDefault(); navigate(path); }}>{label}</a>;
  const approvedBusinesses = useMemo(() => businesses.filter((item) => item.status === 'Approved'), [businesses]);
  const categoryCounts = useMemo(() => approvedBusinesses.reduce((counts, business) => {
    counts[business.category] = (counts[business.category] || 0) + 1;
    return counts;
  }, {}), [approvedBusinesses]);
  const directoryCategoryOptions = [...new Set([...categories.slice(1), ...Object.keys(categoryCounts)])];
  const categoryFilterOptions = Object.entries(categoryCounts).sort(([first], [second]) => first.localeCompare(second));
  const filtered = useMemo(() => approvedBusinesses.filter((item) => {
    const searchableText = `${item.name} ${item.category} ${item.area} ${item.locationLabel || ''}`.toLowerCase();
    const matchesSearch = searchableText.includes(search.trim().toLowerCase());
    const matchesLocation = !location.trim() || `${item.area} ${item.locationLabel || ''}`.toLowerCase().includes(location.trim().toLowerCase());
    return (category === 'All businesses' || item.category === category) && matchesSearch && matchesLocation;
  }), [approvedBusinesses, category, search, location]);
  const featured = [...filtered].sort((first, second) => Number([7, 8].includes(second.id)) - Number([7, 8].includes(first.id)));
  const showToast = (message) => { setToast(message); window.setTimeout(() => setToast(''), 3000); };
  const signInWithGoogle = async () => {
    if (!supabase) {
      showToast('Google sign-in needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
      return;
    }
    const redirectTo = basePath
      ? `${window.location.origin}${basePath}/#/dashboard`
      : `${window.location.origin}/dashboard`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) showToast(`Google sign-in failed: ${error.message}`);
  };
  const handleEmailAuth = async (event, signup) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!supabase) {
      showToast('Email login requires Supabase authentication configuration.');
      return;
    }
    if (signup && data.get('password') !== data.get('confirmPassword')) {
      form.elements.confirmPassword.setCustomValidity('Passwords do not match.');
      form.reportValidity();
      return;
    }
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');
    const { data: authData, error } = signup
      ? await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: String(data.get('name') || '').trim() },
            emailRedirectTo: basePath
              ? `${window.location.origin}${basePath}/#/dashboard`
              : `${window.location.origin}/dashboard`,
          },
        })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      showToast(`${signup ? 'Account creation' : 'Login'} failed: ${error.message}`);
      return;
    }
    if (signup && !authData.session) {
      showToast('Account created. Confirm the email before signing in.');
      navigate('/login');
      return;
    }
    const authUser = authData.user || authData.session?.user;
    if (authUser) {
      setUser({
        name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'Neighbour',
        email: authUser.email || '',
        id: authUser.id,
      });
    }
    navigate('/dashboard');
    showToast(signup ? 'Account created.' : 'Logged in.');
  };
  const handleLogout = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        showToast(`Could not sign out: ${error.message}`);
        return;
      }
    }
    setUser(null);
    navigate('/');
    showToast('You have been logged out.');
  };
  const toggleSaved = (id) => setSaved((old) => old.includes(id) ? old.filter((value) => value !== id) : [...old, id]);
  const businessRouteSegment = route.split('/')[2] ? decodeURIComponent(route.split('/')[2]) : '';
  const currentBusiness = businesses.find((item) => (
    (/^\d+$/.test(businessRouteSegment) && item.id === Number(businessRouteSegment))
    || createBusinessSlug(item.name) === businessRouteSegment.toLowerCase()
  )) || businesses[0];
  const routeName = route.split('/').filter(Boolean)[0] || 'home';
  const isAdmin = Boolean(
    supabase
    && user?.id
    && user?.email
    && user.email.trim().toLowerCase() === adminEmail
  );
  const navItems = [
    { path: '/', label: 'Home', icon: 'home' },
    { path: '/businesses', label: 'Businesses', icon: 'store' },
    ...(user ? [{ path: '/dashboard', label: 'Dashboard', icon: 'user' }] : []),
    { path: '/add-business', label: 'Add Business', icon: 'plus' },
    ...(user ? [
      { path: '/profile', label: 'Profile', icon: 'user' },
      ...(isAdmin ? [{ path: '/admin', label: 'Admin Panel', icon: 'shield' }] : []),
      { path: '/logout', label: 'Logout', icon: 'back' },
    ] : []),
  ];
  const navLink = (item) => <a href={toAppHref(item.path)} key={`${item.path}-${item.label}`} onClick={(event) => { event.preventDefault(); if (item.path === '/logout') handleLogout(); else navigate(item.path); }} className={`side-link ${routeName === (item.path === '/' ? 'home' : item.path.slice(1)) ? 'side-link-active' : ''}`}><Icon name={item.icon}/><span>{item.label}</span>{item.path === '/admin' && <span className="nav-badge">{businesses.filter((business) => business.status === 'Pending').length}</span>}</a>;
  const AccountRequiredPage = ({ area }) => <section className="content-section page-section account-required-page"><span className="section-label">MEMBER AREA</span><h1>Sign in to access your {area}.</h1><p>Sign in or create an account to manage your Nearwise details.</p><button className="primary-button" type="button" onClick={() => navigate('/login')}>Sign in <span>→</span></button></section>;
  const AdminAccessDeniedPage = () => <section className="content-section page-section account-required-page"><span className="section-label">ADMIN ACCESS</span><h1>This area is restricted.</h1><p>The Admin Panel is available only to the account <b>{adminEmail}</b>.</p><button className="primary-button" type="button" onClick={() => navigate(user ? '/dashboard' : '/login')}>{user ? 'Go to dashboard' : 'Sign in'} <span>→</span></button></section>;

  const openBusiness = (item) => {
    setDetailId(item.id);
    navigate(`/business/${createBusinessSlug(item.name)}`);
  };
  const directoryGrid = (list = filtered) => list.length ? <div className="directory-grid">{list.map((business) => <BusinessCard key={business.id} business={business} isSaved={saved.includes(business.id)} onToggleSaved={toggleSaved} onView={openBusiness}/>)}</div> : <div className="empty-panel"><span>⌕</span><h3>No businesses found</h3><p>Try another name or category to find what you’re looking for.</p></div>;

  const HomePage = () => <>
    <section className="welcome-hero"><div className="welcome-copy"><span className="eyebrow"><i/> LOCAL FINDS, RIGHT AROUND THE CORNER</span><h1>Find Local Businesses</h1><p>Search businesses, services &amp; places</p><div className="hero-search"><Icon name="search"/><input aria-label="Search businesses" placeholder="Search Business..." value={search} onChange={(event) => setSearch(event.target.value)}/><input className="location-input" aria-label="Location" placeholder="Location..." value={location} onChange={(event) => setLocation(event.target.value)}/><button onClick={() => navigate('/businesses')}>Search <span>→</span></button></div></div><div className="hero-art-panel"><div className="hero-sun"/><div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/><div className="hero-shop"><div className="shop-roof"/><div className="shop-sign">GOOD<br/>THINGS</div><div className="shop-door"/><div className="shop-window"/></div><div className="hero-note">✳ &nbsp;the local list</div><div className="hero-star">✦</div></div></section>
    <section className="content-section popular-section"><div className="section-title-row"><div><span className="section-label">BROWSE YOUR NEIGHBOURHOOD</span><h2>Popular Categories</h2></div></div><div className="popular-category-grid">{popularCategories.map((item) => <button key={item.name} className="popular-category-card" onClick={() => { setCategory(item.name); navigate('/businesses'); }}><span>{item.icon}</span><b>{item.name}</b><i>↗</i></button>)}</div></section>
    <section className="content-section home-featured"><div className="section-title-row"><div><span className="section-label">LOCAL BUSINESSES TO KNOW</span><h2>Featured Businesses</h2><p>Good places and services around your neighbourhood.</p></div>{link('/businesses', <>Browse all <span>→</span></>, 'subtle-link')}</div>{directoryGrid(featured.slice(0,4))}</section>
    <section className="join-banner"><div className="join-symbol">✳</div><div><span className="section-label">OWN A LOCAL BUSINESS?</span><h2>Your next regular is looking for you.</h2><p>Put your business on the neighbourhood map.</p></div><button onClick={() => navigate('/add-business')}>Add your business <Icon name="arrow"/></button></section>
  </>;

  const BusinessesPage = () => <section className="content-section page-section"><div className="page-heading"><div><span className="section-label">THE NEIGHBOURHOOD DIRECTORY</span><h1>Businesses worth knowing.</h1><p>Find your next favourite place, service, or local maker.</p></div><button className="primary-button" onClick={() => navigate('/add-business')}><Icon name="plus"/> Add a business</button></div><div className="directory-toolbar"><label className="filter-search"><Icon name="search"/><input placeholder="Search businesses..." value={search} onChange={(event) => setSearch(event.target.value)}/></label><button className="primary-button filter-submit" onClick={() => navigate('/businesses')}>Search</button></div><div className="directory-filter-row"><label>Category<select aria-label="Filter category" value={category} onChange={(event) => setCategory(event.target.value)}>{['All businesses', ...directoryCategoryOptions].map((value) => <option key={value}>{value}</option>)}</select></label><label>Location<input aria-label="Filter location" placeholder="Enter city, e.g. Delhi" value={location} onChange={(event) => setLocation(event.target.value)}/></label><span className="results-count">{filtered.length} {filtered.length === 1 ? 'business' : 'businesses'}</span></div><div className="category-pills" role="group" aria-label="Filter by category"><button aria-pressed={category === 'All businesses'} className={category === 'All businesses' ? 'pill-active' : ''} onClick={() => setCategory('All businesses')}>All businesses <span className="category-count">{approvedBusinesses.length}</span></button>{categoryFilterOptions.map(([name, count]) => <button key={name} aria-pressed={category === name} className={name === category ? 'pill-active' : ''} onClick={() => setCategory(name)}>{name}<span className="category-count">{count}</span></button>)}</div>{directoryGrid()}</section>;

  const BusinessDetailsPage = () => <section className="content-section page-section"><button className="back-link" onClick={() => navigate('/businesses')}><Icon name="back"/> Back to businesses</button><div className="detail-layout"><div><div className={`detail-cover art-${currentBusiness.tint || 'sage'}`}><span>{currentBusiness.emoji}</span><small>{currentBusiness.tag}</small></div><div className="detail-main"><span className="section-label">{currentBusiness.category.toUpperCase()}</span><h1>{currentBusiness.name}</h1><div className="detail-rating">★ {currentBusiness.rating} <span>({currentBusiness.reviews} neighbour reviews)</span> <i/> {currentBusiness.price}</div><p className="detail-description">{currentBusiness.description}</p><div className="detail-info"><div><span className="info-icon"><Icon name="pin"/></span><p><b>Find us</b><span>{currentBusiness.area}</span></p></div><div><span className="info-icon">◷</span><p><b>Today</b><span className={currentBusiness.open ? 'text-open' : ''}>{currentBusiness.open ? 'Open now · Closes at 8:00 pm' : 'Closed · Opens tomorrow at 9:00 am'}</span></p></div><div><span className="info-icon">☎</span><p><b>Say hello</b><span>{currentBusiness.phone}</span></p></div></div><div className="about-business"><h2>A little about us</h2><p>{currentBusiness.description} We’re proud to be part of this neighbourhood and can’t wait to welcome you.</p></div></div></div><aside className="detail-aside"><div className="aside-card"><span className="section-label">PLAN A VISIT</span><h3>Make a local day of it.</h3><p>Good places are even better when you know where to find them.</p><button className="primary-button full-button" onClick={() => showToast('Contact details copied to your clipboard list.')}>Contact business <Icon name="arrow"/></button><button className="outline-button full-button" onClick={() => toggleSaved(currentBusiness.id)}>{saved.includes(currentBusiness.id) ? '♥ Saved to your list' : '♡ Save this business'}</button></div><div className="aside-tip"><span>✳</span><p><b>Support local</b><br/>Every visit helps a neighbourhood business thrive.</p></div></aside></div></section>;

  const AccountFormPage = ({ signup = false }) => <section className="auth-layout"><div className="auth-art"><div className="auth-art-content"><div className="auth-flower">✳</div><span className="section-label">YOUR NEIGHBOURHOOD ACCOUNT</span><h2>Closer places.<br/><em>Better days.</em></h2><p>Save local favourites and keep your business details close by.</p></div><span className="auth-art-foot">nearwise<span>.</span> — made for the love of local</span></div><div className="auth-form-side"><div className="auth-form-wrap"><span className="section-label">{signup ? 'JOIN NEARWISE' : 'WELCOME BACK'}</span><h1>{signup ? 'Create Account' : 'Login'}</h1><p>{signup ? 'Create an account to save places and manage your listings.' : 'Login to continue to your local business directory.'}</p><button className="google-button full-button" type="button" onClick={signInWithGoogle}><span className="google-mark" aria-hidden="true">G</span>{signup ? 'Create account with Google' : 'Continue with Google'}</button>{!supabase && <div className="demo-note">Google sign-in needs Supabase setup in Render.</div>}<div className="auth-divider"><span>or use email</span></div><form className="form-stack" onSubmit={(event) => handleEmailAuth(event, signup)}>
    {signup && <label>Name<input name="name" required placeholder="Your name" autoComplete="name"/></label>}
    <label>Email<input name="email" type="email" required placeholder="you@example.com" autoComplete="email"/></label>
    <label>Password<input name="password" type="password" required minLength="6" placeholder="Enter password" autoComplete={signup ? 'new-password' : 'current-password'}/></label>
    {signup && <label>Confirm Password<input name="confirmPassword" type="password" required minLength="6" placeholder="Confirm password" autoComplete="new-password" onChange={(event) => event.currentTarget.setCustomValidity('')}/></label>}
    <button className="primary-button full-button" type="submit">{signup ? 'Create Account' : 'Login'} <span>→</span></button>
  </form><div className="auth-switch">{signup ? <>Already have an account? {link('/login', 'Login')}</> : <>Don’t have an account? {link('/signup', 'Create Account')}</>}</div></div></div></section>;

  const ExpandedBusinessDetailsPage = () => {
    const services = currentBusiness.services || [currentBusiness.tag || currentBusiness.category];
    const businessWebsite = currentBusiness.website || 'XXXXX';
    const businessPhone = currentBusiness.phone || 'XXXXX';
    const openingHours = currentBusiness.hours || '10 AM - 8 PM';

    return <section className="content-section page-section business-detail-page">
      <button className="back-link" onClick={() => navigate('/businesses')}><Icon name="back"/> Back to businesses</button>
      <div className="business-detail-heading">
        <div className={`detail-cover art-${currentBusiness.tint || 'sage'}`}><span>{currentBusiness.emoji}</span><small>{currentBusiness.category}</small></div>
        <div className="business-detail-title"><span className="section-label">FEATURED LOCAL BUSINESS</span><h1>{currentBusiness.name}</h1><div className="detail-stars" aria-label={`${currentBusiness.rating} out of 5 stars`}><span>{'★'.repeat(Math.max(0, Math.min(5, Math.round(currentBusiness.rating))))}</span> <b>{Number.isInteger(currentBusiness.rating) ? `${currentBusiness.rating}.0` : currentBusiness.rating}</b></div><p><Icon name="pin"/>{currentBusiness.locationLabel || `${currentBusiness.area.split(',').at(-1)?.trim()}, India`}</p></div>
      </div>
      <div className="business-detail-columns"><div className="business-detail-main">
        <section className="detail-section"><h2>About Business</h2><p>{currentBusiness.description || `${currentBusiness.name} is a local business serving the neighbourhood.`}</p></section>
        <section className="detail-section"><h2>Services</h2><ul className="service-list">{services.map((service) => <li key={service}>{service}</li>)}</ul></section>
        <section className="detail-section"><h2>Contact</h2><div className="contact-lines"><p><b>Phone:</b> {businessPhone}</p><p><b>Website:</b> {businessWebsite}</p></div></section>
      </div><aside className="hours-card"><div className="hours-card-icon">◷</div><h2>Opening Hours</h2><div className="hours-row"><span>Mon - Sun</span><b>{openingHours}</b></div><div className="hours-status"><i/> Open today</div><div className="detail-action-buttons"><button className="primary-button full-button" onClick={() => businessPhone === 'XXXXX' ? showToast('Add a phone number to enable calls.') : window.location.assign(`tel:${businessPhone}`)}>Call Now</button><button className="outline-button full-button" onClick={() => businessWebsite === 'XXXXX' ? showToast('Add a website address to enable this link.') : window.open(businessWebsite.startsWith('http') ? businessWebsite : `https://${businessWebsite}`, '_blank', 'noopener,noreferrer')}>Website</button></div></aside></div>
    </section>;
  };

  const AuthPage = ({ signup = false }) => <section className="auth-layout"><div className="auth-art"><div className="auth-art-content"><div className="auth-flower">✳</div><span className="section-label">A GOOD PLACE TO BELONG</span><h2>Closer places.<br/><em>Better days.</em></h2><p>Meet the little businesses that make your neighbourhood feel like yours.</p></div><span className="auth-art-foot">nearwise<span>.</span> — made for the love of local</span></div><div className="auth-form-side"><div className="auth-form-wrap"><span className="section-label">{signup ? 'JOIN YOUR NEIGHBOURHOOD' : 'WELCOME BACK'}</span><h1>{signup ? 'Create your account.' : 'Good to see you again.'}</h1><p>{signup ? 'A local favourite is just around the corner.' : 'Sign in to save places and manage your listings.'}</p><form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); setUser({ name: data.get('name') || 'Neighbour', email: data.get('email') }); navigate('/dashboard'); showToast(signup ? 'Your account is ready!' : 'You’re signed in!'); }} className="form-stack">{signup && <label>Your name<input name="name" required placeholder="e.g. Ananya Sharma"/></label>}<label>Email address<input name="email" type="email" required placeholder="you@example.com"/></label><label>Password<input name="password" type="password" required minLength="6" placeholder="At least 6 characters"/></label><button className="primary-button full-button" type="submit">{signup ? 'Create account' : 'Sign in'} <span>→</span></button></form><div className="auth-switch">{signup ? 'Already have an account?' : 'New around here?'} {link(signup ? '/login' : '/signup', signup ? 'Sign in' : 'Create an account')}</div><div className="demo-note">Demo mode: accounts are saved only in this browser.</div></div></div></section>;

  const LegacyDashboardPage = () => <section className="content-section page-section"><div className="page-heading"><div><span className="section-label">YOUR NEIGHBOURHOOD, YOUR WAY</span><h1>Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ' back'}.</h1><p>Keep your favourite places close and your business listings up to date.</p></div><button className="primary-button" onClick={() => navigate('/add-business')}><Icon name="plus"/> Add a business</button></div>{!user && <div className="notice-bar"><span>✳</span> You’re exploring as a guest. {link('/login', 'Sign in')} to keep your account details together.</div>}<div className="dashboard-stats"><div><span>Saved places</span><b>{saved.length.toString().padStart(2,'0')}</b><small>Places you want to revisit</small></div><div><span>Your listings</span><b>{businesses.filter((business) => business.owner === user?.name).length.toString().padStart(2,'0')}</b><small>Businesses you have added</small></div><div><span>Pending review</span><b>{businesses.filter((business) => business.owner === user?.name && business.status === 'Pending').length.toString().padStart(2,'0')}</b><small>We’ll review these shortly</small></div></div><div className="section-title-row dashboard-title"><div><span className="section-label">KEEP CLOSE</span><h2>Your saved places</h2></div>{link('/businesses', <>Explore more <span>→</span></>, 'subtle-link')}</div>{directoryGrid(businesses.filter((business) => saved.includes(business.id)))}<div className="section-title-row dashboard-title"><div><span className="section-label">YOUR CONTRIBUTION</span><h2>Your business listings</h2></div><button className="subtle-link" onClick={() => navigate('/add-business')}>Add a listing <span>→</span></button></div><div className="table-wrap"><table><thead><tr><th>BUSINESS</th><th>CATEGORY</th><th>LOCATION</th><th>STATUS</th></tr></thead><tbody>{businesses.filter((business) => business.owner === user?.name).map((business) => <tr key={business.id}><td>{business.emoji} &nbsp;{business.name}</td><td>{business.category}</td><td>{business.area}</td><td><span className={`status-badge ${business.status.toLowerCase()}`}>{business.status}</span></td></tr>)}{!businesses.some((business) => business.owner === user?.name) && <tr><td colSpan="4" className="table-empty">Your business listings will appear here.</td></tr>}</tbody></table></div><button className="logout-link" onClick={() => { setUser(null); showToast('You have been signed out.'); }}>Sign out</button></section>;

  const AddBusinessPage = () => <section className="content-section page-section"><button className="back-link" onClick={() => navigate('/businesses')}><Icon name="back"/> Back to businesses</button><div className="form-page-heading"><span className="section-label">ADD SOMETHING GOOD</span><h1>Put your business on the map.</h1><p>Help your neighbours discover what you do best. Your listing will be reviewed before it goes live.</p></div><form className="business-form" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const business = { id: Date.now(), name: data.get('name'), category: data.get('category'), area: `${data.get('area')}, ${data.get('city')}`, rating: 0, reviews: 0, price: '₹₹', tag: 'New listing', tint: 'sage', emoji: '✳', open: true, description: data.get('description'), phone: data.get('phone'), owner: user?.name || 'Neighbour', status: 'Pending' }; setBusinesses((items) => [business, ...items]); showToast('Listing submitted! It’s now waiting for admin review.'); navigate('/dashboard'); }}><div className="form-section-title"><span>01</span><div><h2>Business details</h2><p>Tell us a little about your local business.</p></div></div><div className="form-grid"><label className="span-two">Business name<input name="name" required placeholder="e.g. The Little Garden Café"/></label><label>Category<select name="category" required defaultValue=""><option value="" disabled>Select a category</option>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label>Phone number<input name="phone" required type="tel" placeholder="+91 98765 43210"/></label><label>Area / neighbourhood<input name="area" required placeholder="e.g. Indiranagar"/></label><label>City<input name="city" required placeholder="e.g. Bengaluru"/></label><label className="span-two">What makes your business special?<textarea name="description" required rows="4" placeholder="Share a short description for your neighbours..."/></label></div><div className="form-section-title form-second-title"><span>02</span><div><h2>Your contact</h2><p>Who should we contact if we have a question?</p></div></div><div className="form-grid"><label>Owner name<input required defaultValue={user?.name || ''} placeholder="Your full name"/></label><label>Email address<input type="email" required defaultValue={user?.email || ''} placeholder="you@example.com"/></label></div><div className="form-submit-row"><span>✳ &nbsp; Your listing starts as pending until it’s reviewed.</span><button className="primary-button" type="submit">Submit listing <span>→</span></button></div></form></section>;

  const AdminPage = () => { const pending = businesses.filter((business) => business.status === 'Pending'); return <section className="content-section page-section"><div className="page-heading"><div><span className="section-label">NEIGHBOURHOOD HQ</span><h1>Admin panel.</h1><p>Review listings and keep the local directory in good shape.</p></div><span className="admin-status"><i/> Admin workspace</span></div><div className="dashboard-stats admin-stats"><div><span>Total businesses</span><b>{businesses.length.toString().padStart(2,'0')}</b><small>Across the directory</small></div><div><span>Needs review</span><b>{pending.length.toString().padStart(2,'0')}</b><small>Waiting for your attention</small></div><div><span>Live listings</span><b>{businesses.filter((business) => business.status === 'Approved').length.toString().padStart(2,'0')}</b><small>Visible to the community</small></div></div><div className="admin-section-heading"><div><span className="section-label">DIRECTORY MODERATION</span><h2>Business listings <span className="pending-count">{pending.length} pending</span></h2></div><select aria-label="Filter listing status" value={adminStatus} onChange={(event) => setAdminStatus(event.target.value)}><option>All statuses</option><option>Pending</option><option>Approved</option></select></div><div className="table-wrap admin-table"><table><thead><tr><th>BUSINESS</th><th>OWNER</th><th>CATEGORY</th><th>LOCATION</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{businesses.filter((business) => adminStatus === 'All statuses' || business.status === adminStatus).map((business) => <tr key={business.id}><td><span className="table-business-icon">{business.emoji}</span>{business.name}</td><td>{business.owner}</td><td>{business.category}</td><td>{business.area}</td><td><span className={`status-badge ${business.status.toLowerCase()}`}>{business.status}</span></td><td>{business.status === 'Pending' ? <div className="review-actions"><button onClick={() => { setBusinesses((items) => items.map((item) => item.id === business.id ? { ...item, status: 'Approved' } : item)); showToast('Business approved and published.'); }}>Approve</button><button onClick={() => { setBusinesses((items) => items.filter((item) => item.id !== business.id)); showToast('Listing removed.'); }}>Remove</button></div> : <span className="approved-check">✓ Live</span>}</td></tr>)}</tbody></table></div><p className="admin-disclaimer">Prototype admin workspace. Add secure roles and a backend before production use.</p></section>; };

  let content;
  if (routeName === 'businesses') content = <BusinessesPage/>;
  else if (routeName === 'business') content = <ExpandedBusinessDetailsPage/>;
  else if (routeName === 'login') content = <AccountFormPage/>;
  else if (routeName === 'signup') content = <AccountFormPage signup/>;
  else if (routeName === 'dashboard') content = user ? <DashboardOverview businesses={businesses} user={user} saved={saved} search={search} setSearch={setSearch} navigate={navigate} setDetailId={setDetailId} onToggleSaved={toggleSaved} openBusiness={openBusiness}/> : <AccountRequiredPage area="dashboard"/>;
  else if (routeName === 'profile') content = user ? <ProfilePage user={user} onSave={(nextUser) => { setUser((currentUser) => ({ ...currentUser, name: nextUser.name, email: currentUser?.email || '' })); showToast('Profile updated.'); }} onLogout={handleLogout}/> : <AccountRequiredPage area="profile"/>;
  else if (routeName === 'add-business') content = <AddBusinessFormPage user={user} onBack={() => navigate('/dashboard')} onSubmit={(business) => { setBusinesses((items) => [business, ...items]); if (!user) setUser({ name: business.owner, email: business.email }); showToast('Business submitted for approval.'); navigate('/dashboard'); }}/>;
  else if (routeName === 'admin') content = isAdmin ? <AdminPanel businesses={businesses} setBusinesses={setBusinesses} navigate={navigate} showToast={showToast}/> : <AdminAccessDeniedPage />;
  else content = <HomePage/>;
  const authRoute = routeName === 'login' || routeName === 'signup';

  return <div className={`app-layout ${authRoute ? 'auth-route' : ''}`}>
    {!authRoute && <aside id="mobile-navigation" className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}><a className="brand" href={toAppHref('/')} onClick={(event) => { event.preventDefault(); navigate('/'); }}><span className="brand-mark">n</span><span>nearwise<span className="brand-period">.</span></span></a><div className="sidebar-caption">DISCOVER</div><nav className="sidebar-nav">{navItems.map(navLink)}</nav><div className="sidebar-bottom"><div className="sidebar-community"><span>✳</span><b>Love local?</b><p>Help your neighbours find a new favourite.</p><button onClick={() => navigate('/add-business')}>Add your business →</button></div><div className="sidebar-account"><span className="avatar">{user?.name?.[0]?.toUpperCase() || 'N'}</span><div><b>{user?.name || 'Neighbour'}</b><small>{user ? 'Local member' : 'Guest account'}</small></div><button type="button" aria-label={user ? 'Sign out' : 'Sign in'} title={user ? 'Sign out' : 'Sign in'} onClick={() => user ? handleLogout() : navigate('/login')}>{user ? '···' : 'Sign in'}</button></div></div></aside>}
    {mobileNavOpen && <button className="mobile-nav-backdrop" type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}/>}
    <main className="app-main">{!authRoute && <header className="app-header"><button className="mobile-menu-toggle" type="button" onClick={() => setMobileNavOpen((open) => !open)} aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileNavOpen} aria-controls="mobile-navigation"><span className={`menu-glyph ${mobileNavOpen ? 'menu-glyph-open' : ''}`} aria-hidden="true"><i/><i/><i/></span></button><div className="breadcrumb"><span>Nearwise</span><b>/</b><strong>{routeName === 'home' ? 'Home' : routeName === 'business' ? 'Business details' : routeName.split('-').map((word) => word[0].toUpperCase()+word.slice(1)).join(' ')}</strong></div><div className="header-right">{link('/businesses', <><Icon name="search"/> Explore</>, 'header-explore')}<span className="header-divider"/>{user ? <><span className="header-user-label">Hi, {user.name?.split(' ')[0] || 'Neighbour'}</span>{link('/dashboard', 'Dashboard', 'header-dashboard')}<button type="button" className="header-signout" onClick={handleLogout}>Logout</button></> : <>{link('/login', 'Sign in', 'header-signin')}{link('/signup', 'Create account', 'header-signup')}</>}</div></header>}{authRoute && <header className="auth-topbar"><a className="brand" href={toAppHref('/')} onClick={(event) => { event.preventDefault(); navigate('/'); }}><span className="brand-mark">n</span><span>nearwise<span className="brand-period">.</span></span></a>{link('/', '← Back to directory', 'auth-back')}</header>}<div className="page-content">{content}</div>{!authRoute && <footer className="app-footer"><span>© 2026 Nearwise</span><span>Closer places. Better days. <b>♥</b></span></footer>}</main>
    {toast && <div className="toast-message" role="status">✳ &nbsp;{toast}</div>}
  </div>;
}
