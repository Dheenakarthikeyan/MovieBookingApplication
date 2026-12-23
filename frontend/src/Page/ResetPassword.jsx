import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";
    const email = searchParams.get("email") || "";

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const getPasswordStrength = (pwd) => {
        if (!pwd) return { level: 0, label: "", color: "" };
        if (pwd.length < 6) return { level: 1, label: "Weak", color: "#ef4444" };
        if (pwd.length < 10 || !/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd))
            return { level: 2, label: "Fair", color: "#f97316" };
        return { level: 3, label: "Strong", color: "#22c55e" };
    };
    const strength = getPasswordStrength(newPassword);

    useEffect(() => {
        if (!token || !email) {
            setError("Invalid or missing reset link. Please request a new one.");
        }
    }, [token, email]);

    const handleReset = async (e) => {
        e.preventDefault();
        if (!newPassword || !confirmPassword) { setError("Please fill in all fields."); return; }
        if (newPassword.length < 6) { setError("Password must be at least 6 characters."); return; }
        if (newPassword !== confirmPassword) { setError("Passwords do not match."); return; }

        setError("");
        setLoading(true);

        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, token, newPassword })
            });
            const data = await res.json();

            if (res.ok) {
                setSuccess(true);
                setTimeout(() => navigate("/login"), 3000);
            } else {
                setError(data.error || "Reset failed. Please request a new link.");
            }
        } catch (err) {
            setError("Could not reach the server. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = {
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.08)",
        caretColor: "#e50914"
    };
    const inputFocus = (e) => { e.target.style.border = "1px solid rgba(229,9,20,0.6)"; e.target.style.background = "rgba(229,9,20,0.05)"; };
    const inputBlur = (e) => { e.target.style.border = "1px solid rgba(255,255,255,0.08)"; e.target.style.background = "rgba(255,255,255,0.05)"; };

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-black">

            {/* Animated Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0" style={{
                    backgroundImage: `url('https://assets.nflxext.com/ffe/siteui/vlv3/9d3533b2-0e2b-40b2-95e0-fa474fe5b820/a6d2f3d6-69d8-4f05-aa5c-59e51c72facf/US-en-20240311-popsignuptwoweeks-perspective_alpha_website_large.jpg')`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    filter: "brightness(0.22) saturate(1.3)",
                }} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(229,9,20,0.12) 0%, transparent 60%, rgba(0,0,0,0.9) 100%)" }} />
                <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.78) 100%)" }} />
                <div className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(229,9,20,0.07), transparent)", animation: "pulse 6s ease-in-out infinite" }} />
            </div>

            {/* Card */}
            <div className="relative z-10 w-full max-w-md mx-4" style={{ animation: "slideUp 0.6s ease-out" }}>

                {/* Logo */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-black tracking-wider" style={{ color: "#e50914", textShadow: "0 0 30px rgba(229,9,20,0.5)" }}>
                        🎬 CINEMAX
                    </h1>
                    <p className="text-gray-400 text-sm mt-1 tracking-widest uppercase">Set New Password</p>
                </div>

                <div className="rounded-2xl p-8 border border-gray-800" style={{
                    background: "rgba(10,10,10,0.88)",
                    backdropFilter: "blur(24px)",
                    boxShadow: "0 25px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(229,9,20,0.1), inset 0 1px 0 rgba(255,255,255,0.05)"
                }}>

                    {success ? (
                        /* Success State */
                        <div className="text-center py-4">
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-5"
                                style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)" }}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9" fill="none" viewBox="0 0 24 24" stroke="#22c55e" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Password Reset! 🎉</h3>
                            <p className="text-gray-400 text-sm mb-2 leading-relaxed">
                                Your password has been successfully updated. Redirecting to login...
                            </p>
                            <div className="flex justify-center gap-1 mt-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="w-2 h-2 rounded-full" style={{ background: "#e50914", animation: `bounce 0.8s ease-in-out ${i * 0.15}s infinite` }} />
                                ))}
                            </div>
                            <Link to="/login" className="inline-block mt-6 text-sm font-medium transition-colors" style={{ color: "#e50914" }}>
                                Go to Sign In →
                            </Link>
                        </div>
                    ) : (
                        <>
                            {/* Header */}
                            <div className="mb-7 text-center">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                                    style={{ background: "rgba(229,9,20,0.12)", border: "1px solid rgba(229,9,20,0.25)" }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="#e50914" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <h2 className="text-2xl font-bold text-white">Create New Password</h2>
                                <p className="text-gray-500 text-sm mt-2">
                                    Resetting password for{" "}
                                    <span className="text-gray-300 font-medium">{email || "your account"}</span>
                                </p>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="mb-5 p-3 rounded-lg text-sm flex items-start gap-2"
                                    style={{ background: "rgba(229,9,20,0.15)", border: "1px solid rgba(229,9,20,0.3)", color: "#ff6b6b" }}>
                                    <span className="mt-0.5">⚠️</span>
                                    <div>
                                        <p>{error}</p>
                                        {error.includes("Invalid or expired") && (
                                            <Link to="/forgot-password" className="underline mt-1 inline-block" style={{ color: "#ffa0a0" }}>
                                                Request new reset link →
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleReset} className="flex flex-col gap-4">

                                {/* New Password */}
                                <div>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors pointer-events-none">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                            </svg>
                                        </div>
                                        <input
                                            id="reset-new-password"
                                            type={showNew ? "text" : "password"}
                                            value={newPassword}
                                            onChange={e => setNewPassword(e.target.value)}
                                            placeholder="New Password"
                                            className="w-full pl-12 pr-12 py-3.5 rounded-xl text-white text-sm outline-none transition-all"
                                            style={inputStyle}
                                            onFocus={inputFocus}
                                            onBlur={inputBlur}
                                        />
                                        <button type="button" onClick={() => setShowNew(!showNew)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                                            {showNew
                                                ? <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                                : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                            }
                                        </button>
                                    </div>
                                    {/* Strength bar */}
                                    {newPassword && (
                                        <div className="mt-2 flex items-center gap-2">
                                            <div className="flex gap-1 flex-1">
                                                {[1, 2, 3].map(lvl => (
                                                    <div key={lvl} className="h-1 flex-1 rounded-full transition-all duration-300"
                                                        style={{ background: lvl <= strength.level ? strength.color : "rgba(255,255,255,0.1)" }} />
                                                ))}
                                            </div>
                                            <span className="text-xs font-medium" style={{ color: strength.color }}>{strength.label}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div className="relative group">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors pointer-events-none">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                        </svg>
                                    </div>
                                    <input
                                        id="reset-confirm-password"
                                        type={showConfirm ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={e => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm New Password"
                                        className="w-full pl-12 pr-12 py-3.5 rounded-xl text-white text-sm outline-none transition-all"
                                        style={{
                                            ...inputStyle,
                                            border: confirmPassword
                                                ? confirmPassword === newPassword
                                                    ? "1px solid rgba(34,197,94,0.5)"
                                                    : "1px solid rgba(229,9,20,0.5)"
                                                : inputStyle.border
                                        }}
                                        onFocus={inputFocus}
                                        onBlur={inputBlur}
                                    />
                                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                                        {showConfirm
                                            ? <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                            : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        }
                                    </button>
                                    {confirmPassword && (
                                        <span className="absolute right-12 top-1/2 -translate-y-1/2 text-sm">
                                            {confirmPassword === newPassword ? "✅" : "❌"}
                                        </span>
                                    )}
                                </div>

                                {/* Password hints */}
                                <div className="grid grid-cols-2 gap-2 text-xs" style={{ color: "#6b7280" }}>
                                    {[
                                        { rule: newPassword.length >= 6, label: "At least 6 chars" },
                                        { rule: /[A-Z]/.test(newPassword), label: "Uppercase letter" },
                                        { rule: /[0-9]/.test(newPassword), label: "Number included" },
                                        { rule: newPassword === confirmPassword && !!confirmPassword, label: "Passwords match" }
                                    ].map(({ rule, label }) => (
                                        <div key={label} className="flex items-center gap-1.5">
                                            <span style={{ color: rule ? "#22c55e" : "#4b5563" }}>{rule ? "✓" : "○"}</span>
                                            <span style={{ color: rule ? "#d1d5db" : "#6b7280" }}>{label}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Submit */}
                                <button
                                    id="reset-submit"
                                    type="submit"
                                    disabled={loading || !token}
                                    className="w-full font-bold py-3.5 rounded-xl mt-2 text-white transition-all duration-300"
                                    style={{
                                        background: (loading || !token) ? "rgba(229,9,20,0.5)" : "linear-gradient(135deg, #e50914 0%, #b00710 100%)",
                                        boxShadow: (loading || !token) ? "none" : "0 8px 25px rgba(229,9,20,0.4)"
                                    }}
                                    onMouseEnter={e => !(loading || !token) && (e.currentTarget.style.boxShadow = "0 12px 35px rgba(229,9,20,0.6)")}
                                    onMouseLeave={e => !(loading || !token) && (e.currentTarget.style.boxShadow = "0 8px 25px rgba(229,9,20,0.4)")}
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Resetting...
                                        </span>
                                    ) : "🔐 Reset Password"}
                                </button>
                            </form>

                            {/* Back to login */}
                            <p className="text-center text-gray-500 text-sm mt-6">
                                <Link to="/forgot-password" className="transition-colors hover:text-gray-300">← Request new link</Link>
                                {" · "}
                                <Link to="/login" className="font-semibold transition-colors" style={{ color: "#e50914" }}
                                    onMouseEnter={e => e.target.style.color = "#ff4d4d"}
                                    onMouseLeave={e => e.target.style.color = "#e50914"}>
                                    Sign In
                                </Link>
                            </p>
                        </>
                    )}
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
                @keyframes bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-6px); }
                }
                input::placeholder { color: rgba(156,163,175,0.55); }
            `}</style>
        </div>
    );
};

export default ResetPassword;
