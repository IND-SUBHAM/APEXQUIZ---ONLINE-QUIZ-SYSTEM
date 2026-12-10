import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, Calendar, Trophy, Target, BookOpen, Edit3, Copy, Check, Award } from "lucide-react";
import { getUser, request, updateUserSession } from "../api";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getUser());
  const [attempts, setAttempts] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editInstitutionType, setEditInstitutionType] = useState("");
  const [editInstitutionName, setEditInstitutionName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    Promise.all([
      request("/auth/me").catch(() => null),
      request("/attempts/mine").catch(() => [])
    ]).then(([userData, attemptsData]) => {
      if (userData?.user) {
        setUser(userData.user);
        updateUserSession(userData.user);
      }
      if (Array.isArray(attemptsData)) setAttempts(attemptsData);
    });
  }, []);

  const displayName = user?.name || "Student";
  const email = user?.email || "—";
  const studentId = user?.id || user?._id ? `STU-${String(user.id || user._id).slice(-6).toUpperCase()}` : "STUDENT";
  const memberSince = user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—";
  const totalAttempts = attempts.length;
  const bestScore = useMemo(() => totalAttempts ? Math.max(...attempts.map(a => a.totalMarks ? Math.round(a.marks / a.totalMarks * 100) : Math.round(a.score / (a.totalQuestions || 1) * 100))) : 0, [attempts]);
  const averageScore = totalAttempts ? Math.round(attempts.reduce((sum, a) => sum + (a.totalMarks ? a.marks / a.totalMarks : a.score / (a.totalQuestions || 1)) * 100, 0) / totalAttempts) : 0;
  const totalQuestions = attempts.reduce((sum, a) => sum + (a.totalQuestions || 0), 0);
  const totalCorrect = attempts.reduce((sum, a) => sum + (a.score || 0), 0);
  const passCount = attempts.filter(a => (a.score || 0) / (a.totalQuestions || 1) >= 0.7).length;

  const openEdit = () => {
    setEditName(displayName);
    setEditInstitutionType(user?.institutionType || "college");
    setEditInstitutionName(user?.institutionName || "");
    setError("");
    setIsEditing(true);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim()) { setError("Name cannot be empty."); return; }
    if (user?.role !== "admin" && editInstitutionType && !editInstitutionName.trim()) {
      setError(`Please enter your ${editInstitutionType} name.`);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await request("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: editName.trim(),
          ...(user?.role !== "admin" ? { institutionType: editInstitutionType, institutionName: editInstitutionName.trim() } : {})
        })
      });
      if (response.user) {
        setUser(response.user);
        updateUserSession(response.user);
        setSuccess("Profile updated successfully!");
        setIsEditing(false);
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(studentId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div><p className="eyebrow">ACCOUNT OVERVIEW</p><h1>My Profile</h1><p className="muted">Manage your student information and track your quiz progress.</p></div>
        <div className="heading-icon"><User size={23} /></div>
      </div>

      {success && <div className="success-box">{success}</div>}
      <div className="panel profile-card">
        <div className="profile-avatar">{displayName.charAt(0).toUpperCase()}</div>
        <div className="profile-main">
          <p className="eyebrow">{user?.role === "admin" ? "ADMINISTRATOR" : "STUDENT ACCOUNT"}</p>
          <h2>{displayName}</h2>
          <p className="muted"><Mail size={14} /> {email}</p>
          <div className="profile-id"><span>{studentId}</span><button className="action-btn" onClick={copyId}>{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy ID"}</button></div>
        </div>
        <button className="btn secondary" onClick={openEdit}><Edit3 size={16} /> Edit Profile</button>
      </div>

      <div className="history-summary profile-stats">
        <div className="panel summary-tile"><BookOpen /><span>Total attempts</span><strong>{totalAttempts}</strong></div>
        <div className="panel summary-tile"><Trophy /><span>Best score</span><strong>{bestScore}%</strong></div>
        <div className="panel summary-tile"><Target /><span>Average score</span><strong>{averageScore}%</strong></div>
        <div className="panel summary-tile"><Award /><span>Pass rate</span><strong>{totalAttempts ? Math.round(passCount / totalAttempts * 100) : 0}%</strong></div>
      </div>

      <div className="section-heading"><div><p className="eyebrow">PERSONAL INFORMATION</p><h2>Account details</h2></div></div>
      <div className="panel profile-details">
        <div><User /><span>Full name</span><strong>{displayName}</strong></div>
        <div><Mail /><span>Email address</span><strong>{email}</strong></div>
        <div><Calendar /><span>Member since</span><strong>{memberSince}</strong></div>
        <div><BookOpen /><span>Institution</span><strong>{user?.institutionName || "Not provided"}</strong></div>
        <div><Award /><span>Account role</span><strong>{user?.role || "student"}</strong></div>
      </div>

      <div className="section-heading"><div><p className="eyebrow">LEARNING ACTIVITY</p><h2>Quiz performance</h2></div><button className="btn secondary" onClick={() => navigate("/history")}>View all attempts</button></div>
      <div className="panel profile-performance">
        <div><strong>{totalQuestions}</strong><span>Questions attempted</span></div>
        <div><strong>{totalCorrect}</strong><span>Correct answers</span></div>
        <div><strong>{totalQuestions ? Math.round(totalCorrect / totalQuestions * 100) : 0}%</strong><span>Overall accuracy</span></div>
      </div>

      {isEditing && <div className="modal-backdrop" onClick={() => setIsEditing(false)}>
        <div className="modal-box panel" onClick={e => e.stopPropagation()}>
          <div className="modal-header"><div><p className="eyebrow">UPDATE PROFILE</p><h2>Edit Student Information</h2></div></div>
          <form onSubmit={saveProfile} className="edit-form">
            {error && <div className="error-box">{error}</div>}
            <div className="form-group"><label htmlFor="profile-name">Full name</label><input id="profile-name" className="input-field" value={editName} onChange={e => setEditName(e.target.value)} required /></div>
            <div className="form-group"><label>Email address</label><input className="input-field disabled" type="email" value={email} disabled /><small className="muted">Contact an administrator to change your registered email.</small></div>
            {user?.role !== "admin" && <>
              <div className="form-group"><label>Institution type</label><select className="input-field" value={editInstitutionType} onChange={e => setEditInstitutionType(e.target.value)}><option value="school">School</option><option value="college">College</option></select></div>
              <div className="form-group"><label>Institution name</label><input className="input-field" value={editInstitutionName} onChange={e => setEditInstitutionName(e.target.value)} placeholder="Enter your school or college name" /></div>
            </>}
            <div className="modal-actions"><button type="button" className="btn outline" onClick={() => setIsEditing(false)} disabled={saving}>Cancel</button><button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button></div>
          </form>
        </div>
      </div>}
    </section>
  );
}
