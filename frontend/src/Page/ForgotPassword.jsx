import React, { useState } from "react";
import { Link } from "react-router-dom";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [resetUrl, setResetUrl] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) { setError("Please enter your email address."); return; }

        setError("");
        setLoading(true);

        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/forgot-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            });
            const data = await res.json();

            if (res.ok) {
                setSuccess(true);
                setResetUrl(data.resetUrl);
            } else {
                setError(data.error || "Something went wrong. Please try again.");
            }
        } catch (err) {
            setError("Could not reach the server. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-black">

            {/* Animated Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0" style={{
                    backgroundImage: `url('https://assets.nflxext.com/ffe/siteui/vlv3/9d3533b2-0e2b-40b2-95e0-fa474fe5b820/a6d2f3d6-69d8-4f05-aa5c-59e51c72facf/US-en-20240311-popsignuptwoweeks-perspective_alpha_website_large.jpg')`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    filter: "brightness(0.25) saturate(1.2)",
                }} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(229,9,20,0.12) 0%, transparent 60%, rgba(0,0,0,0.9) 100%)" }} />
                <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.75) 100%)" }} />
                {/* Glowing orbs */}
                <div className="absolute top-1/3 left-1/4 w-72 h-72 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(229,9,20,0.07), transparent)", animation: "pulse 5s ease-in-out infinite" }} />
                <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(229,9,20,0.05), transparent)", animation: "pulse 7s ease-in-out infinite 2s" }} />
            </div>

            {/* Card */}
            <div className="relative z-10 w-full max-w-md mx-4" style={{ animation: "slideUp 0.6s ease-out" }}>

                {/* Logo */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-black tracking-wider" style={{ color: "#e50914", textShadow: "0 0 30px rgba(229,9,20,0.5)" }}>
                        🎬 CINEMAX
                    </h1>
                    <p className="text-gray-400 text-sm mt-1 tracking-widest uppercase">Password Recovery</p>
                </div>

                <div className="rounded-2xl p-8 border border-gray-800" style={{
                    background: "rgba(10,10,10,0.88)",
                    backdropFilter: "blur(24px)",
                    boxShadow: "0 25px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(229,9,20,0.1), inset 0 1px 0 rgba(255,255,255,0.05)"
                }}>

                    {!success ? (
                        <>
                            {/* Header */}
                            <div className="mb-7 text-center">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                                    style={{ background: "rgba(229,9,20,0.12)", border: "1px solid rgba(229,9,20,0.25)" }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="#e50914" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                    </svg>
                                </div>
                                <h2 className="text-2xl font-bold text-white">Forgot Password?</h2>
                                <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                                    No worries! Enter your email address and we'll generate a reset link for you.
                                </p>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="mb-5 p-3 rounded-lg text-sm flex items-center gap-2"
                                    style={{ background: "rgba(229,9,20,0.15)", border: "1px solid rgba(229,9,20,0.3)", color: "#ff6b6b" }}>
                                    <span>⚠️</span> {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                {/* Email */}
                                <div className="relative group">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors pointer-events-none">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <input
                                        id="forgot-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value.trim())}
                                        placeholder="Enter your email address"
                                        className="w-full pl-12 pr-4 py-3.5 rounded-xl text-white text-sm outline-none transition-all"
                                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", caretColor: "#e50914" }}
                                        onFocus={e => { e.target.style.border = "1px solid rgba(229,9,20,0.6)"; e.target.style.background = "rgba(229,9,20,0.05)"; }}
                                        onBlur={e => { e.target.style.border = "1px solid rgba(255,255,255,0.08)"; e.target.style.background = "rgba(255,255,255,0.05)"; }}
                                    />
                                </div>

                                {/* Submit */}
                                <button
                                    id="forgot-submit"
                                    type="submit"
                                    disabled={loading}
                                    className="w-full font-bold py-3.5 rounded-xl mt-2 text-white transition-all duration-300"
                                    style={{
                                        background: loading ? "rgba(229,9,20,0.5)" : "linear-gradient(135deg, #e50914 0%, #b00710 100%)",
                                        boxShadow: loading ? "none" : "0 8px 25px rgba(229,9,20,0.4)"
                                    }}
                                    onMouseEnter={e => !loading && (e.currentTarget.style.boxShadow = "0 12px 35px rgba(229,9,20,0.6)")}
                                    onMouseLeave={e => !loading && (e.currentTarget.style.boxShadow = "0 8px 25px rgba(229,9,20,0.4)")}
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Sending...
                                        </span>
                                    ) : "🔑 Send Reset Link"}
                                </button>
                            </form>
                        </>
                    ) : (
                        /* Success State */
                        <div className="text-center py-4">
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-5"
                                style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)" }}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9" fill="none" viewBox="0 0 24 24" stroke="#22c55e" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Reset Link Generated!</h3>
                            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                                In production, this link would be emailed to <span className="text-white font-medium">{email}</span>. For this demo, click the link below:
                            </p>

                            <a
                                href={resetUrl}
                                className="inline-block w-full text-center py-3 px-4 rounded-xl font-semibold text-white mb-4 transition-all duration-300 text-sm break-all"
                                style={{ background: "linear-gradient(135deg, #e50914 0%, #b00710 100%)", boxShadow: "0 8px 25px rgba(229,9,20,0.4)" }}
                            >
                                🔗 Open Reset Password Page
                            </a>

                            <div className="mt-3 p-3 rounded-lg text-xs text-left"
                                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", color: "#9ca3af" }}>
                                <p className="mb-1 font-medium text-gray-300">⏱️ Token valid for 15 minutes</p>
                                <p className="break-all font-mono text-xs" style={{ color: "#f97316" }}>{resetUrl}</p>
                            </div>
                        </div>
                    )}

                    {/* Divider */}
                    <div className="flex items-center gap-3 mt-7 mb-5">
                        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
                        <span className="text-xs text-gray-600">OR</span>
                        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
                    </div>

                    <p className="text-center text-gray-500 text-sm">
                        Remember your password?{" "}
                        <Link to="/login" className="font-semibold transition-colors" style={{ color: "#e50914" }}
                            onMouseEnter={e => e.target.style.color = "#ff4d4d"}
                            onMouseLeave={e => e.target.style.color = "#e50914"}>
                            Sign In
                        </Link>
                    </p>
                </div>

                <p className="text-center text-xs text-gray-600 mt-5">🔒 Secured with 256-bit SSL encryption</p>
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 0.06; }
                    50% { transform: scale(1.1); opacity: 0.12; }
                }
                input::placeholder { color: rgba(156,163,175,0.55); }
            `}</style>
        </div>
    );
};

export default ForgotPassword;
