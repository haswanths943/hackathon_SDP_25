import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem('users')) || {};
  } catch (e) {
    return {};
  }
}

function saveUsers(users) {
  try { localStorage.setItem('users', JSON.stringify(users)); } catch (e) {}
}

function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = username.trim();
    if (!name || !password) {
      setError('Please provide username and password.');
      return;
    }
    const users = getUsers();
    if (users[name]) {
      setError('Username already exists. Choose another.');
      return;
    }
    users[name] = { password, role };
    saveUsers(users);
    alert('Account created. Please login.');
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="auth-card" style={{ maxWidth: 420 }}>
        <h2 style={{ marginTop: 0 }}>Create Account</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" required />
          <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Password" required />
          <select value={role} onChange={e => setRole(e.target.value)}>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
          {error && <div style={{ color: 'red' }}>{error}</div>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="primary">Create</button>
            <button type="button" className="ghost" onClick={() => navigate('/')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;
