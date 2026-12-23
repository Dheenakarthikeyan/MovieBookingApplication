import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const getPasswordStrength = (pwd) => {
        if (!pwd) return { level: 0, label: "", color: "" };
        if (pwd.length < 6) return { level: 1, label: "Weak", color: "#ef4444" };
        if (pwd.length < 10 || !/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd))
            return { level: 2, label: "Fair", color: "#f97316" };
        return { level: 3, label: "Strong", color: "#22c55e" };
    };

    const strength = getPasswordStrength(formData.password);

    const handleRegister = async (e) => {
        e.preventDefault();
        const { name, email, password, confirmPassword } = formData;

        if (!name || !email || !password || !confirmPassword) {
            setError("All fields are required.");
            return;
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });
            const data = await response.json();

            if (response.ok) {
                setSuccess("Account created successfully! 🎉 Redirecting to login...");
                setFormData({ name: "", email: "", password: "", confirmPassword: "" });
                setTimeout(() => navigate("/login"), 1800);
            } else {
                setError(data.error || "Registration failed. Please try again.");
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
    const inputFocus = (e) => {
        e.target.style.border = "1px solid rgba(229,9,20,0.6)";
        e.target.style.background = "rgba(229,9,20,0.05)";
    };
    const inputBlur = (e) => {
        e.target.style.border = "1px solid rgba(255,255,255,0.08)";
        e.target.style.background = "rgba(255,255,255,0.05)";
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-black py-10">
            {/* Animated background */}
            <div className="absolute inset-0 z-0">
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `url('https://assets.nflxext.com/ffe/siteui/vlv3/9d3533b2-0e2b-40b2-95e0-fa474fe5b820/a6d2f3d6-69d8-4f05-aa5c-59e51c72facf/US-en-20240311-popsignuptwoweeks-perspective_alpha_website_large.jpg')`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        filter: "brightness(0.25) saturate(1.3)",
                    }}
                />
                <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(229,9,20,0.12) 0%, transparent 50%, rgba(0,0,0,0.85) 100%)" }} />
                <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.75) 100%)" }} />
                {/* Glowing orbs */}
                <div className="absolute top-1/3 right-1/4 w-72 h-72 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(229,9,20,0.08), transparent)", animation: "pulse 5s ease-in-out infinite" }} />
                <div className="absolute bottom-1/3 left-1/4 w-56 h-56 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(229,9,20,0.06), transparent)", animation: "pulse 7s ease-in-out infinite 1s" }} />
            </div>

            {/* Main card */}
            <div className="relative z-10 w-full max-w-md mx-4" style={{ animation: "slideUp 0.6s ease-out" }}>

                {/* Logo */}
                <div className="text-center mb-7">
                    <h1 className="text-4xl font-black tracking-wider" style={{ color: "#e50914", textShadow: "0 0 30px rgba(229,9,20,0.5)" }}>
                        🎬 CINEMAX
                    </h1>
                    <p className="text-gray-400 text-sm mt-1 tracking-widest uppercase">Join the Premium Experience</p>
                </div>

                {/* Card */}
                <div
                    className="rounded-2xl p-8 border border-gray-800"
                    style={{
                        background: "rgba(10, 10, 10, 0.88)",
                        backdropFilter: "blur(24px)",
                        boxShadow: "0 25px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(229,9,20,0.1), inset 0 1px 0 rgba(255,255,255,0.05)"
                    }}
                >
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-white">Create Account</h2>
                        <p className="text-gray-500 text-sm mt-1">Start booking your favourite movies today</p>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-4 p-3 rounded-lg text-sm flex items-center gap-2"
                            style={{ background: "rgba(229,9,20,0.15)", border: "1px solid rgba(229,9,20,0.3)", color: "#ff6b6b" }}>
                            <span>⚠️</span> {error}
                        </div>
                    )}

                    {/* Success */}
                    {success && (
                        <div className="mb-4 p-3 rounded-lg text-sm flex items-center gap-2"
                            style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)", color: "#4ade80" }}>
                            <span>✅</span> {success}
                        </div>
                    )}

                    <form onSubmit={handleRegister} className="flex flex-col gap-4">

                        {/* Full Name */}
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors pointer-events-none">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <input
                                id="register-name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Full Name"
                                className="w-full pl-12 pr-4 py-3.5 rounded-xl text-white text-sm outline-none transition-all"
                                style={inputStyle}
                                onFocus={inputFocus}
                                onBlur={inputBlur}
                            />
                        </div>

                        {/* Email */}
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors pointer-events-none">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <input
                                id="register-email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Email address"
                                className="w-full pl-12 pr-4 py-3.5 rounded-xl text-white text-sm outline-none transition-all"
                                style={inputStyle}
                                onFocus={inputFocus}
                                onBlur={inputBlur}
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <div className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors pointer-events-none">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <input
                                    id="register-password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Password"
                                    className="w-full pl-12 pr-12 py-3.5 rounded-xl text-white text-sm outline-none transition-all"
                                    style={inputStyle}
                                    onFocus={inputFocus}
                                    onBlur={inputBlur}
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                                    {showPassword
                                        ? <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                        : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    }
                                </button>
                            </div>

                            {/* Password strength bar */}
                            {formData.password && (
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="flex gap-1 flex-1">
                                        {[1, 2, 3].map((lvl) => (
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
                                id="register-confirm-password"
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm Password"
                                className="w-full pl-12 pr-12 py-3.5 rounded-xl text-white text-sm outline-none transition-all"
                                style={{
                                    ...inputStyle,
                                    border: formData.confirmPassword
                                        ? formData.confirmPassword === formData.password
                                            ? "1px solid rgba(34,197,94,0.5)"
                                            : "1px solid rgba(229,9,20,0.5)"
                                        : inputStyle.border
                                }}
                                onFocus={inputFocus}
                                onBlur={inputBlur}
                            />
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                                {showConfirmPassword
                                    ? <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                    : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                }
                            </button>
                            {/* Match indicator */}
                            {formData.confirmPassword && (
                                <span className="absolute right-12 top-1/2 -translate-y-1/2 text-sm">
                                    {formData.confirmPassword === formData.password ? "✅" : "❌"}
                                </span>
                            )}
                        </div>

                        {/* Submit */}
                        <button
                            id="register-submit"
                            type="submit"
                            disabled={loading}
                            className="w-full font-bold py-3.5 rounded-xl mt-2 text-white transition-all duration-300"
                            style={{
                                background: loading ? "rgba(229,9,20,0.5)" : "linear-gradient(135deg, #e50914 0%, #b00710 100%)",
                                boxShadow: loading ? "none" : "0 8px 25px rgba(229,9,20,0.4)",
                                transform: loading ? "scale(0.98)" : "scale(1)"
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
                                    Creating Account...
                                </span>
                            ) : "🎬 Create Account"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-5">
                        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
                        <span className="text-xs text-gray-600">OR</span>
                        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
                    </div>

                    {/* Login link */}
                    <p className="text-center text-gray-500 text-sm">
                        Already have an account?{" "}
                        <Link to="/login" className="font-semibold transition-colors" style={{ color: "#e50914" }}
                            onMouseEnter={e => e.target.style.color = "#ff4d4d"}
                            onMouseLeave={e => e.target.style.color = "#e50914"}>
                            Sign In
                        </Link>
                    </p>
                </div>

                <p className="text-center text-xs text-gray-600 mt-5">
                    🔒 Your data is safe and encrypted
                </p>
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 0.06; }
                    50% { transform: scale(1.12); opacity: 0.12; }
                }
                input::placeholder { color: rgba(156,163,175,0.55); }
            `}</style>
        </div>
    );
};

export default Register;
