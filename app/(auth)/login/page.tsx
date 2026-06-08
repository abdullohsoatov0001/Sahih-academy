"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

const DEMO_ACCOUNTS = [
  { role: "admin",   login: "admin",   password: "admin123",   label: "Administrator", color: "bg-blue-100 text-blue-700" },
  { role: "manager", login: "menejer", password: "manager123", label: "Menejer",       color: "bg-purple-100 text-purple-700" },
  { role: "teacher", login: "murod",   password: "teacher123", label: "O'qituvchi",    color: "bg-green-100 text-green-700" },
  { role: "parent",  login: "moxida123", password: "moxida123", label: "Ota-ona",       color: "bg-orange-100 text-orange-700" },
  { role: "student", login: "sherzod", password: "student123", label: "O'quvchi",      color: "bg-teal-100 text-teal-700" },
];

export default function LoginPage() {
  const router = useRouter();
  const [login, setLogin]       = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Login yoki parol noto'g'ri"); setLoading(false); return; }
      router.push(data.redirect);
    } catch {
      setError("Server bilan bog'lanishda xato");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/logo.svg" alt="SAHIH" className="w-16 h-16 mx-auto mb-4" />
          <h1 className="text-white text-2xl font-black">SAHIH <span className="text-gold">Academy</span></h1>
          <p className="text-white/50 text-sm mt-1">Boshqaruv tizimiga kirish</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-primary text-xl font-bold mb-1">Tizimga kirish</h2>
          <p className="text-slate-500 text-sm mb-6">Rolni tanlang yoki ma'lumotlar kiriting</p>

          <div className="grid grid-cols-2 gap-2 mb-6">
            {DEMO_ACCOUNTS.map((acc) => (
              <button key={acc.role} onClick={() => { setLogin(acc.login); setPassword(acc.password); }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border-2 transition-all ${login === acc.login ? "border-gold bg-gold-pale" : "border-slate-100 hover:border-slate-200"}`}>
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${acc.color}`}>{acc.label}</span>
              </button>
            ))}
          </div>

          {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-2.5 rounded-xl mb-4">{error}</div>}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary uppercase tracking-wide mb-1.5">Login</label>
              <input type="text" value={login} onChange={(e) => setLogin(e.target.value)} required
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white transition-colors"
                placeholder="login" />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary uppercase tracking-wide mb-1.5">Parol</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-gold bg-slate-50 focus:bg-white transition-colors pr-10"
                  placeholder="••••••••" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gold hover:bg-gold-light text-primary font-bold py-3.5 rounded-xl text-sm transition-all shadow-gold hover:-translate-y-0.5 disabled:opacity-60 disabled:translate-y-0">
              {loading ? "Kirish..." : "Kirish →"}
            </button>
          </form>

          <div className="mt-6 p-4 bg-gold-pale rounded-xl">
            <p className="text-xs font-semibold text-primary mb-2">Demo loginlar:</p>
            <div className="space-y-1">
              {DEMO_ACCOUNTS.map((a) => (
                <div key={a.role} className="flex justify-between text-xs text-slate-600">
                  <span className="font-medium">{a.label}:</span>
                  <span className="font-mono">{a.login} / {a.password}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center mt-4">
          <Link href="/" className="text-white/40 text-sm hover:text-gold transition-colors">← Asosiy sahifaga qaytish</Link>
        </div>
      </div>
    </div>
  );
}
