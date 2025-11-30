import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function generateCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function Login() {
  const [role, setRole] = useState('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const navigate = useNavigate();

  // users are stored in localStorage under 'users'
  const getUsers = () => {
    try { return JSON.parse(localStorage.getItem('users')) || {}; } catch (e) { return {}; }
  };

  const ensureDefaultUsers = () => {
    const existing = getUsers();
    if (!existing.teacher || !existing.student) {
      const base = { ...existing };
      if (!base.teacher) base.teacher = { password: 'teach123', role: 'teacher' };
      if (!base.student) base.student = { password: 'stud123', role: 'student' };
      try { localStorage.setItem('users', JSON.stringify(base)); } catch (e) {}
    }
  };

  useEffect(() => {
    setCaptcha(generateCaptcha());
    setCaptchaInput('');
    setCaptchaError('');
    setAuthError('');
    ensureDefaultUsers();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate credentials first against stored users
    const users = getUsers();
    const user = users[username.trim()];
    if (!user || user.password !== password || user.role !== role) {
      setAuthError('Invalid username or password for selected role.');
      setCaptcha(generateCaptcha());
      setCaptchaInput('');
      return;
    }

    // Then validate captcha
    if (captchaInput.trim().toUpperCase() !== captcha) {
      setCaptchaError('Captcha does not match. Please try again.');
      setCaptcha(generateCaptcha());
      setCaptchaInput('');
      return;
    }

    setCaptchaError('');
    setAuthError('');
    setCaptcha(generateCaptcha()); // Regenerate for next login
    setCaptchaInput('');

    // Persist user to localStorage
    try {
      localStorage.setItem('user', JSON.stringify({ role, username }));
    } catch (e) {}

    // Navigate to role page
    if (role === 'teacher') {
      navigate('/teacher');
    } else {
      navigate('/student');
    }
  };

  const handleRoleChange = (e) => {
    setRole(e.target.value);
    setCaptcha(generateCaptcha());
    setCaptchaInput('');
    setCaptchaError('');
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ marginBottom: '30px', color: '#1a1a1a' }}>
        Student Performance Analytics
      </h1>
      <div className="auth-card">
        <form onSubmit={handleSubmit} className="auth-form" style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
          <select
            value={role}
            onChange={handleRoleChange}
            style={{
              padding: '10px 12px',
              fontSize: '16px',
              borderRadius: '6px',
              border: '1px solid #ccc',
              backgroundColor: 'white',
              width: '100%'
            }}
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>

          {/* Username / Password */}
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Username"
            style={{ padding: '10px', width: '100%', borderRadius: '6px', border: '1px solid #ccc' }}
            required
          />
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
            style={{ padding: '10px', width: '100%', borderRadius: '6px', border: '1px solid #ccc' }}
            required
          />
          {authError && <div style={{ color: 'red', fontSize: '13px' }}>{authError}</div>}

          {/* Captcha Section */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            <div style={{
              background: '#e0e0e0',
              padding: '6px 18px',
              fontSize: '20px',
              letterSpacing: '6px',
              fontWeight: 'bold',
              borderRadius: '6px',
              marginBottom: '6px',
              userSelect: 'none',
              fontFamily: 'monospace',
              width: '100%',
              textAlign: 'center'
            }}>{captcha}</div>
            <input
              type="text"
              value={captchaInput}
              onChange={e => setCaptchaInput(e.target.value)}
              placeholder="Enter captcha"
              style={{
                padding: '6px 10px',
                fontSize: '16px',
                borderRadius: '6px',
                border: '1px solid #ccc',
                marginBottom: '4px',
                width: '100%',
                textAlign: 'center'
              }}
              required
            />
            {captchaError && <span style={{ color: 'red', fontSize: '13px' }}>{captchaError}</span>}
          </div>

          <button type="submit" className="primary" style={{ width: '100%' }}>Login</button>
        </form>
        <div style={{ marginTop: 8, textAlign: 'center' }}>
          <Link to="/register" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Create an account</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;