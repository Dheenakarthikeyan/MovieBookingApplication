import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [playingTrailer, setPlayingTrailer] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profileImage", file);

    const token = localStorage.getItem("token");
    setUploadingImage(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/upload-profile`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json();

      if (res.ok) {
        // Update user state and local storage
        const updatedUser = { ...user, profileImage: data.profileImage };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
        setSaveMsg("Profile picture updated! 📸");
        window.dispatchEvent(new Event("userProfileUpdated"));
        setTimeout(() => setSaveMsg(''), 2500);
      } else {
        setSaveMsg("Upload failed: " + (data.error || "Unknown error"));
        setTimeout(() => setSaveMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
      setSaveMsg("Could not upload profile picture.");
      setTimeout(() => setSaveMsg(''), 3000);
    } finally {
      setUploadingImage(false);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const u = JSON.parse(storedUser);
      setUser(u);
      setEditName(u.name);
    } else {
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`${import.meta.env.VITE_API_BASE_URL}/my-bookings`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setBookings(data);
        setLoadingBookings(false);
      })
      .catch(() => setLoadingBookings(false));
  }, []);

  const handleSaveName = () => {
    if (!editName.trim()) return;
    setSaving(true);
    const updatedUser = { ...user, name: editName.trim() };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
    window.dispatchEvent(new Event("userProfileUpdated"));
    setTimeout(() => {
      setSaving(false);
      setEditMode(false);
      setSaveMsg("Profile updated ✅");
      setTimeout(() => setSaveMsg(''), 2500);
    }, 600);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) return null;

  const totalBookings = bookings.length;
  const uniqueMovies = [...new Set(bookings.map(b => b.movieId))].length;

  const stats = [
    { label: "Total Tickets", value: totalBookings, icon: "🎟️", color: "#e50914" },
    { label: "Movies Watched", value: uniqueMovies, icon: "🎬", color: "#22c55e" },
    { label: "Member Since", value: "2024", icon: "⭐", color: "#f59e0b" },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'bookings', label: 'My Bookings', icon: '🎟️' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-black text-white">

      {/* Hero Banner */}
      <div className="relative h-64 md:h-80">
        <div className="absolute inset-0" style={{
          background: "linear-gradient(135deg, #1a0a0a 0%, #0a0a0a 40%, #1a0005 100%)"
        }} />
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse at 30% 50%, rgba(229,9,20,0.15), transparent 60%)"
        }} />
        {/* Animated orbs */}
        <div className="absolute top-10 right-1/4 w-40 h-40 rounded-full pointer-events-none" style={{
          background: "radial-gradient(circle, rgba(229,9,20,0.08), transparent)",
          animation: "float 6s ease-in-out infinite"
        }} />
        <div className="absolute bottom-0 left-0 right-0 h-32" style={{
          background: "linear-gradient(to top, black, transparent)"
        }} />

        {/* Profile Card overlapping banner */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-1/2 px-4 md:px-12 z-10">
          <div className="max-w-5xl mx-auto flex items-end gap-5">
            {/* Avatar */}
            <div className="relative group/avatar cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />
              <div className="w-28 h-28 md:w-32 md:h-32 rounded-full flex items-center justify-center text-5xl md:text-6xl font-black uppercase shadow-2xl overflow-hidden relative"
                style={{
                  background: "linear-gradient(135deg, #e50914, #b00710)",
                  boxShadow: "0 12px 40px rgba(229,9,20,0.4)",
                  border: "3px solid rgba(255,255,255,0.1)"
                }}>
                {user.profileImage ? (
                  <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  user.name.charAt(0)
                )}
                
                {/* Upload Hover Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex flex-col items-center justify-center text-xs text-white gap-1 font-bold">
                  <span>📸</span>
                  <span>{uploadingImage ? "Uploading..." : "Upload Photo"}</span>
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-xs"
                style={{ background: "#22c55e", border: "2px solid black" }}>
                ✓
              </div>
            </div>

            {/* Name & email */}
            <div className="mb-2">
              <h1 className="text-2xl md:text-3xl font-bold">{user.name}</h1>
              <p className="text-gray-400 text-sm">{user.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto px-4 md:px-12 pt-24 pb-16">

        {/* Save message toast */}
        {saveMsg && (
          <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-xl text-sm font-medium flex items-center gap-2"
            style={{
              background: "rgba(34,197,94,0.15)",
              border: "1px solid rgba(34,197,94,0.3)",
              color: "#4ade80",
              animation: "slideDown 0.3s ease-out"
            }}>
            {saveMsg}
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {stats.map((s, i) => (
            <div key={i} className="rounded-xl p-4 md:p-5 text-center transition-all duration-300 hover:scale-[1.02] cursor-default"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
                backdropFilter: "blur(10px)"
              }}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-2xl md:text-3xl font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-1 uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 p-1 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 py-3 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2"
              style={{
                background: activeTab === tab.id ? "rgba(229,9,20,0.15)" : "transparent",
                color: activeTab === tab.id ? "#fff" : "#6b7280",
                border: activeTab === tab.id ? "1px solid rgba(229,9,20,0.3)" : "1px solid transparent"
              }}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* === OVERVIEW TAB === */}
        {activeTab === 'overview' && (
          <div style={{ animation: "fadeIn 0.4s ease-out" }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Account Info */}
              <div className="rounded-2xl p-6" style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)"
              }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span style={{ color: "#e50914" }}>👤</span> Account Information
                </h3>
                <div className="space-y-4">
                  {[
                    { label: "Full Name", value: user.name },
                    { label: "Email", value: user.email },
                    { label: "Account ID", value: user.id?.slice(-8)?.toUpperCase() || "N/A" },
                    { label: "Status", value: "Active", isStatus: true }
                  ].map((item, i) => (
                    <div key={i} className="flex justify-between items-center py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <span className="text-xs uppercase tracking-wider text-gray-500">{item.label}</span>
                      {item.isStatus ? (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: "rgba(34,197,94,0.15)", color: "#4ade80" }}>● Active</span>
                      ) : (
                        <span className="text-sm text-gray-300">{item.value}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity */}
              <div className="rounded-2xl p-6" style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)"
              }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span style={{ color: "#f59e0b" }}>🕐</span> Recent Activity
                </h3>
                {bookings.length > 0 ? (
                  <div className="space-y-3">
                    {bookings.slice(0, 4).map((b, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-white/[0.03]"
                        style={{ border: "1px solid rgba(255,255,255,0.04)" }}>
                        {b.movieImage && (
                          <img src={b.movieImage} alt={b.movieTitle} className="w-10 h-14 rounded-lg object-cover" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{b.movieTitle}</p>
                          <p className="text-xs text-gray-500">{b.date} · {b.time}</p>
                        </div>
                        <span className="text-xs px-2 py-1 rounded-full" style={{
                          background: b.paymentStatus === 'Completed' ? "rgba(34,197,94,0.12)" : "rgba(245,158,11,0.12)",
                          color: b.paymentStatus === 'Completed' ? "#4ade80" : "#fbbf24"
                        }}>{b.paymentStatus === 'Completed' ? '✓' : '⏳'}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-3">🍿</div>
                    <p className="text-gray-500 text-sm">No bookings yet</p>
                    <Link to="/MovieShowList" className="inline-block mt-3 text-sm font-medium" style={{ color: "#e50914" }}>Browse Movies →</Link>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Browse Movies", icon: "🎬", to: "/MovieShowList" },
                { label: "My Bookings", icon: "🎟️", action: () => setActiveTab('bookings') },
                { label: "Popular", icon: "🔥", to: "/movies/Popular" },
                { label: "Upcoming", icon: "📅", to: "/movies/Upcoming" },
              ].map((action, i) => (
                action.to ? (
                  <Link key={i} to={action.to}
                    className="flex items-center gap-3 p-4 rounded-xl transition-all duration-300 hover:scale-[1.02]"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <span className="text-xl">{action.icon}</span>
                    <span className="text-sm text-gray-300">{action.label}</span>
                  </Link>
                ) : (
                  <button key={i} onClick={action.action}
                    className="flex items-center gap-3 p-4 rounded-xl transition-all duration-300 hover:scale-[1.02] text-left"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <span className="text-xl">{action.icon}</span>
                    <span className="text-sm text-gray-300">{action.label}</span>
                  </button>
                )
              ))}
            </div>
          </div>
        )}

        {/* === BOOKINGS TAB === */}
        {activeTab === 'bookings' && (
          <div style={{ animation: "fadeIn 0.4s ease-out" }}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">My Bookings ({totalBookings})</h3>
              <Link to="/MovieShowList" className="text-sm font-medium px-4 py-2 rounded-lg transition-all"
                style={{ background: "rgba(229,9,20,0.15)", color: "#e50914", border: "1px solid rgba(229,9,20,0.3)" }}>
                + Book New
              </Link>
            </div>

            {loadingBookings ? (
              <div className="text-center py-16">
                <div className="inline-block w-10 h-10 border-2 border-gray-700 border-t-red-500 rounded-full" style={{ animation: "spin 0.8s linear infinite" }} />
                <p className="text-gray-500 mt-4 text-sm">Loading your tickets...</p>
              </div>
            ) : bookings.length > 0 ? (
              <div className="space-y-4">
                {bookings.map((booking, i) => (
                  <div key={booking.id || i} className="rounded-2xl overflow-hidden transition-all duration-300"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: playingTrailer === booking.id ? "1px solid rgba(229,9,20,0.4)" : "1px solid rgba(255,255,255,0.06)"
                    }}>

                    {/* Booking card */}
                    <div className="flex gap-4 p-5">
                      {/* Movie poster */}
                      <div className="relative flex-shrink-0 group cursor-pointer"
                        onClick={() => navigate(`/movieDetails/${booking.movieId}`)}>
                        {booking.movieImage && (
                          <>
                            <img src={booking.movieImage} alt={booking.movieTitle}
                              className="w-24 h-36 md:w-28 md:h-40 rounded-xl object-cover transition-all duration-300 group-hover:brightness-75" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "rgba(0,0,0,0.7)" }}>
                                <span className="text-sm">🔍</span>
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-bold text-lg leading-tight">{booking.movieTitle}</h4>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              {booking.language && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)", color: "#9ca3af" }}>{booking.language}</span>}
                              {booking.duration && <span className="text-xs text-gray-500">⏱ {booking.duration}</span>}
                              {booking.rating > 0 && <span className="text-xs text-yellow-400">⭐ {booking.rating}</span>}
                            </div>
                          </div>
                          <span className="text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0" style={{
                            background: booking.paymentStatus === 'Completed' ? "rgba(34,197,94,0.12)" : "rgba(245,158,11,0.12)",
                            color: booking.paymentStatus === 'Completed' ? "#4ade80" : "#fbbf24",
                            border: booking.paymentStatus === 'Completed' ? "1px solid rgba(34,197,94,0.2)" : "1px solid rgba(245,158,11,0.2)"
                          }}>
                            {booking.paymentStatus === 'Completed' ? '✓ Confirmed' : '⏳ Pending'}
                          </span>
                        </div>

                        {/* Details grid */}
                        <div className="grid grid-cols-3 gap-3 mt-2">
                          {[
                            { label: "Date", value: booking.date, icon: "📅" },
                            { label: "Time", value: booking.time, icon: "🕐" },
                            { label: "Seat", value: booking.seatNumber, icon: "💺" }
                          ].map((d, j) => (
                            <div key={j} className="p-2 rounded-lg text-center" style={{ background: "rgba(255,255,255,0.03)" }}>
                              <div className="text-xs text-gray-500 mb-0.5">{d.icon} {d.label}</div>
                              <div className="text-sm font-medium text-gray-200">{d.value}</div>
                            </div>
                          ))}
                        </div>

                        {/* Action buttons */}
                        <div className="flex gap-2 mt-3 flex-wrap">
                          {booking.trailer && (
                            <button
                              onClick={() => setPlayingTrailer(playingTrailer === booking.id ? null : booking.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300"
                              style={{
                                background: playingTrailer === booking.id ? "rgba(229,9,20,0.2)" : "rgba(229,9,20,0.1)",
                                color: "#e50914",
                                border: "1px solid rgba(229,9,20,0.2)"
                              }}
                              onMouseEnter={e => e.currentTarget.style.background = "rgba(229,9,20,0.25)"}
                              onMouseLeave={e => e.currentTarget.style.background = playingTrailer === booking.id ? "rgba(229,9,20,0.2)" : "rgba(229,9,20,0.1)"}
                            >
                              {playingTrailer === booking.id ? '⏹ Hide Trailer' : '▶ Watch Trailer'}
                            </button>
                          )}
                          <Link
                            to={`/watch/${booking.movieId}`}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30"
                          >
                            🖥️ Watch Movie (Netflix Mode)
                          </Link>
                          <button
                            onClick={() => navigate(`/movieDetails/${booking.movieId}`)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                            style={{ background: "rgba(255,255,255,0.05)", color: "#9ca3af", border: "1px solid rgba(255,255,255,0.06)" }}
                          >
                            🎬 Movie Details
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Inline Trailer Player */}
                    {playingTrailer === booking.id && booking.trailer && (
                      <div style={{ animation: "expandDown 0.4s ease-out" }}>
                        <div className="px-5 pb-5">
                          <div className="rounded-xl overflow-hidden" style={{
                            border: "1px solid rgba(229,9,20,0.2)",
                            boxShadow: "0 0 30px rgba(229,9,20,0.1)"
                          }}>
                            <div className="relative" style={{ paddingBottom: "56.25%" }}>
                              <iframe
                                className="absolute inset-0 w-full h-full"
                                src={`${booking.trailer}${booking.trailer.includes('?') ? '&' : '?'}autoplay=1`}
                                title={`${booking.movieTitle} Trailer`}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          </div>
                          <p className="text-center text-xs text-gray-600 mt-2">
                            🎬 {booking.movieTitle} — Official Trailer
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 rounded-2xl" style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.05)"
              }}>
                <div className="text-5xl mb-4">🍿</div>
                <h3 className="text-xl font-bold mb-2">No Bookings Yet</h3>
                <p className="text-gray-500 text-sm mb-6">Start your cinematic journey today!</p>
                <Link to="/MovieShowList"
                  className="inline-block px-6 py-2.5 rounded-xl font-medium text-white text-sm transition-all"
                  style={{ background: "linear-gradient(135deg, #e50914, #b00710)", boxShadow: "0 8px 25px rgba(229,9,20,0.3)" }}>
                  Browse Movies
                </Link>
              </div>
            )}
          </div>
        )}

        {/* === SETTINGS TAB === */}
        {activeTab === 'settings' && (
          <div style={{ animation: "fadeIn 0.4s ease-out" }}>
            <div className="space-y-6">

              {/* Edit Profile */}
              <div className="rounded-2xl p-6" style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)"
              }}>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <span style={{ color: "#e50914" }}>✏️</span> Edit Profile
                  </h3>
                  {!editMode && (
                    <button onClick={() => setEditMode(true)}
                      className="text-xs font-medium px-4 py-1.5 rounded-lg transition-all"
                      style={{ background: "rgba(229,9,20,0.1)", color: "#e50914", border: "1px solid rgba(229,9,20,0.2)" }}>
                      Edit
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Name field */}
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-2 block">Full Name</label>
                    {editMode ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl text-white text-sm outline-none transition-all"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(229,9,20,0.4)",
                          caretColor: "#e50914"
                        }}
                      />
                    ) : (
                      <div className="w-full px-4 py-3 rounded-xl text-gray-300 text-sm"
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                        {user.name}
                      </div>
                    )}
                  </div>

                  {/* Email field (readonly) */}
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-2 block">Email Address</label>
                    <div className="w-full px-4 py-3 rounded-xl text-gray-500 text-sm flex items-center justify-between"
                      style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                      <span>{user.email}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.05)", color: "#6b7280" }}>🔒 Locked</span>
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-2 block">Password</label>
                    <div className="w-full px-4 py-3 rounded-xl text-gray-500 text-sm flex items-center justify-between"
                      style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                      <span>••••••••••</span>
                      <Link to="/forgot-password" className="text-xs font-medium transition-colors" style={{ color: "#e50914" }}>
                        Change
                      </Link>
                    </div>
                  </div>

                  {/* Save / Cancel buttons */}
                  {editMode && (
                    <div className="flex gap-3 pt-2">
                      <button onClick={handleSaveName} disabled={saving}
                        className="flex-1 py-3 rounded-xl font-medium text-white text-sm transition-all"
                        style={{
                          background: saving ? "rgba(229,9,20,0.5)" : "linear-gradient(135deg, #e50914, #b00710)",
                          boxShadow: saving ? "none" : "0 8px 25px rgba(229,9,20,0.3)"
                        }}>
                        {saving ? "Saving..." : "💾 Save Changes"}
                      </button>
                      <button onClick={() => { setEditMode(false); setEditName(user.name); }}
                        className="px-6 py-3 rounded-xl font-medium text-sm transition-all text-gray-400"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Danger Zone */}
              <div className="rounded-2xl p-6" style={{
                background: "rgba(229,9,20,0.03)",
                border: "1px solid rgba(229,9,20,0.1)"
              }}>
                <h3 className="text-lg font-bold mb-2 flex items-center gap-2 text-red-400">
                  ⚠️ Danger Zone
                </h3>
                <p className="text-gray-500 text-sm mb-4">These actions are irreversible. Please proceed with caution.</p>
                <button onClick={handleLogout}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium transition-all"
                  style={{ background: "rgba(229,9,20,0.1)", color: "#e50914", border: "1px solid rgba(229,9,20,0.25)" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(229,9,20,0.2)"}
                  onMouseLeave={e => e.currentTarget.style.background = "rgba(229,9,20,0.1)"}>
                  🚪 Sign Out
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-15px) scale(1.05); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes expandDown {
          from { opacity: 0; max-height: 0; }
          to { opacity: 1; max-height: 600px; }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Profile;
