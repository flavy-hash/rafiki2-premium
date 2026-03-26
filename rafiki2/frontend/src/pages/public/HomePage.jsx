import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../../utils/api';
import PublicNav from '../../components/shared/PublicNav';
import ProfileCard from '../../components/shared/ProfileCard';
import Logo from '../../components/shared/Logo';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, Star, X, Sparkles } from 'lucide-react';

const LIMIT = 12;

export default function HomePage() {
  const [profiles,   setProfiles]   = useState([]);
  const [locations,  setLocations]  = useState([]);
  const [subLocs,    setSubLocs]    = useState([]);
  const [total,      setTotal]      = useState(0);
  const [page,       setPage]       = useState(1);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [locId,      setLocId]      = useState('');
  const [subLocId,   setSubLocId]   = useState('');
  const [featured,   setFeatured]   = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const gridRef = useRef(null);

  useEffect(() => {
    api.get('/public/locations').then(r => setLocations(r.data.data));
  }, []);

  useEffect(() => {
    setSubLocId('');
    if (!locId) { setSubLocs([]); return; }
    api.get(`/public/sub-locations?location_id=${locId}`).then(r => setSubLocs(r.data.data));
  }, [locId]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page, limit: LIMIT });
      if (search)   p.set('search',          search);
      if (locId)    p.set('location_id',     locId);
      if (subLocId) p.set('sub_location_id', subLocId);
      if (featured) p.set('featured',        '1');
      const { data } = await api.get(`/public/profiles?${p}`);
      setProfiles(data.data);
      setTotal(data.total);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search, locId, subLocId, featured]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, locId, subLocId, featured]);

  const clearAll  = () => { setSearch(''); setLocId(''); setSubLocId(''); setFeatured(false); };
  const hasFilter = !!(search || locId || subLocId || featured);
  const totalPages = Math.ceil(total / LIMIT);

  const scrollToGrid = () => gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const changePage = (n) => { setPage(n); scrollToGrid(); };

  return (
    <div className="min-h-screen" style={{ background: 'var(--black)' }}>
      <PublicNav />

      {/* ── HERO ──────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Ambient background blobs */}
        <div className="hero-glow" style={{ width:500, height:500, background:'rgba(196,30,58,0.08)', top:'20%', left:'60%', transform:'translate(-50%,-50%)' }} />
        <div className="hero-glow" style={{ width:300, height:300, background:'rgba(196,30,58,0.05)', top:'70%', left:'20%' }} />
        {/* Decorative lines */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-40 opacity-20"
            style={{ background: 'linear-gradient(to bottom, transparent, var(--red), transparent)' }} />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-32 opacity-10"
            style={{ background: 'linear-gradient(to top, transparent, var(--red), transparent)' }} />
        </div>

        <div className="relative z-10 text-center px-6 py-24 max-w-4xl mx-auto">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 anim-fade-in"
            style={{ background:'rgba(196,30,58,0.08)', border:'1px solid rgba(196,30,58,0.2)', borderRadius:'99px' }}>
            <Sparkles size={12} style={{ color:'var(--red)' }} />
            <span className="font-sans text-2xs font-semibold tracking-widest uppercase" style={{ color:'var(--red)' }}>
              Tanzania's Premier Directory
            </span>
          </div>

          {/* Main headline */}
          <h1 className="font-serif font-black text-r-text leading-none mb-4 anim-fade-up delay-100"
            style={{ fontSize:'clamp(64px, 12vw, 120px)', letterSpacing:'-0.02em' }}>
            RAFIKI
          </h1>

          {/* Subline */}
          <p className="font-serif italic font-normal text-r-muted mb-6 anim-fade-up delay-200"
            style={{ fontSize:'clamp(18px, 2.5vw, 26px)' }}>
            "Let's Connect"
          </p>

          <p className="font-sans text-r-muted font-light max-w-sm mx-auto mb-12 leading-relaxed anim-fade-up delay-300"
            style={{ fontSize:15 }}>
            Discover remarkable profiles across Tanzania. Real people, verified presences.
          </p>

          {/* Hero search */}
          <div className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto anim-fade-up delay-400">
            <div className="flex-1 flex items-center gap-3 px-4"
              style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', backdropFilter:'blur(8px)' }}>
              <Search size={16} style={{ color:'var(--red)', flexShrink:0 }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && scrollToGrid()}
                placeholder="Search by name..."
                className="flex-1 py-3.5 font-sans text-sm bg-transparent outline-none"
                style={{ color:'var(--text)' }}
              />
              {search && (
                <button onClick={() => setSearch('')} style={{ color:'var(--muted)' }}>
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              onClick={() => { scrollToGrid(); }}
              className="btn-primary font-sans text-sm font-semibold tracking-widest uppercase px-6"
            >
              Discover
            </button>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-14 anim-fade-up delay-500">
            {[{ n: total > 0 ? `${total}+` : '...', l: 'Profiles' }, { n: `${locations.length}+`, l: 'Locations' }, { n: '100%', l: 'Verified' }].map((s,i) => (
              <div key={i} className="text-center">
                <p className="font-serif font-bold text-r-red" style={{ fontSize:28 }}>{s.n}</p>
                <p className="font-sans text-2xs font-medium tracking-widest uppercase text-r-muted mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 anim-fade-in delay-500">
          <span className="font-sans text-2xs tracking-widest uppercase text-r-muted">Scroll</span>
          <div className="w-px h-10 opacity-20" style={{ background:'linear-gradient(to bottom, var(--red), transparent)' }} />
        </div>
      </section>

      {/* ── TICKER BAR ─────────────────────────────── */}
      <div className="overflow-hidden py-3" style={{ background:'var(--red)', borderTop:'1px solid rgba(255,255,255,0.1)' }}>
        <div className="ticker-inner">
          {[...Array(4)].map((_,i) => (
            <span key={i} className="font-sans text-xs font-semibold tracking-widest uppercase text-white/90 px-8">
              ✦ Discover &nbsp; ✦ Connect &nbsp; ✦ Explore Tanzania &nbsp; ✦ Verified Profiles &nbsp; ✦ Let's Connect &nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* ── PROFILES SECTION ───────────────────────── */}
      <section ref={gridRef} className="px-4 md:px-8 py-12 max-w-7xl mx-auto">
        {/* Section header */}
        <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
          <div>
            <p className="font-sans text-2xs font-semibold tracking-widest uppercase text-r-red mb-2">Browse</p>
            <h2 className="font-serif font-bold text-r-text" style={{ fontSize:'clamp(28px, 4vw, 42px)' }}>
              {hasFilter ? 'Search Results' : 'All Profiles'}
            </h2>
            <p className="font-sans text-sm text-r-muted mt-1">
              {loading ? 'Loading...' : `${total.toLocaleString()} profile${total !== 1 ? 's' : ''} found`}
            </p>
          </div>

          <button onClick={() => setShowFilter(!showFilter)}
            className={`flex items-center gap-2 font-sans text-xs font-semibold tracking-widest uppercase px-4 py-2.5 transition-all ${showFilter ? 'text-r-red' : 'text-r-muted hover:text-r-text'}`}
            style={{ border:`1px solid ${showFilter ? 'var(--border-red)' : 'var(--border)'}` }}>
            <SlidersHorizontal size={14} /> Filters {hasFilter && <span className="w-2 h-2 rounded-full bg-r-red" />}
          </button>
        </div>

        {/* Filter panel */}
        {showFilter && (
          <div className="glass-card p-5 mb-8 anim-scale-in"
            style={{ border:'1px solid var(--border-red)' }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search */}
              <div className="flex items-center gap-2 px-3 py-2.5"
                style={{ background:'var(--deep)', border:'1px solid var(--border)' }}>
                <Search size={14} style={{ color:'var(--muted)' }} />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Name..."
                  className="flex-1 text-sm font-sans bg-transparent outline-none"
                  style={{ color:'var(--text)' }} />
              </div>

              {/* Location */}
              <select value={locId} onChange={e => setLocId(e.target.value)}
                className="px-3 py-2.5 text-sm font-sans outline-none"
                style={{ background:'var(--deep)', border:'1px solid var(--border)', color:'var(--text)' }}>
                <option value="">All Locations</option>
                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>

              {/* Sub-location */}
              <select value={subLocId} onChange={e => setSubLocId(e.target.value)}
                disabled={!locId || subLocs.length === 0}
                className="px-3 py-2.5 text-sm font-sans outline-none"
                style={{ background:'var(--deep)', border:'1px solid var(--border)', color: locId && subLocs.length ? 'var(--text)' : 'var(--muted)', opacity: !locId || subLocs.length === 0 ? 0.5 : 1 }}>
                <option value="">{locId && subLocs.length ? 'All Areas' : 'Select location first'}</option>
                {subLocs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>

              {/* Featured */}
              <button onClick={() => setFeatured(f => !f)}
                className="flex items-center justify-center gap-2 px-3 py-2.5 font-sans text-xs font-semibold tracking-widest uppercase transition-all"
                style={{ background: featured ? 'rgba(201,168,76,0.1)' : 'var(--deep)', border: `1px solid ${featured ? 'rgba(201,168,76,0.4)' : 'var(--border)'}`, color: featured ? '#C9A84C' : 'var(--muted)' }}>
                <Star size={13} fill={featured ? 'currentColor' : 'none'} /> Featured only
              </button>
            </div>

            {hasFilter && (
              <button onClick={clearAll}
                className="mt-3 flex items-center gap-1.5 font-sans text-xs font-medium text-r-muted hover:text-r-text transition-colors">
                <X size={12} /> Clear all filters
              </button>
            )}
          </div>
        )}

        {/* ── GRID ─────────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="skeleton" style={{ aspectRatio:'2/3', borderRadius:'2px' }} />
            ))}
          </div>
        ) : profiles.length === 0 ? (
          <div className="text-center py-32">
            <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-full"
              style={{ background:'rgba(196,30,58,0.08)', border:'1px solid var(--border-red)' }}>
              <Search size={24} style={{ color:'var(--red)' }} />
            </div>
            <h3 className="font-serif font-bold text-r-text text-2xl mb-2">No profiles found</h3>
            <p className="font-sans text-r-muted text-sm">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {profiles.map((p, i) => (
              <ProfileCard key={p.id} profile={p} delay={Math.min(i, 8) * 50} />
            ))}
          </div>
        )}

        {/* ── PAGINATION ───────────────────────────── */}
        {totalPages > 1 && !loading && (
          <div className="flex items-center justify-center gap-2 mt-12">
            <button disabled={page === 1} onClick={() => changePage(page - 1)}
              className="w-10 h-10 flex items-center justify-center transition-all disabled:opacity-30"
              style={{ border:'1px solid var(--border)', color:'var(--muted)' }}
              onMouseEnter={e => { if (page > 1) { e.currentTarget.style.borderColor='var(--red)'; e.currentTarget.style.color='var(--red)'; } }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--muted)'; }}>
              <ChevronLeft size={16} />
            </button>

            {[...Array(Math.min(totalPages, 7))].map((_, i) => {
              const pg = i + 1;
              return (
                <button key={pg} onClick={() => changePage(pg)}
                  className="w-10 h-10 font-sans text-sm font-medium transition-all"
                  style={{ background: page===pg ? 'var(--red)' : 'transparent', border:`1px solid ${page===pg ? 'var(--red)' : 'var(--border)'}`, color: page===pg ? '#fff' : 'var(--muted)' }}>
                  {pg}
                </button>
              );
            })}
            {totalPages > 7 && <span className="text-r-muted font-sans text-sm">···</span>}

            <button disabled={page === totalPages} onClick={() => changePage(page + 1)}
              className="w-10 h-10 flex items-center justify-center transition-all disabled:opacity-30"
              style={{ border:'1px solid var(--border)', color:'var(--muted)' }}
              onMouseEnter={e => { if (page < totalPages) { e.currentTarget.style.borderColor='var(--red)'; e.currentTarget.style.color='var(--red)'; } }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--muted)'; }}>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </section>

      {/* ── FOOTER ────────────────────────────────── */}
      <footer className="mt-16 py-10 text-center" style={{ borderTop:'1px solid var(--border)' }}>
        <Logo size="sm" />
        <p className="font-sans text-xs text-r-muted mt-4 tracking-widest uppercase">
          © 2026 RAFIKI · Let's Connect · Tanzania
        </p>
      </footer>
    </div>
  );
}