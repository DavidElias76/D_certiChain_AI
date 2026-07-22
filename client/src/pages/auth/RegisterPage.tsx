import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { 
  // ShieldCheck, 
  Loader2, 
  User, 
  Mail, 
  Lock, 
  Building2, 
  GraduationCap, 
  Briefcase,
  ArrowLeft,
  CheckCircle2,
  EyeOff,
  Eye
} from "lucide-react";
import toast from "react-hot-toast";
import type { RegisterData } from "../../context/AuthContext";
import ThemeToggle from "../../components/common/ThemeToggle";

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterData>({
    username: "",
    email: "",
    password: "",
    role: "",
    institutionName: "",
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string>("");
  const [showPass, setShowPass] = useState<boolean>(false)
  // Local-only state — confirm password is never sent to the server
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [confirmError, setConfirmError] = useState<string>("");

  const { register } = useAuth();
  const navigate = useNavigate();

  const validateEmail = (email: string, role: string): string => {
    if (!email || !role) return "";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Please enter a valid email address";

    if (role === "student") {
      if (!/^student\.\d+@students\.[\w.-]+\.ac\.ke$/.test(email)) {
        return "Student email must follow: student.number@students.yourinstitution.ac.ke";
      }
    }
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.role) {
      toast.error("Please select a role first");
      return;
    }

    const error = validateEmail(form.email, form.role);
    if (error) {
      setEmailError(error);
      return;
    }

    if (form.password !== confirmPassword) {
      setConfirmError("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      setConfirmError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    setEmailError("");
    setConfirmError("");

    try {
      // confirmPassword is intentionally NOT included — it is a local comparison only
      await register(form);
      toast.success("Account created successfully!");
      navigate(form.role === "admin" ? "/admin/dashboard" : "/dashboard");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col lg:flex-row font-sans transition-colors duration-300">
      <div className="hidden lg:flex lg:w-2/5 relative bg-slate-50 dark:bg-slate-900 items-center justify-center p-12 overflow-hidden transition-colors">
        <div className="absolute top-0 left-0 p-12 flex items-center justify-between w-full">
          <Link to="/" className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
            <ArrowLeft size={20} /> Back
          </Link>
        </div>
        
        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-8">Join the Future of Academic Integrity</h2>
          <div className="space-y-6">
            {[
              "Blockchain-backed certificate ownership",
              "Instant verification for employers",
              "AI-driven career path analysis",
              "Secure institutional digital issuance"
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                <div className="bg-indigo-500/10 dark:bg-indigo-500/20 p-1 rounded-full">
                  <CheckCircle2 size={20} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-indigo-600/5 dark:bg-indigo-600/10 rounded-full blur-3xl" />
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="absolute top-8 right-8">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Create Account</h1>
            <p className="text-slate-500 dark:text-slate-400">Select your role and fill in your details.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role picker — kept as 2-column grid because it's a choice, not a field */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'Student', label: 'Student', icon: GraduationCap },
                { id: 'Employer', label: 'Employer', icon: Briefcase },
                // { id: 'admin', label: 'Admin', icon: ShieldCheck } - i will add alumni at a later date - start by changing the model first and the controllers
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.id, institutionName: "" })}
                  className={`p-4 rounded-md border-2 transition-all flex flex-col items-center gap-2 ${
                    form.role === r.id 
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-white' 
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <r.icon size={24} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">{r.label}</span>
                </button>
              ))}
            </div>

            {/* Personal details — single column for cleaner scanning */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={20} />
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    placeholder="John Doe"
                    required
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={20} />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => { setForm({ ...form, email: e.target.value }); setEmailError(""); }}
                    placeholder="you@institution.ac.ke"
                    required
                    className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border ${emailError ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} rounded-md text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all`}
                  />
                </div>
                {emailError && <p className="text-red-500 text-xs mt-2 ml-1">{emailError}</p>}
              </div>

              {form.role === "student" && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Institution Name</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={20} />
                    <input
                      type="text"
                      value={form.institutionName}
                      onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
                      placeholder="e.g. KCA University"
                      required
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={20} />
                  <input
                    type={showPass ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => { setForm({ ...form, password: e.target.value }); setConfirmError(""); }}
                    placeholder="Minimum 6 characters"
                    required
                    className="w-full pl-12 pr-12 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                    aria-label={showPass ? "Hide password" : "Show password"}
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={20} />
                  <input
                    type={showPass ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setConfirmError(""); }}
                    placeholder="Re-enter your password"
                    required
                    className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border ${confirmError ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} rounded-md text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all`}
                  />
                </div>
                {confirmError && <p className="text-red-500 text-xs mt-2 ml-1">{confirmError}</p>}
                {!confirmError && confirmPassword && form.password === confirmPassword && (
                  <p className="text-emerald-500 text-xs mt-2 ml-1">Passwords match</p>
                )}
                <p className="text-slate-400 dark:text-slate-500 text-[11px] mt-1 ml-1">
                  Used for confirmation only — not sent to the server.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold rounded-md shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-slate-600 dark:text-slate-400">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-500 dark:hover:text-indigo-300 underline underline-offset-4 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
