import { useContext, useState, useRef } from 'react';
import { PerformanceContext } from '../context/PerformanceContext';
import { useNavigate } from 'react-router-dom';

function TeacherDashboard() {
  const { students, addStudentData, deleteStudentData } = useContext(PerformanceContext);
  const [formData, setFormData] = useState({ name: '', semester: '', math: '', science: '', computer: '', electronics: '' });
  const [selectedToDelete, setSelectedToDelete] = useState(null);
  const [recentlyDeleted, setRecentlyDeleted] = useState(null);
  const undoTimerRef = useRef(null);
  const navigate = useNavigate();

  const handleLogout = () => {
    try { localStorage.removeItem('user'); } catch (e) {}
    navigate('/');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.semester && formData.math && formData.science) {
      const data = {
        id: Date.now(),
        name: formData.name,
        semester: formData.semester,
        scores: { math: parseInt(formData.math), science: parseInt(formData.science), computer: parseInt(formData.computer || 0), electronics: parseInt(formData.electronics || 0) }
      };
      addStudentData(data);
      alert(`Added ${formData.name}'s data! Now check Student dashboard.`);
      setFormData({ name: '', semester: '', math: '', science: '', computer: '', electronics: '' });  // Reset form
    }
  };

  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '20px',
      boxSizing: 'border-box'
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '680px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ marginTop: 0 }}>Teacher Dashboard</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => navigate('/')} className="ghost">← Login</button>
            <button onClick={handleLogout} className="ghost">Logout</button>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <h3>Add Student Performance Data</h3>
          <div style={{ margin: '10px 0' }}>
            <label>Student Name: </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., John Doe"
              required
            />
          </div>
          <div style={{ margin: '10px 0' }}>
            <label>Semester: </label>
            <input
              type="text"
              name="semester"
              value={formData.semester}
              onChange={handleInputChange}
              placeholder="e.g., 1st, 2nd, 3rd..."
              required
            />
          </div>
          <div style={{ margin: '10px 0' }}>
            <label>Math Score (0-100): </label>
            <input
              type="number"
              name="math"
              value={formData.math}
              onChange={handleInputChange}
              min="0"
              max="100"
              required
            />
          </div>
          <div style={{ margin: '10px 0' }}>
            <label>Science Score (0-100): </label>
            <input
              type="number"
              name="science"
              value={formData.science}
              onChange={handleInputChange}
              min="0"
              max="100"
              required
            />
          </div>
          <div style={{ margin: '10px 0' }}>
            <label>Computer Score (0-100): </label>
            <input
              type="number"
              name="computer"
              value={formData.computer}
              onChange={handleInputChange}
              min="0"
              max="100"
            />
          </div>
          <div style={{ margin: '10px 0' }}>
            <label>Electronics Score (0-100): </label>
            <input
              type="number"
              name="electronics"
              value={formData.electronics}
              onChange={handleInputChange}
              min="0"
              max="100"
            />
          </div>
          <button type="submit" className="primary" style={{ width: '100%' }}>Add Data</button>
        </form>
        <p style={{ fontSize: '14px', color: '#666', marginTop: '20px' }}>After adding data, go back to Login and select Student to view insights/chart.</p>
      </div>
      {/* Student List Table */}
      {/* Student List Table */}
      <div className="card table-container" style={{ width: '100%', maxWidth: '680px' }}>
        <h3 style={{ marginTop: 0 }}>All Students</h3>
        {students.length === 0 ? (
          <p style={{ color: '#888' }}>No student data added yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
            <thead>
                <tr style={{ background: '#f5f5f5' }}>
                <th style={{ padding: '8px', border: '1px solid #eee' }}>Name</th>
                <th style={{ padding: '8px', border: '1px solid #eee' }}>Semester</th>
                <th style={{ padding: '8px', border: '1px solid #eee' }}>Math</th>
                <th style={{ padding: '8px', border: '1px solid #eee' }}>Science</th>
                <th style={{ padding: '8px', border: '1px solid #eee' }}>Computer</th>
                <th style={{ padding: '8px', border: '1px solid #eee' }}>Electronics</th>
                <th style={{ padding: '8px', border: '1px solid #eee' }}>Delete</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td style={{ padding: '8px', border: '1px solid #eee' }}>{s.name}</td>
                  <td style={{ padding: '8px', border: '1px solid #eee' }}>{s.semester || '-'}</td>
                  <td style={{ padding: '8px', border: '1px solid #eee' }}>{s.scores.math}</td>
                  <td style={{ padding: '8px', border: '1px solid #eee' }}>{s.scores.science}</td>
                  <td style={{ padding: '8px', border: '1px solid #eee' }}>{s.scores.computer ?? '-'}</td>
                  <td style={{ padding: '8px', border: '1px solid #eee' }}>{s.scores.electronics ?? '-'}</td>
                  <td style={{ padding: '8px', border: '1px solid #eee', textAlign: 'center' }}>
                    <button onClick={() => setSelectedToDelete(s)} aria-label={`Delete ${s.name}`} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                      <span style={{ display: 'inline-block', background: '#ffebe9', color: '#b42318', padding: '6px 10px', borderRadius: '6px', fontWeight: 600 }}>🗑️ Delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {/* Undo banner */}
      {recentlyDeleted && (
        <div style={{ position: 'fixed', right: '20px', bottom: '20px', background: '#333', color: '#fff', padding: '12px 16px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
          <div style={{ marginBottom: '6px' }}>Deleted <strong>{recentlyDeleted.name}</strong> (Semester: {recentlyDeleted.semester || '-'})</div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button onClick={() => {
              // undo
              addStudentData(recentlyDeleted);
              setRecentlyDeleted(null);
              if (undoTimerRef.current) { clearTimeout(undoTimerRef.current); undoTimerRef.current = null; }
            }} style={{ background: '#fff', color: '#333', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}>Undo</button>
            <button onClick={() => { setRecentlyDeleted(null); if (undoTimerRef.current) { clearTimeout(undoTimerRef.current); undoTimerRef.current = null; } }} style={{ background: '#666', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}>Dismiss</button>
          </div>
        </div>
      )}

      {/* Confirm delete modal */}
      {selectedToDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '20px 24px', borderRadius: '10px', width: '90%', maxWidth: '420px', textAlign: 'center' }}>
            <h3 style={{ marginTop: 0 }}>Confirm Delete</h3>
            <p>Are you sure you want to delete <strong>{selectedToDelete.name}</strong> (Semester: {selectedToDelete.semester || '-'})?</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '14px' }}>
              <button onClick={() => {
                const removed = deleteStudentData(selectedToDelete.id);
                setSelectedToDelete(null);
                if (removed) {
                  setRecentlyDeleted(removed);
                  // set timeout to clear undo after 6s
                  if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
                  undoTimerRef.current = setTimeout(() => {
                    setRecentlyDeleted(null);
                    undoTimerRef.current = null;
                  }, 6000);
                }
              }} style={{ background: '#d93636', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
              <button onClick={() => setSelectedToDelete(null)} style={{ background: '#eee', color: '#333', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeacherDashboard;