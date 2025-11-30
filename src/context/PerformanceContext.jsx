import { createContext, useState } from 'react';

export const PerformanceContext = createContext();

export function PerformanceProvider({ children }) {
  const [students, setStudents] = useState([]); // Example: [{ id: 1, name: 'John', scores: { math: 85, science: 90 } }]

  const addStudentData = (data) => {
    setStudents([...students, data]);
  };

  // Delete a student and return the removed student so callers can offer an undo
  const deleteStudentData = (id) => {
    const removed = students.find(s => s.id === id);
    setStudents(students.filter(s => s.id !== id));
    return removed;
  };

  const getInsights = (studentId) => {
    // Simple analysis example
    const student = students.find(s => s.id === studentId);
    if (student) {
      const avg = Object.values(student.scores).reduce((a, b) => a + b, 0) / Object.keys(student.scores).length;
      return `Average score: ${avg}. Areas for improvement: ${avg < 80 ? 'Focus on weak subjects' : 'Good job!'}`;
    }
    return 'No data';
  };

  // Generate subject-wise feedback for a student (matched by username in the name field)
  const getFeedbackForStudent = (username) => {
    if (!username) return { message: 'No student specified.' };
    const key = String(username).toLowerCase();
    const entries = students.filter(s => s.name && s.name.toLowerCase() === key);
    if (!entries || entries.length === 0) return { message: 'No performance data yet. Ask your teacher to add it!' };

    // Aggregate averages per subject across semesters
    const subjectSums = {};
    const subjectCounts = {};
    entries.forEach(e => {
      const scores = e.scores || {};
      Object.keys(scores).forEach(sub => {
        const v = Number(scores[sub]) || 0;
        subjectSums[sub] = (subjectSums[sub] || 0) + v;
        subjectCounts[sub] = (subjectCounts[sub] || 0) + 1;
      });
    });

    const averages = {};
    Object.keys(subjectSums).forEach(sub => {
      averages[sub] = Math.round((subjectSums[sub] / subjectCounts[sub]) * 10) / 10; // one decimal
    });

    // Generate advice per subject
    const advice = {};
    Object.keys(averages).forEach(sub => {
      const score = averages[sub];
      if (score >= 85) {
        advice[sub] = 'Excellent — keep practicing advanced problems and consider peer tutoring.';
      } else if (score >= 70) {
        advice[sub] = 'Good — focus on timed practice tests and strengthen weak topics.';
      } else if (score >= 50) {
        advice[sub] = 'Needs improvement — revise fundamentals, use worked examples, and regular practice.';
      } else {
        advice[sub] = 'Poor — schedule extra help, revisit basics, and work on small topic goals.';
      }
    });

    // Overall recommendation
    const overallAvg = Math.round((Object.values(averages).reduce((a, b) => a + b, 0) / Object.keys(averages).length) * 10) / 10;
    let overall = '';
    if (overallAvg >= 85) overall = 'Overall performance is strong. Keep challenging yourself.';
    else if (overallAvg >= 70) overall = 'Overall performance is good; focus on consistency and practice.';
    else if (overallAvg >= 50) overall = 'Overall performance is moderate; allocate weekly review time and practice.';
    else overall = 'Overall performance is low; arrange targeted interventions and frequent practice.';

    return { averages, advice, overallAvg, overall, semesters: entries.map(e => e.semester) };
  };

  return (
    <PerformanceContext.Provider value={{ students, addStudentData, deleteStudentData, getInsights, getFeedbackForStudent }}>
      {children}
    </PerformanceContext.Provider>
  );
}