import { useContext, useMemo, useRef } from 'react';
import { PerformanceContext } from '../context/PerformanceContext';
import PerformanceChart from '../components/Chart';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

function StudentDashboard() {
  const { students, getInsights } = useContext(PerformanceContext);
  const navigate = useNavigate();

  // Get logged-in user from localStorage
  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem('user'));
  } catch (e) {}

  // If not logged in as a student, show error
  if (!currentUser || currentUser.role !== 'student' || !currentUser.username) {
    return (
      <div style={{ padding: '20px' }}>
        <div className="card" style={{ maxWidth: '780px', margin: '0 auto', textAlign: 'center' }}>
          <h2>Access Denied</h2>
          <p>Please log in as a student to view your progress.</p>
          <button onClick={() => navigate('/')} className="primary">Go to Login</button>
        </div>
      </div>
    );
  }

  // Find all entries for the logged-in student by matching username in name field
  const matchedEntries = useMemo(() => {
    const usernameKey = currentUser.username.toLowerCase();
    return students.filter(s => s.name && s.name.toLowerCase() === usernameKey);
  }, [students, currentUser]);

  // Build chart data: one point per semester
  const chartData = useMemo(() => {
    if (!matchedEntries || matchedEntries.length === 0) return [];
    const grouped = {};
    matchedEntries.forEach(entry => {
      const sem = entry.semester || 'Unknown';
      grouped[sem] = {
        semester: sem,
        math: entry.scores?.math ?? 0,
        science: entry.scores?.science ?? 0,
        computer: entry.scores?.computer ?? 0,
        electronics: entry.scores?.electronics ?? 0
      };
    });
    const arr = Object.values(grouped).sort((a, b) => (a.semester > b.semester ? 1 : -1));
    return arr;
  }, [matchedEntries]);

  const { getFeedbackForStudent } = useContext(PerformanceContext);
  const feedback = matchedEntries.length ? getFeedbackForStudent(currentUser.username) : null;
  const student = matchedEntries.length ? matchedEntries[0] : null;
  const reportRef = useRef(null);

  const downloadReportPdf = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      const filename = `${currentUser.username || 'report'}-report.pdf`;
      pdf.save(filename);
    } catch (err) {
      console.error('Failed to generate PDF', err);
      alert('Could not generate PDF. Try again.');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <div className="card" style={{ maxWidth: '780px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>Student Dashboard</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => navigate('/')} className="ghost">← Login</button>
            <button onClick={() => { try { localStorage.removeItem('user'); } catch(e){}; navigate('/'); }} className="ghost">Logout</button>
          </div>
        </div>

        <div ref={reportRef} style={{ marginTop: '18px' }}>
          <h3>Your Progress Insights:</h3>
          {student && <p style={{ fontSize: '18px', fontWeight: '700', color: 'var(--accent)' }}>Student: {student.name}</p>}
          {feedback ? (
            <div>
              <p style={{ margin: 0 }}>Overall Average: <strong>{feedback.overallAvg}</strong></p>
              <p style={{ marginTop: 6 }}>{feedback.overall}</p>
              <div style={{ marginTop: 8 }}>
                <h4 style={{ marginBottom: 6 }}>Subject-wise Recommendations</h4>
                <ul style={{ marginTop: 0 }}>
                  {feedback.averages && Object.keys(feedback.averages).map(sub => (
                    <li key={sub} style={{ marginBottom: 6 }}>
                      <strong style={{ textTransform: 'capitalize' }}>{sub}</strong>: Average <strong>{feedback.averages[sub]}</strong> — {feedback.advice[sub]}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p>No performance data yet. Ask your teacher to add it!</p>
          )}
        </div>

        <div style={{ marginTop: '18px', display: 'grid', gridTemplateColumns: '1fr', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="primary" onClick={downloadReportPdf} style={{ width: '220px' }}>Download Report (PDF)</button>
          </div>
          
          <div>
            <h3>Semester Comparison</h3>
            {chartData.length > 0 ? (
              <div style={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <LineChart data={chartData}>
                    <XAxis dataKey="semester" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="math" stroke="#8884d8" strokeWidth={2} dot />
                    <Line type="monotone" dataKey="science" stroke="#82ca9d" strokeWidth={2} dot />
                    <Line type="monotone" dataKey="computer" stroke="#ff7300" strokeWidth={2} dot />
                    <Line type="monotone" dataKey="electronics" stroke="#ffbb28" strokeWidth={2} dot />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p>No semester comparison data available yet.</p>
            )}
          </div>

          <div>
            <h3>All Your Marks</h3>
            {matchedEntries.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Semester</th>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Math</th>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Science</th>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Computer</th>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Electronics</th>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matchedEntries.map((entry) => (
                      <tr key={entry.id} style={{ borderTop: '1px solid #eee' }}>
                        <td style={{ padding: '8px' }}>{entry.semester || '—'}</td>
                        <td style={{ padding: '8px' }}>{entry.scores?.math ?? '—'}</td>
                        <td style={{ padding: '8px' }}>{entry.scores?.science ?? '—'}</td>
                        <td style={{ padding: '8px' }}>{entry.scores?.computer ?? '—'}</td>
                        <td style={{ padding: '8px' }}>{entry.scores?.electronics ?? '—'}</td>
                        <td style={{ padding: '8px' }}>{entry.notes || ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No marks recorded yet. Ask your teacher to add entries.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;