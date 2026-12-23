import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            setError("Please fill in all fields.");
            return;
        }

        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (response.ok) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                navigate("/");
            } else {
                setError(data.error || "Invalid credentials. Please try again.");
            }
        } catch (err) {
            setError("Could not reach the server. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-black">

            {/* Animated background */}
            <div className="absolute inset-0 z-0">
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `url('https://assets.nflxext.com/ffe/siteui/vlv3/9d3533b2-0e2b-40b2-95e0-fa474fe5b820/a6d2f3d6-69d8-4f05-aa5c-59e51c72facf/US-en-20240311-popsignuptwoweeks-perspective_alpha_website_large.jpg')`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        filter: "brightness(0.3) saturate(1.2)",
                    }}
                />
                {/* Gradient overlays */}
                <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(229,9,20,0.15) 0%, transparent 50%, rgba(0,0,0,0.8) 100%)" }} />
                <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.7) 100%)" }} />

                {/* Floating particles */}
                <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-5" style={{ background: "radial-gradient(circle, #e50914, transparent)", animation: "pulse 4s ease-in-out infinite" }} />
                <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full opacity-5" style={{ background: "radial-gradient(circle, #e50914, transparent)", animation: "pulse 6s ease-in-out infinite 2s" }} />
            </div>

            {/* Main card */}
            <div className="relative z-10 w-full max-w-md mx-4" style={{ animation: "slideUp 0.6s ease-out" }}>

                {/* Logo */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-black tracking-wider" style={{ color: "#e50914", textShadow: "0 0 30px rgba(229,9,20,0.5)", fontFamily: "Poppins, sans-serif" }}>
                        🎬 CINEMAX
                    </h1>
                    <p className="text-gray-400 text-sm mt-1 tracking-widest uppercase">Your Premium Movie Experience</p>
                </div>

                {/* Card */}
                <div
                    className="rounded-2xl p-8 border border-gray-800 shadow-2xl"
                    style={{
                        background: "rgba(10, 10, 10, 0.85)",
                        backdropFilter: "blur(20px)",
                        boxShadow: "0 25px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(229,9,20,0.1), inset 0 1px 0 rgba(255,255,255,0.05)"
                    }}
                >
                    <div className="mb-7">
                        <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
                        <p className="text-gray-500 text-sm mt-1">Sign in to continue your cinematic journey</p>
                    </div>

                    {/* Error message */}
                    {error && (
                        <div
                            className="mb-5 p-3 rounded-lg text-sm flex items-center gap-2"
                            style={{ background: "rgba(229,9,20,0.15)", border: "1px solid rgba(229,9,20,0.3)", color: "#ff6b6b" }}
                        >
                            <span>⚠️</span> {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="flex flex-col gap-4">

                        {/* Email Field */}
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                </svg>
                            </div>
                            <input
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value.trim())}
                                placeholder="Email address"
                                className="w-full pl-12 pr-4 py-3.5 rounded-xl text-white text-sm outline-none transition-all"
                                style={{
                                    background: "rgba(255,255,255,0.05)",
                                    border: "1px solid rgba(255,255,255,0.08)",
                                    caretColor: "#e50914"
                                }}
                                onFocus={e => { e.target.style.border = "1px solid rgba(229,9,20,0.6)"; e.target.style.background = "rgba(229,9,20,0.05)"; }}
                                onBlur={e => { e.target.style.border = "1px solid rgba(255,255,255,0.08)"; e.target.style.background = "rgba(255,255,255,0.05)"; }}
                            />
                        </div>

                        {/* Password Field */}
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Password"
                                className="w-full pl-12 pr-12 py-3.5 rounded-xl text-white text-sm outline-none transition-all"
                                style={{
                                    background: "rgba(255,255,255,0.05)",
                                    border: "1px solid rgba(255,255,255,0.08)",
                                    caretColor: "#e50914"
                                }}
                                onFocus={e => { e.target.style.border = "1px solid rgba(229,9,20,0.6)"; e.target.style.background = "rgba(229,9,20,0.05)"; }}
                                onBlur={e => { e.target.style.border = "1px solid rgba(255,255,255,0.08)"; e.target.style.background = "rgba(255,255,255,0.05)"; }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                )}
                            </button>
                        </div>

                        {/* Remember + Forgot */}
                        <div className="flex justify-between items-center text-sm mt-1">
                            <label className="flex items-center gap-2 cursor-pointer text-gray-400 hover:text-gray-300 transition-colors">
                                <input type="checkbox" className="w-4 h-4 rounded" style={{ accentColor: "#e50914" }} />
                                Remember me
                            </label>
                            <Link to="/forgot-password" className="text-gray-500 hover:text-red-400 cursor-pointer transition-colors text-xs">Forgot password?</Link>
                        </div>

                        {/* Submit Button */}
                        <button
                            id="login-submit"
                            type="submit"
                            disabled={loading}
                            className="w-full font-bold py-3.5 rounded-xl mt-2 text-white transition-all duration-300 relative overflow-hidden"
                            style={{
                                background: loading ? "rgba(229,9,20,0.5)" : "linear-gradient(135deg, #e50914 0%, #b00710 100%)",
                                boxShadow: loading ? "none" : "0 8px 25px rgba(229,9,20,0.4)",
                                transform: loading ? "scale(0.98)" : "scale(1)"
                            }}
                            onMouseEnter={e => !loading && (e.target.style.boxShadow = "0 12px 35px rgba(229,9,20,0.6)")}
                            onMouseLeave={e => !loading && (e.target.style.boxShadow = "0 8px 25px rgba(229,9,20,0.4)")}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Signing In...
                                </span>
                            ) : "🎟️ Sign In"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6">
                        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
                        <span className="text-xs text-gray-600">OR</span>
                        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
                    </div>

                    {/* Register link */}
                    <p className="text-center text-gray-500 text-sm">
                        New to CineMax?{" "}
                        <Link to="/register" className="font-semibold transition-colors" style={{ color: "#e50914" }}
                            onMouseEnter={e => e.target.style.color = "#ff4d4d"}
                            onMouseLeave={e => e.target.style.color = "#e50914"}>
                            Create an account
                        </Link>
                    </p>
                </div>

                {/* Footer note */}
                <p className="text-center text-xs text-gray-600 mt-6">
                    🔒 Secured with 256-bit SSL encryption
                </p>
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 0.05; }
                    50% { transform: scale(1.1); opacity: 0.1; }
                }
                input::placeholder { color: rgba(156,163,175,0.6); }
            `}</style>
        </div>
    );
};

export default Login;
