import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import useFetchDetails from "../hooks/useFetchDetails";

const WatchMovie = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hasBooking, setHasBooking] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checkingBooking, setCheckingBooking] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const controlsTimeoutRef = useRef(null);
  const containerRef = useRef(null);

  const { data: movie } = useFetchDetails(`/movies/${id}`);

  // Safely build a clean YouTube embed URL with required params
  const buildEmbedUrl = (rawUrl) => {
    const base = rawUrl || "https://www.youtube.com/embed/Po3jStA673E";
    try {
      const url = new URL(base);
      url.searchParams.set("autoplay", "1");
      url.searchParams.set("controls", "0");
      url.searchParams.set("rel", "0");
      url.searchParams.set("showinfo", "0");
      url.searchParams.set("modestbranding", "1");
      url.searchParams.set("iv_load_policy", "3");
      return url.toString();
    } catch {
      return `${base}?autoplay=1&controls=0&rel=0&showinfo=0&modestbranding=1&iv_load_policy=3`;
    }
  };

  // Verify if the user has booked this movie
  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      setIsLoggedIn(false);
      setHasBooking(false);
      setCheckingBooking(false);
      return;
    }

    setIsLoggedIn(true);

    fetch(`${import.meta.env.VITE_API_BASE_URL}/my-bookings`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
          }
          throw new Error(data.error || data.message || "Failed to check bookings");
        }
        return data;
      })
      .then(bookings => {
        if (Array.isArray(bookings)) {
          const booked = bookings.some(b => String(b.movieId) === String(id));
          setHasBooking(booked);
        }
        setCheckingBooking(false);
      })
      .catch(() => {
        setCheckingBooking(false);
      });
  }, [id, navigate]);

  // Hide controls after 3s of no mouse movement
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isPlaying]);

  // Simulate progress bar movement
  useEffect(() => {
    let interval;
    if (isPlaying && hasBooking) {
      interval = setInterval(() => {
        setProgress(p => (p >= 100 ? 0 : p + 0.1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, hasBooking]);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (percent) => {
    const totalSecs = Math.floor(percent * 1.5);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // ─── LOADING GATE ────────────────────────────────────────────────────────────
  if (checkingBooking) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white gap-6">
        <div className="relative w-20 h-20">
          <div className="w-20 h-20 border-4 border-t-red-600 border-gray-800/50 rounded-full animate-spin absolute inset-0" />
          <div className="w-20 h-20 border-4 border-r-red-600/30 border-transparent rounded-full animate-spin absolute inset-0 animation-delay-150" />
        </div>
        <div className="text-center">
          <p className="text-white font-bold text-lg">Validating Ticket Access</p>
          <p className="text-gray-500 text-sm mt-1">Checking your booking with our servers...</p>
        </div>
      </div>
    );
  }

  // ─── NOT LOGGED IN GATE ───────────────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-black relative flex items-center justify-center px-4 overflow-hidden">
        {/* Blurred Movie Background */}
        <div className="absolute inset-0 z-0">
          <div
            className="absolute inset-0 bg-cover bg-center scale-110"
            style={{
              backgroundImage: `url(${movie?.movieImage || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba"})`,
              filter: "blur(16px) brightness(0.2)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/40" />
        </div>

        <div className="relative z-10 max-w-md w-full text-center">
          {/* Lock Icon */}
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>

          <h1 className="text-4xl font-black text-white tracking-tight mb-3">Sign In Required</h1>
          <p className="text-gray-400 mb-8 leading-relaxed">
            You need to be logged in and have a valid booking to watch<br />
            <span className="text-white font-semibold">"{movie?.title || "this movie"}"</span>
          </p>

          <div className="space-y-3">
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-bold text-white text-base transition-all duration-300"
              style={{ background: "linear-gradient(135deg, #e50914 0%, #b00710 100%)", boxShadow: "0 8px 30px rgba(229,9,20,0.45)" }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              Sign In to Continue
            </Link>
            <button
              onClick={() => navigate(-1)}
              className="w-full py-4 rounded-2xl font-bold bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition-all text-base"
            >
              ← Go Back
            </button>
          </div>

          <p className="mt-6 text-gray-600 text-sm">
            No account?{" "}
            <Link to="/register" className="text-red-500 hover:text-red-400 font-semibold">Register here</Link>
          </p>
        </div>
      </div>
    );
  }

  // ─── NO BOOKING GATE ──────────────────────────────────────────────────────────
  if (!hasBooking) {
    return (
      <div className="min-h-screen bg-black relative flex items-center justify-center px-4 overflow-hidden">
        {/* Blurred Movie Background */}
        <div className="absolute inset-0 z-0">
          <div
            className="absolute inset-0 bg-cover bg-center scale-110"
            style={{
              backgroundImage: `url(${movie?.movieImage || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba"})`,
              filter: "blur(16px) brightness(0.2)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/40" />
        </div>

        <div className="relative z-10 max-w-md w-full">
          {/* Movie Poster Card */}
          {movie?.movieImage && (
            <div className="flex justify-center mb-8">
              <div className="w-32 h-44 rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl">
                <img src={movie.movieImage} alt={movie.title} className="w-full h-full object-cover" />
              </div>
            </div>
          )}

          <div className="bg-[#141414]/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 text-center shadow-2xl">
            {/* Ticket Icon */}
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-red-600/10 border border-red-500/20 flex items-center justify-center">
              <span className="text-3xl">🎟️</span>
            </div>

            <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">Ticket Required</h2>
            <p className="text-gray-400 mb-8 leading-relaxed text-sm">
              You haven't purchased a ticket for{" "}
              <span className="text-white font-semibold">"{movie?.title || "this movie"}"</span>.
              Book your seat to unlock the full cinematic experience.
            </p>

            {/* Movie Info Row */}
            {movie && (
              <div className="flex justify-center gap-4 mb-8 text-xs text-gray-500">
                {movie.language && <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full">{movie.language}</span>}
                {movie.duration && <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full">{movie.duration}</span>}
                {movie.genre && <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full">{movie.genre}</span>}
              </div>
            )}

            <div className="space-y-3">
              <Link
                to={`/movieDetails/${id}/BookingTicket`}
                className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-bold text-white text-base transition-all duration-300"
                style={{ background: "linear-gradient(135deg, #e50914 0%, #b00710 100%)", boxShadow: "0 8px 30px rgba(229,9,20,0.45)" }}
              >
                🎟️ Book Tickets Now
              </Link>
              <Link
                to={`/movieDetails/${id}`}
                className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition-all text-sm"
              >
                View Movie Details
              </Link>
              <button
                onClick={() => navigate(-1)}
                className="w-full py-3 text-sm text-gray-600 hover:text-gray-400 transition"
              >
                ← Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── FULLSCREEN PLAYER ────────────────────────────────────────────────────────
  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-black relative select-none overflow-hidden"
      style={{ cursor: showControls ? "default" : "none" }}
      onMouseMove={resetControlsTimer}
      onClick={() => setIsPlaying(p => !p)}
    >
      {/* Video Iframe */}
      <div className="absolute inset-0 w-full h-full z-0">
        <iframe
          className="w-full h-full scale-[1.02]"
          src={buildEmbedUrl(movie?.trailer)}
          title={movie?.title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>

      {/* Gradient Overlays */}
      <div className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-500 ${showControls ? "opacity-100" : "opacity-0"}`}>
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/90 to-transparent" />
      </div>

      {/* Controls Overlay */}
      <div
        className={`absolute inset-0 z-20 flex flex-col justify-between p-5 md:p-8 transition-all duration-500 ${
          showControls ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-11 h-11 rounded-full flex items-center justify-center bg-black/50 border border-white/10 text-white hover:bg-black/70 backdrop-blur transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight leading-tight">{movie?.title}</h1>
            <p className="text-xs text-gray-400 font-medium tracking-widest uppercase mt-0.5">
              {movie?.language && `${movie.language} · `}{movie?.duration || "Feature Film"}
            </p>
          </div>
          {/* HD Badge */}
          <div className="ml-auto flex items-center gap-2">
            <span className="bg-white/10 border border-white/15 text-white text-[10px] font-extrabold px-2.5 py-1 rounded tracking-widest backdrop-blur">
              ULTRA HD
            </span>
          </div>
        </div>

        {/* Center pause icon when paused */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          {!isPlaying && (
            <div className="w-24 h-24 rounded-full flex items-center justify-center bg-black/60 border border-white/20 backdrop-blur-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div className="space-y-3" onClick={e => e.stopPropagation()}>
          {/* Progress Bar */}
          <div className="flex items-center gap-3 group/progress">
            <span className="text-xs font-mono text-gray-300 w-10 shrink-0">{formatTime(progress)}</span>
            <div
              className="flex-1 h-1 group-hover/progress:h-1.5 bg-white/20 rounded-full cursor-pointer relative transition-all duration-200"
              onClick={e => {
                const rect = e.currentTarget.getBoundingClientRect();
                const newPct = ((e.clientX - rect.left) / rect.width) * 100;
                setProgress(Math.max(0, Math.min(100, newPct)));
              }}
            >
              <div
                className="absolute top-0 left-0 h-full bg-[#e50914] rounded-full"
                style={{ width: `${progress}%` }}
              >
                <div className="w-3 h-3 rounded-full bg-white absolute -right-1.5 top-1/2 -translate-y-1/2 shadow-lg opacity-0 group-hover/progress:opacity-100 transition-opacity" />
              </div>
            </div>
            <span className="text-xs font-mono text-gray-500 w-10 shrink-0 text-right">-{formatTime(100 - progress)}</span>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between">
            {/* Left: Playback Controls */}
            <div className="flex items-center gap-4 text-white">
              {/* Play / Pause */}
              <button
                onClick={() => setIsPlaying(p => !p)}
                className="hover:text-red-500 transition-colors"
              >
                {isPlaying ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                )}
              </button>

              {/* Rewind 10s */}
              <button onClick={() => setProgress(p => Math.max(0, p - 5))} className="hover:text-red-500 transition-colors text-xl" title="Rewind 10s">
                ⏪
              </button>

              {/* Forward 10s */}
              <button onClick={() => setProgress(p => Math.min(100, p + 5))} className="hover:text-red-500 transition-colors text-xl" title="Forward 10s">
                ⏩
              </button>

              {/* Volume Control */}
              <div className="flex items-center gap-2 group/vol">
                <button onClick={() => setIsMuted(m => !m)} className="text-xl hover:text-red-500 transition-colors">
                  {isMuted || volume === 0 ? "🔇" : volume < 50 ? "🔉" : "🔊"}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={e => { setVolume(e.target.value); setIsMuted(false); }}
                  className="w-0 group-hover/vol:w-20 transition-all duration-300 h-1 rounded-lg accent-red-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Right: Quality & Settings */}
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span className="bg-white/10 px-2 py-0.5 rounded text-[10px] text-white font-bold tracking-wider border border-white/10">
                1080p
              </span>
              <span className="text-xs hidden md:block">Eng [5.1 Dolby]</span>

              {/* Fullscreen Toggle */}
              <button onClick={handleFullscreen} className="hover:text-white transition-colors" title="Fullscreen">
                {isFullscreen ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WatchMovie;
