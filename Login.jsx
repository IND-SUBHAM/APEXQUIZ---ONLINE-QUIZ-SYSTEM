import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, LockKeyhole, UserRound, ArrowRight, Eye, EyeOff, GraduationCap, School, Building2 } from "lucide-react";
import { request, saveSession } from "../api";
import CosmicBackground from "../components/CosmicBackground";
import brandIcon from "../assets/brand_icon.png";
import brainOrb from "../assets/brain_orb.png";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [institutionType, setInstitutionType] = useState("");
  const [selectedInstitution, setSelectedInstitution] = useState("");
  const [customInstitution, setCustomInstitution] = useState("");
  const [institutions, setInstitutions] = useState({ school: [], college: [] });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    request("/auth/institutions")
      .then((data) => {
        if (data && (Array.isArray(data.school) || Array.isArray(data.college))) {
          setInstitutions({
            school: data.school || [],
            college: data.college || []
          });
        }
      })
      .catch(() => {});
  }, []);

  const isAdminEmail = email.trim().toLowerCase() === "admin@apexquiz.com";

  const handleInstitutionTypeChange = (type) => {
    setInstitutionType(type);
    setSelectedInstitution("");
    setCustomInstitution("");
    setError("");
  };

  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (mode === "reset") {
      setBusy(true);
      try {
        const res = await request("/auth/reset-password", {
          method: "POST",
          body: JSON.stringify({ name, email, newPassword: password })
        });
        setMode("login");
        setPassword("");
        setNotice(res.message || "Password reset successful. Please sign in.");
      } catch (err) {
        setError(err.message);
      } finally {
        setBusy(false);
      }
      return;
    }

    const finalInstitutionName =
      institutionType === "both"
        ? ""
        : selectedInstitution === "__other__"
          ? customInstitution.trim()
          : selectedInstitution.trim();

    if (isAdminEmail) {
      if (!institutionType) {
        setError("Please select Target Institution Level (Both, School, or College).");
        return;
      }
      if (institutionType !== "both" && selectedInstitution === "__other__" && !finalInstitutionName) {
        setError(`Please enter the ${institutionType} name or choose "All ${institutionType === "school" ? "Schools" : "Colleges"}".`);
        return;
      }
    } else {
      if (!institutionType) {
        setError("Please choose whether you are from a School or College.");
        return;
      }
      if (!finalInstitutionName) {
        setError(`Please select or enter your ${institutionType} name.`);
        return;
      }
    }

    setBusy(true);
    try {
      const payload = {
        email,
        password,
        ...(mode === "register" ? { name } : {}),
        institutionType,
        institutionName: finalInstitutionName
      };
      const data = await request(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      saveSession(data);
      navigate(data.user?.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <CosmicBackground />

      {/* Main Content Area */}
      <div className="auth-container">
        {/* Left Side: Hero Art & Copy */}
        <section className="auth-art">
          <div className="art-content">
            <div className="art-logo-wrapper">
              <img src={brandIcon} alt="ApexQuiz Logo" className="art-logo-img" />
            </div>

            <div className="art-brand-title">
              Apex<span className="brand-orange">Quiz</span>
            </div>

            <p className="eyebrow">LEARN · PRACTICE · IMPROVE</p>

            <h1>
              Your next big<br />
              <span className="art-gradient-text">achievement</span><br />
              starts here.
            </h1>

            <p className="art-copy">
              Challenge yourself, track your progress, and turn every quiz into an
              opportunity to grow.
            </p>

            <div className="art-stats">
              <div className="art-stat-item">
                <strong>Learn</strong>
                <small>Something now</small>
              </div>
              <div className="art-stat-item">
                <strong>Practice</strong>
                <small>Build confidence</small>
              </div>
              <div className="art-stat-item">
                <strong>Improve</strong>
                <small>Track progress</small>
              </div>
            </div>
          </div>

          <div className="art-footer">
            <span className="art-footer-plus">+</span> Small steps. Big results.
          </div>
        </section>

        {/* Right Side: Frosted Glass Card */}
        <section className="auth-form-wrap">
          <div className="auth-glass-card">
            <div className="card-glare" />

            <form className="auth-form" onSubmit={submit} autoComplete="off">
              <div className="form-header">
                <span className="form-pill">
                  {mode === "login"
                    ? "WELCOME BACK"
                    : mode === "register"
                      ? "GET STARTED"
                      : "ACCOUNT RECOVERY"}
                </span>
                <h2>
                  {mode === "login"
                    ? "Sign in to your account"
                    : mode === "register"
                      ? "Create your account"
                      : "Reset your password"}
                </h2>
                <p className="muted">
                  {mode === "login"
                    ? "Pick up where your learning journey left off."
                    : mode === "register"
                      ? "Join ApexQuiz and start testing your knowledge."
                      : "Verify your registered full name and email to set a new password."}
                </p>
              </div>

              {(mode === "register" || mode === "reset") && (
                <label className="field">
                  <span>Full name</span>
                  <div className="input-wrap">
                    <UserRound size={18} />
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      autoComplete="off"
                    />
                  </div>
                </label>
              )}

              <label className="field">
                <span>Email address</span>
                <div className="input-wrap">
                  <Mail size={18} />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="off"
                  />
                </div>
              </label>

              <label className="field">
                <span>{mode === "reset" ? "New password" : "Password"}</span>
                <div className="input-wrap">
                  <LockKeyhole size={18} />
                  <input
                    required
                    minLength={6}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "reset" ? "Enter new password (min 6 chars)" : "Enter your password"}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>

              {mode !== "reset" && (
                <>
                  <div className="field">
                    <span>{isAdminEmail ? "Target Institution Level *" : "Institution Type *"}</span>
                    <div className={`institution-toggle-group ${isAdminEmail ? "admin-inst-toggle" : ""}`}>
                      {isAdminEmail && (
                        <button
                          type="button"
                          className={`inst-type-btn ${institutionType === "both" ? "active" : ""}`}
                          onClick={() => handleInstitutionTypeChange("both")}
                        >
                          <Building2 size={16} />
                          <span>Both</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className={`inst-type-btn ${institutionType === "school" ? "active" : ""}`}
                        onClick={() => handleInstitutionTypeChange("school")}
                      >
                        <School size={16} />
                        <span>School</span>
                      </button>
                      <button
                        type="button"
                        className={`inst-type-btn ${institutionType === "college" ? "active" : ""}`}
                        onClick={() => handleInstitutionTypeChange("college")}
                      >
                        <GraduationCap size={16} />
                        <span>College</span>
                      </button>
                    </div>
                  </div>

                  {(institutionType === "school" || institutionType === "college") && (
                    <label className="field">
                      <span>
                        {isAdminEmail
                          ? institutionType === "school"
                            ? "Specific School (Optional)"
                            : "Specific College (Optional)"
                          : institutionType === "school"
                            ? "Select School *"
                            : "Select College *"}
                      </span>
                      <div className="input-wrap">
                        <Building2 size={18} />
                        <select
                          required={!isAdminEmail}
                          value={selectedInstitution}
                          onChange={(e) => setSelectedInstitution(e.target.value)}
                        >
                          <option value="">
                            {isAdminEmail
                              ? `All ${institutionType === "school" ? "Schools" : "Colleges"}`
                              : `Choose your ${institutionType}...`}
                          </option>
                          {(institutions[institutionType] || []).map((inst) => (
                            <option key={inst} value={inst}>
                              {inst}
                            </option>
                          ))}
                          <option value="__other__">Other (Enter custom name)</option>
                        </select>
                      </div>
                    </label>
                  )}

                  {(institutionType === "school" || institutionType === "college") && selectedInstitution === "__other__" && (
                    <label className="field">
                      <span>{institutionType === "school" ? "Enter School Name *" : "Enter College Name *"}</span>
                      <div className="input-wrap">
                        <Building2 size={18} />
                        <input
                          required
                          value={customInstitution}
                          onChange={(e) => setCustomInstitution(e.target.value)}
                          placeholder={
                            institutionType === "school"
                              ? "e.g. St. Mary's High School"
                              : "e.g. ABC Engineering College"
                          }
                          autoComplete="off"
                        />
                      </div>
                    </label>
                  )}
                </>
              )}

              {notice && <div className="success-box">{notice}</div>}
              {error && <div className="error-box">{error}</div>}

              {mode === "login" && !isAdminEmail && (
                <div className="forgot-row">
                  <button
                    type="button"
                    className="switch-btn"
                    onClick={() => {
                      setMode("reset");
                      setError("");
                      setNotice("");
                      setPassword("");
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button className="btn primary full auth-submit-btn" disabled={busy}>
                <span>
                  {busy
                    ? "Please wait..."
                    : mode === "login"
                      ? "Sign in"
                      : mode === "register"
                        ? "Create account"
                        : "Reset password"}
                </span>
                <ArrowRight size={17} />
              </button>

              <p className="switch-auth">
                {mode === "login"
                  ? "New to ApexQuiz?"
                  : mode === "register"
                    ? "Already have an account?"
                    : "Remembered your password?"}{" "}
                <button
                  type="button"
                  className="switch-btn"
                  onClick={() => {
                    setMode(mode === "login" ? "register" : "login");
                    setError("");
                    setNotice("");
                  }}
                >
                  {mode === "login" ? "Create account" : "Sign in"}
                </button>
              </p>

              <p className="secure-note">
                <LockKeyhole size={14} />
                <span>Your progress is saved securely to your account.</span>
              </p>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}