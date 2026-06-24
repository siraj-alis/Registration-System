/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  BarChart2, FileText, Download, Printer, Filter, 
  GraduationCap, Award, Percent, BookOpen
} from 'lucide-react';
import { Student, Course, Grade, EnrollmentRecord } from '../types';
import D3TrendChart from './D3TrendChart';

interface ReportsAnalyticsProps {
  students: Student[];
  courses: Course[];
  grades: Grade[];
  enrollments: EnrollmentRecord[];
}

export default function ReportsAnalytics({
  students,
  courses,
  grades,
  enrollments
}: ReportsAnalyticsProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'grades' | 'deanslist' | 'graduates' | 'analytics'>('grades');

  // Semester Selector
  const [selectedSemester, setSelectedSemester] = useState('1st Sem 2024-2025');

  // --- REPORT 1: SEMESTER GRADE REPORT ---
  const semesterGradeReportData = useMemo(() => {
    const semGrades = grades.filter(g => g.semester === selectedSemester);
    return semGrades.map(g => {
      const student = students.find(s => s.id === g.studentId);
      const course = courses.find(c => c.code === g.courseCode);
      return {
        studentId: g.studentId,
        studentName: student ? `${student.lastName}, ${student.firstName}` : 'Unknown Student',
        program: student ? student.program : 'N/A',
        courseCode: g.courseCode,
        courseTitle: course ? course.title : 'General Module',
        computedFinal: g.computedFinal,
        equivalent: g.equivalent,
        remarks: g.remarks
      };
    });
  }, [grades, selectedSemester, students, courses]);


  // --- REPORT 2: DEAN'S LIST REPORT ---
  // Filters active students with current CGPA >= 3.5
  const deansListData = useMemo(() => {
    return students.filter(s => s.status === 'Active' && s.gpa >= 3.5);
  }, [students]);


  // --- REPORT 3: GRADUATION CANDIDATES REPORT ---
  // Active Year 4 students with unitsEarned >= 110
  const graduationCandidatesData = useMemo(() => {
    return students.filter(s => s.status === 'Active' && s.yearLevel === 4 && s.unitsEarned >= 110);
  }, [students]);


  // --- ANALYTICS: ENROLLMENT STATS CHART DATA ---
  const programEnrollments = useMemo(() => {
    const programs = ['BS Computer Science', 'BS Engineering', 'BA Economics', 'BS Nursing', 'BS Education'];
    const counts: Record<string, number> = {};
    programs.forEach(p => { counts[p] = 0; });

    students.forEach(s => {
      if (s.status === 'Active' && counts[s.program] !== undefined) {
        counts[s.program]++;
      }
    });

    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [students]);

  const maxEnrollmentCount = useMemo(() => {
    return Math.max(...programEnrollments.map(p => p.count), 1);
  }, [programEnrollments]);


  // --- EXPORT CSV ACTION ---
  const handleExportCsv = () => {
    let csvContent = '';
    let filename = '';

    if (activeTab === 'grades') {
      csvContent = 'StudentID,StudentName,Program,CourseCode,CourseTitle,FinalGrade,Equivalent,Remarks\n';
      semesterGradeReportData.forEach(r => {
        csvContent += `"${r.studentId}","${r.studentName}","${r.program}","${r.courseCode}","${r.courseTitle}",${r.computedFinal},${r.equivalent},"${r.remarks}"\n`;
      });
      filename = `Semester_Grade_Report_${selectedSemester.replace(/ /g, '_')}.csv`;
    } 
    else if (activeTab === 'deanslist') {
      csvContent = 'StudentID,StudentName,Program,YearLevel,CGPA,ScholarshipStatus\n';
      deansListData.forEach(s => {
        csvContent += `"${s.id}","${s.lastName}, ${s.firstName}","${s.program}",${s.yearLevel},${s.gpa},"${s.scholarshipStatus}"\n`;
      });
      filename = `Deans_List_Report_${new Date().getFullYear()}.csv`;
    } 
    else if (activeTab === 'graduates') {
      csvContent = 'StudentID,StudentName,Program,UnitsEarned,CGPA,ScholarshipStatus\n';
      graduationCandidatesData.forEach(s => {
        csvContent += `"${s.id}","${s.lastName}, ${s.firstName}","${s.program}",${s.unitsEarned},${s.gpa},"${s.scholarshipStatus}"\n`;
      });
      filename = `Graduation_Candidates_${new Date().getFullYear()}.csv`;
    }

    if (!csvContent) return;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Sub tabs reports */}
      <div className="bg-white border border-slate-200 rounded-lg p-1.5 flex gap-1.5 shadow-sm no-print">
        <button
          onClick={() => setActiveTab('grades')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'grades' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Semester Grade Reports</span>
        </button>
        <button
          onClick={() => setActiveTab('deanslist')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'deanslist' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Dean's List candidates</span>
        </button>
        <button
          onClick={() => setActiveTab('graduates')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'graduates' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Graduation candidates</span>
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'analytics' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Department Enrollment Stats</span>
        </button>
      </div>

      {/* Control Buttons Row (Hidden on print) */}
      {activeTab !== 'analytics' && (
        <div className="flex justify-between items-center bg-white border border-slate-200 p-4 rounded-lg shadow-sm no-print">
          <div className="flex items-center gap-3">
            {activeTab === 'grades' && (
              <div>
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 font-bold cursor-pointer"
                >
                  <option value="1st Sem 2024-2025">1st Sem 2024–2025</option>
                  <option value="2nd Sem 2024-2025">2nd Sem 2024–2025</option>
                  <option value="1st Sem 2025-2026">1st Sem 2025–2026</option>
                </select>
              </div>
            )}
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {activeTab === 'grades' && `Grade roster count: ${semesterGradeReportData.length}`}
              {activeTab === 'deanslist' && `Dean's List Count: ${deansListData.length}`}
              {activeTab === 'graduates' && `Graduation Candidates Count: ${graduationCandidatesData.length}`}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded text-xs font-bold shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report as CSV</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-primary hover:bg-slate-800 text-white rounded text-xs font-serif font-bold shadow cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-secondary" />
              <span>Print Report Sheets</span>
            </button>
          </div>
        </div>
      )}

      {/* PRINT-ONLY HEADER FOR HARDCOPY */}
      <div className="hidden print-only text-center space-y-2 mb-6 font-serif">
        <h2 className="text-xl font-bold uppercase text-primary">GREENFIELD UNIVERSITY</h2>
        <p className="text-[10px] tracking-widest font-bold text-slate-500 uppercase">Office of the Registrar • Administrative Reports</p>
        <p className="text-xs text-slate-500">Report Type: {activeTab === 'grades' ? `Syllabus Grade Report (${selectedSemester})` : activeTab === 'deanslist' ? "Dean's List Candidates" : "Graduation Clearances"}</p>
        <div className="border-t border-double border-slate-300 w-full pt-1" />
      </div>

      {/* TAB 1: SEMESTER GRADE REPORT SHEETS */}
      {activeTab === 'grades' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden print-container">
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <th className="p-3">Student ID</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Program/Major</th>
                  <th className="p-3 text-center">Subject Code</th>
                  <th className="p-3 text-center">Final Score</th>
                  <th className="p-3 text-center">Equivalent</th>
                  <th className="p-3 text-right">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {semesterGradeReportData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                      No grade records on file for the designated semester term.
                    </td>
                  </tr>
                ) : (
                  semesterGradeReportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-primary">{row.studentId}</td>
                      <td className="p-3 font-semibold text-slate-900">{row.studentName}</td>
                      <td className="p-3 text-slate-500">{row.program}</td>
                      <td className="p-3 text-center font-mono font-bold text-slate-700">{row.courseCode}</td>
                      <td className="p-3 text-center font-mono">{row.computedFinal}%</td>
                      <td className="p-3 text-center font-mono font-bold text-primary">{row.equivalent}</td>
                      <td className="p-3 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          row.remarks === 'Passed' ? 'bg-green-50 text-success' : 'bg-red-50 text-danger'
                        }`}>
                          {row.remarks}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB 2: DEAN'S LIST CANDIDATES */}
      {activeTab === 'deanslist' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden print-container">
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <th className="p-3">Student ID</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Program/Major</th>
                  <th className="p-3 text-center">Year Level</th>
                  <th className="p-3 text-center">Cumulative CGPA</th>
                  <th className="p-3 text-center">Scholarship Allocation</th>
                  <th className="p-3 text-right">Academic Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {deansListData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                      No active students currently meet the CGPA criteria of ≥ 3.5.
                    </td>
                  </tr>
                ) : (
                  deansListData.map((s, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-primary">{s.id}</td>
                      <td className="p-3 font-semibold text-slate-900">{s.lastName}, {s.firstName}</td>
                      <td className="p-3 text-slate-500">{s.program}</td>
                      <td className="p-3 text-center font-semibold text-slate-600">{s.yearLevel} Yr</td>
                      <td className="p-3 text-center font-mono font-bold text-slate-900">{s.gpa.toFixed(2)}</td>
                      <td className="p-3 text-center font-semibold text-primary">{s.scholarshipStatus}</td>
                      <td className="p-3 text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-yellow-50 text-yellow-700 font-bold border border-yellow-200">
                          {s.gpa >= 3.9 ? 'FIRST HONORS' : 'SECOND HONORS'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB 3: GRADUATION CLEARANCES */}
      {activeTab === 'graduates' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden print-container">
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <th className="p-3">Student ID</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Program/Major</th>
                  <th className="p-3 text-center">Units Earned</th>
                  <th className="p-3 text-center">Cumulative CGPA</th>
                  <th className="p-3 text-center">Scholarship Allocation</th>
                  <th className="p-3 text-right">Dean Clearance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {graduationCandidatesData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                      No seniors (Year 4) currently meet the requirement of ≥ 110 units earned.
                    </td>
                  </tr>
                ) : (
                  graduationCandidatesData.map((s, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-primary">{s.id}</td>
                      <td className="p-3 font-semibold text-slate-900">{s.lastName}, {s.firstName}</td>
                      <td className="p-3 text-slate-500">{s.program}</td>
                      <td className="p-3 text-center font-mono font-bold text-slate-700">{s.unitsEarned} / 124</td>
                      <td className="p-3 text-center font-mono font-bold text-slate-900">{s.gpa.toFixed(2)}</td>
                      <td className="p-3 text-center font-semibold text-primary">{s.scholarshipStatus}</td>
                      <td className="p-3 text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-green-50 text-success font-bold border border-green-200">
                          APPROVED FOR GRADUATION
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB 4: ENROLLMENT ANALYTICS SVG CHART */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-4">
            
            <div className="pb-3 border-b border-slate-100">
              <h3 className="text-sm font-serif font-bold text-primary">Department Enrollment Statistics Analysis</h3>
              <p className="text-xs text-slate-500">Live breakdown of active student allocations across academic program lines</p>
            </div>

            <div className="relative mt-4">
              <div className="h-64 flex items-end justify-between gap-6 px-4 border-b border-l border-slate-200 pb-2 relative max-w-4xl mx-auto">
                {/* Background grid lines */}
                <div className="absolute top-0 left-0 w-full border-t border-dashed border-slate-100 h-0" />
                <div className="absolute top-1/4 left-0 w-full border-t border-dashed border-slate-100 h-0" />
                <div className="absolute top-2/4 left-0 w-full border-t border-dashed border-slate-100 h-0" />
                <div className="absolute top-3/4 left-0 w-full border-t border-dashed border-slate-100 h-0" />

                {/* Dynamic Chart Bars */}
                {programEnrollments.map((prog, index) => {
                  const heightPct = prog.count > 0 ? (prog.count / maxEnrollmentCount) * 80 : 5; // minimum height
                  
                  return (
                    <div key={prog.name} className="flex-1 flex flex-col items-center z-10 group">
                      <span className="text-[10px] font-bold text-primary mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {prog.count} active profiles
                      </span>
                      <div 
                        className="w-full rounded-t bg-primary hover:bg-secondary transition-all duration-500 shadow-sm"
                        style={{ height: `${heightPct}%` }}
                      />
                      <span className="text-[10px] font-semibold text-slate-500 mt-2 text-center leading-tight h-10 w-24 overflow-hidden truncate">
                        {prog.name.replace('Bachelor of Science in ', 'BS ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          <D3TrendChart students={students} courses={courses} grades={grades} />
        </div>
      )}

    </div>
  );
}
