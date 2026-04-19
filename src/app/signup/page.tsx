"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-hot-toast";

// ── Validation helpers ──────────────────────────────────────────────────────
const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

function validateEmail(email: string): string {
  if (!email) return "Email is required.";
  if (!EMAIL_REGEX.test(email)) return "Please enter a valid email address.";
  return "";
}

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score, label: "Weak",      color: "#ef4444" };
  if (score === 2) return { score, label: "Fair",      color: "#f97316" };
  if (score === 3) return { score, label: "Good",      color: "#eab308" };
  if (score === 4) return { score, label: "Strong",    color: "#22c55e" };
  return              { score, label: "Very Strong", color: "#10b981" };
}

function validatePassword(password: string): string {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number.";
  if (!/[^A-Za-z0-9]/.test(password)) return "Password must contain at least one special character.";
  return "";
}
// ───────────────────────────────────────────────────────────────────────────

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [fieldErrors, setFieldErrors] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState({ name: false, email: false, password: false, confirmPassword: false });

  const passwordStrength = getPasswordStrength(formData.password);

  const validateField = (name: string, value: string) => {
    switch (name) {
      case "name":            return value.trim().length < 2 ? "Full name must be at least 2 characters." : "";
      case "email":           return validateEmail(value);
      case "password":        return validatePassword(value);
      case "confirmPassword": return value !== formData.password ? "Passwords do not match." : "";
      default:                return "";
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name as keyof typeof touched]) {
      setFieldErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
       // Re-validate confirm if password changes
      if (name === "password" && touched.confirmPassword) {
        setFieldErrors(prev => ({
          ...prev,
          confirmPassword: formData.confirmPassword !== value ? "Passwords do not match." : "",
        }));
      }
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    setFieldErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched and run full validation
    const allTouched = { name: true, email: true, password: true, confirmPassword: true };
    setTouched(allTouched);
    const errors = {
      name:            validateField("name",            formData.name),
      email:           validateField("email",           formData.email),
      password:        validateField("password",        formData.password),
      confirmPassword: validateField("confirmPassword", formData.confirmPassword),
    };
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: formData.name, email: formData.email, password: formData.password }),
      });

      if (res.ok) {
        toast.success("Account created successfully!");
        router.push("/login?registered=true");
      } else {
        const data = await res.json();
        setError(data.message || "Something went wrong.");
        toast.error(data.message || "Something went wrong.");
      }
    } catch (err) {
      setError("Failed to register. Please try again.");
      toast.error("Failed to register. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-panel animate-fade-in" style={{ maxWidth: '450px', width: '100%' }}>
        <h1 className="title" style={{ fontSize: '2rem' }}>Create Account</h1>
        <p className="subtitle" style={{ marginBottom: '1.5rem' }}>
          Join DekNek to manage your tasks effectively.
        </p>

        {error && <div style={{ color: 'var(--error)', marginBottom: '1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          {/* Full Name */}
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              className="input-field"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              style={fieldErrors.name && touched.name ? { borderColor: 'var(--error)' } : {}}
            />
            {fieldErrors.name && touched.name && (
              <p style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '0.25rem' }}>{fieldErrors.name}</p>
            )}
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className="input-field"
              placeholder="john@example.com"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              style={fieldErrors.email && touched.email ? { borderColor: 'var(--error)' } : {}}
            />
            {fieldErrors.email && touched.email && (
              <p style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '0.25rem' }}>{fieldErrors.email}</p>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                className="input-field"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                style={{ paddingRight: '2.5rem', ...(fieldErrors.password && touched.password ? { borderColor: 'var(--error)' } : {}) }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute', right: '0.75rem', top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                }}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>

            {/* Password strength meter */}
            {formData.password && (
              <div style={{ marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} style={{
                      flex: 1, height: '4px', borderRadius: '2px',
                      background: i <= passwordStrength.score ? passwordStrength.color : 'rgba(255,255,255,0.1)',
                      transition: 'background 0.3s',
                    }} />
                  ))}
                </div>
                <p style={{ fontSize: '0.78rem', color: passwordStrength.color, margin: 0 }}>
                  Strength: <strong>{passwordStrength.label}</strong>
                </p>
              </div>
            )}

            {fieldErrors.password && touched.password && (
              <p style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '0.25rem' }}>{fieldErrors.password}</p>
            )}

            {/* Password rules checklist */}
            {(touched.password || formData.password) && (
              <ul style={{ listStyle: 'none', padding: '0.5rem 0 0', margin: 0, fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {[
                  { label: 'At least 8 characters',         ok: formData.password.length >= 8 },
                  { label: 'One uppercase letter (A-Z)',     ok: /[A-Z]/.test(formData.password) },
                  { label: 'One lowercase letter (a-z)',     ok: /[a-z]/.test(formData.password) },
                  { label: 'One number (0-9)',               ok: /[0-9]/.test(formData.password) },
                  { label: 'One special character (!@#…)',   ok: /[^A-Za-z0-9]/.test(formData.password) },
                ].map(rule => (
                  <li key={rule.label} style={{ color: rule.ok ? '#22c55e' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>{rule.ok ? '✓' : '○'}</span> {rule.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showConfirm ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                className="input-field"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                style={{ paddingRight: '2.5rem', ...(fieldErrors.confirmPassword && touched.confirmPassword ? { borderColor: 'var(--error)' } : {}) }}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                style={{
                  position: 'absolute', right: '0.75rem', top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                }}
              >
                {showConfirm ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>
            {fieldErrors.confirmPassword && touched.confirmPassword && (
              <p style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '0.25rem' }}>{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Already have an account? <Link href="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '500' }}>Log In</Link>
        </div>
      </div>
    </main>
  );
}
