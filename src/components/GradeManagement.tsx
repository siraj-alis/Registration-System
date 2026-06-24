/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Database, FileText, Upload, RefreshCw, CheckCircle, AlertTriangle, 
  Search, Download, FileSpreadsheet, Eye, BookOpen, AlertCircle
} from 'lucide-react';
import { Student, Course, Grade, GradeOverrideLog } from '../types';

interface GradeManagementProps {
  students: Student[];
  courses: Course[];
  grades: Grade[];
  overrideLogs: GradeOverrideLog[];
  onSaveGrades: (newGrades: Grade[]) => void;
  onAddOverrideLog: (log: GradeOverrideLog) => void;
  onAddActivityLog: (text: string) => void;
}

// Convert score to Equivalent & Remarks
export function computeEquivalentAndRemarks(midterm: number, final: number) {
  const score = Math.round(midterm * 0.4 + final * 0.6);
  let equiv: string | number = "INC";
  let remarks: 'Passed' | 'Failed' | 'INC' | 'Dropped' = 'INC';
  
  if (score >= 97) { equiv = 1.0; remarks = 'Passed'; }
  else if (score >= 94) { equiv = 1.25; remarks = 'Passed'; }
  else if (score >= 91) { equiv = 1.5; remarks = 'Passed'; }
  else if (score >= 88) { equiv = 1.75; remarks = 'Passed'; }
  else if (score >= 85) { equiv = 2.0; remarks = 'Passed'; }
  else if (score >= 82) { equiv = 2.25; remarks = 'Passed'; }
  else if (score >= 79) { equiv = 2.5; remarks = 'Passed'; }
  else if (score >= 76) { equiv = 2.75; remarks = 'Passed'; }
  else if (score >= 75) { equiv = 3.0; remarks = 'Passed'; }
  else if (score > 0) { equiv = 5.0; remarks = 'Failed'; }
  else { equiv = "INC"; remarks = 'INC'; }

  return { score, equiv, remarks };
}

export default function GradeManagement({
  students,
  courses,
  grades,
  overrideLogs,
  onSaveGrades,
  onAddOverrideLog,
  onAddActivityLog
}: GradeManagementProps) {
  // Active sub-tab
  const [activeTab, setActiveTab] = useState<'manual' | 'import' | 'override' | 'summary'>('manual');

  // --- TAB 1: MANUAL GRADE ENTRY STATE ---
  const [selectedSemester, setSelectedSemester] = useState('1st Sem 2024-2025');
  const [selectedProgram, setSelectedProgram] = useState('BS Computer Science');
  const [selectedYear, setSelectedYear] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState('CS101');

  // Auto-populate course dropdown when program/year/semester change
  const filteredCourses = useMemo(() => {
    return courses.filter(c => c.program === selectedProgram && c.yearLevel === selectedYear);
  }, [courses, selectedProgram, selectedYear]);

  // Sync selected course when courses change
  React.useEffect(() => {
    if (filteredCourses.length > 0) {
      setSelectedCourse(filteredCourses[0].code);
    } else {
      setSelectedCourse('');
    }
  }, [filteredCourses]);

  // Find students in matching program and year level
  const filteredStudents = useMemo(() => {
    return students.filter(s => s.program === selectedProgram && s.yearLevel === selectedYear && s.status === 'Active');
  }, [students, selectedProgram, selectedYear]);

  // Local state for editable grades
  const [editingGrades, setEditingGrades] = useState<Record<string, { midterm: number; final: number }>>({});

  // Populate local state when course changes
  React.useEffect(() => {
    const initial: Record<string, { midterm: number; final: number }> = {};
    filteredStudents.forEach(stu => {
      // Find existing grade on file if any
      const existing = grades.find(g => g.studentId === stu.id && g.courseCode === selectedCourse && g.semester === selectedSemester);
      initial[stu.id] = {
        midterm: existing ? existing.midterm : 0,
        final: existing ? existing.final : 0
      };
    });
    setEditingGrades(initial);
  }, [selectedCourse, selectedSemester, filteredStudents, grades]);

  const handleGradeChange = (studentId: string, field: 'midterm' | 'final', value: string) => {
    const num = Math.min(100, Math.max(0, parseInt(value) || 0));
    setEditingGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: num
      }
    }));
  };

  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const handleSaveAllGrades = () => {
    const gradesToSubmit: Grade[] = filteredStudents.map(stu => {
      const edit = editingGrades[stu.id] || { midterm: 0, final: 0 };
      const { score, equiv, remarks } = computeEquivalentAndRemarks(edit.midterm, edit.final);
      return {
        studentId: stu.id,
        courseCode: selectedCourse,
        semester: selectedSemester,
        midterm: edit.midterm,
        final: edit.final,
        computedFinal: score,
        equivalent: equiv,
        remarks: remarks
      };
    });

    onSaveGrades(gradesToSubmit);
    onAddActivityLog(`Saved ${gradesToSubmit.length} manual grade entries for ${selectedCourse}`);
    alert('Grades saved to in-memory store successfully!');
  };

  const handleSubmitGradesAction = () => {
    handleSaveAllGrades();
    setShowSubmitModal(false);
  };


  // --- TAB 2: IMPORT CSV GRADE STATE ---
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<any[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [importSummary, setImportSummary] = useState<{ success: number; errors: number } | null>(null);

  const handleDownloadTemplate = () => {
    const headers = 'StudentID,CourseCode,Midterm,Finals\n';
    const sampleRows = 
      'STU-2023-0001,CS101,92,94\n' +
      'STU-2023-0002,CS101,80,85\n' +
      'STU-2023-0001,MATH101,90,92\n';
    
    const blob = new Blob([headers + sampleRows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Greenfield_Grades_Template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleCsvDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processCsv(e.dataTransfer.files[0]);
    }
  };

  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processCsv(e.target.files[0]);
    }
  };

  const processCsv = (file: File) => {
    setCsvFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      const previewData: any[] = [];
      const errorsList: string[] = [];

      // Parse lines
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const columns = line.split(',');
        if (columns.length < 4) {
          errorsList.push(`Line ${i + 1}: Incomplete columns (Expected 4, got ${columns.length})`);
          continue;
        }

        const [id, code, mid, fin] = columns.map(c => c.trim());
        const midtermVal = parseInt(mid);
        const finalVal = parseInt(fin);

        // Validation checks
        const studentExists = students.some(s => s.id === id);
        const courseExists = courses.some(c => c.code === code);
        const validGrades = midtermVal >= 0 && midtermVal <= 100 && finalVal >= 0 && finalVal <= 100;

        let rowError = '';
        if (!studentExists) rowError += `Student ${id} not found in roster. `;
        if (!courseExists) rowError += `Course code ${code} is invalid. `;
        if (!validGrades) rowError += `Grades must be between 0 and 100. `;

        if (rowError) {
          errorsList.push(`Line ${i + 1}: ${rowError}`);
        }

        const { score, equiv, remarks } = computeEquivalentAndRemarks(midtermVal || 0, finalVal || 0);

        previewData.push({
          line: i + 1,
          studentId: id,
          courseCode: code,
          midterm: isNaN(midtermVal) ? 0 : midtermVal,
          final: isNaN(finalVal) ? 0 : finalVal,
          computedFinal: score,
          equivalent: equiv,
          remarks: remarks,
          error: rowError,
          isValid: !rowError
        });
      }

      setCsvPreview(previewData);
      setCsvErrors(errorsList);
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    const validRows = csvPreview.filter(row => row.isValid);
    if (validRows.length === 0) {
      alert('No valid rows found to import.');
      return;
    }

    const importedGrades: Grade[] = validRows.map(row => ({
      studentId: row.studentId,
      courseCode: row.courseCode,
      semester: selectedSemester, // Map into currently selected semester
      midterm: row.midterm,
      final: row.final,
      computedFinal: row.computedFinal,
      equivalent: row.equivalent,
      remarks: row.remarks
    }));

    onSaveGrades(importedGrades);
    onAddActivityLog(`Imported ${importedGrades.length} grades via CSV for semester ${selectedSemester}`);
    setImportSummary({
      success: importedGrades.length,
      errors: csvPreview.length - importedGrades.length
    });
  };


  // --- TAB 3: GRADE OVERRIDE STATE ---
  const [searchStudentQuery, setSearchStudentQuery] = useState('');
  const [selectedStudentForOverride, setSelectedStudentForOverride] = useState<Student | null>(null);
  const [overrideCourseCode, setOverrideCourseCode] = useState('');
  const [overrideMidterm, setOverrideMidterm] = useState(0);
  const [overrideFinal, setOverrideFinal] = useState(0);
  const [overrideReason, setOverrideReason] = useState('');

  const searchResults = useMemo(() => {
    if (!searchStudentQuery) return [];
    return students.filter(s => 
      `${s.firstName} ${s.lastName} ${s.id}`.toLowerCase().includes(searchStudentQuery.toLowerCase())
    );
  }, [students, searchStudentQuery]);

  // Current grade records of the selected student
  const overrideStudentGrades = useMemo(() => {
    if (!selectedStudentForOverride) return [];
    return grades.filter(g => g.studentId === selectedStudentForOverride.id);
  }, [grades, selectedStudentForOverride]);

  // Sync edit form on course select
  React.useEffect(() => {
    if (overrideCourseCode && selectedStudentForOverride) {
      const match = overrideStudentGrades.find(g => g.courseCode === overrideCourseCode);
      if (match) {
        setOverrideMidterm(match.midterm);
        setOverrideFinal(match.final);
      } else {
        setOverrideMidterm(0);
        setOverrideFinal(0);
      }
    }
  }, [overrideCourseCode, selectedStudentForOverride, overrideStudentGrades]);

  const handleRequestOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForOverride || !overrideCourseCode) {
      alert('Please select student and course record first.');
      return;
    }
    if (!overrideReason.trim()) {
      alert('Mandatory audit field: Reason for Correction must be provided.');
      return;
    }

    const matchedGrade = overrideStudentGrades.find(g => g.courseCode === overrideCourseCode);
    const oldGradeStr = matchedGrade ? `${matchedGrade.equivalent} (${matchedGrade.computedFinal}%)` : 'None';

    const { score, equiv } = computeEquivalentAndRemarks(overrideMidterm, overrideFinal);
    const newGradeStr = `${equiv} (${score}%)`;

    // Create log
    const newLog: GradeOverrideLog = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      studentId: selectedStudentForOverride.id,
      studentName: `${selectedStudentForOverride.firstName} ${selectedStudentForOverride.lastName}`,
      courseCode: overrideCourseCode,
      oldGrade: oldGradeStr,
      newGrade: newGradeStr,
      reason: overrideReason,
      timestamp: new Date().toLocaleString()
    };

    // Trigger save of the specific corrected grade
    const updatedGrade: Grade = {
      studentId: selectedStudentForOverride.id,
      courseCode: overrideCourseCode,
      semester: matchedGrade ? matchedGrade.semester : '1st Sem 2024-2025',
      midterm: overrideMidterm,
      final: overrideFinal,
      computedFinal: score,
      equivalent: equiv,
      remarks: score >= 75 ? 'Passed' : 'Failed'
    };

    onSaveGrades([updatedGrade]);
    onAddOverrideLog(newLog);
    onAddActivityLog(`Grade corrected for ${selectedStudentForOverride.id} — ${overrideCourseCode}`);
    
    // Clear forms
    setOverrideReason('');
    alert('Academic grade correction logged and saved successfully!');
  };


  // --- TAB 4: SUMMARY & CUMULATIVE GPA ---
  const [summaryStudentQuery, setSummaryStudentQuery] = useState('');
  const [selectedSummaryStudent, setSelectedSummaryStudent] = useState<Student | null>(null);

  const summarySearchResults = useMemo(() => {
    if (!summaryStudentQuery) return [];
    return students.filter(s => 
      `${s.firstName} ${s.lastName} ${s.id}`.toLowerCase().includes(summaryStudentQuery.toLowerCase())
    );
  }, [students, summaryStudentQuery]);

  const summaryStudentGrades = useMemo(() => {
    if (!selectedSummaryStudent) return [];
    return grades.filter(g => g.studentId === selectedSummaryStudent.id);
  }, [grades, selectedSummaryStudent]);

  // Weighted GPA Calculator
  const calculatedStats = useMemo(() => {
    if (!selectedSummaryStudent || summaryStudentGrades.length === 0) return { cgpa: 0, honors: 'None', totalUnits: 0 };
    
    // Compute CGPA on standard US 4.0 scale based on equivalents
    // standard equivalent mapping to US 4.0:
    // 1.0 (97-100) = 4.0
    // 1.25 (94-96) = 3.75
    // 1.5 (91-93) = 3.5
    // 1.75 (88-90) = 3.25
    // 2.0 (85-87) = 3.0
    // 2.25 (82-84) = 2.75
    // 2.5 (79-81) = 2.5
    // 2.75 (76-78) = 2.25
    // 3.0 (75) = 2.0
    // 5.0 (Failed) = 0.0

    let weightedSum = 0;
    let totalUnits = 0;

    summaryStudentGrades.forEach(g => {
      // Find course units
      const course = courses.find(c => c.code === g.courseCode);
      const units = course ? course.units : 3;
      
      let uScale = 0;
      const eq = typeof g.equivalent === 'string' ? parseFloat(g.equivalent) : g.equivalent;
      
      if (eq === 1.0) uScale = 4.0;
      else if (eq === 1.25) uScale = 3.75;
      else if (eq === 1.5) uScale = 3.5;
      else if (eq === 1.75) uScale = 3.25;
      else if (eq === 2.0) uScale = 3.0;
      else if (eq === 2.25) uScale = 2.75;
      else if (eq === 2.5) uScale = 2.5;
      else if (eq === 2.75) uScale = 2.25;
      else if (eq === 3.0) uScale = 2.0;
      else uScale = 0.0;

      weightedSum += (uScale * units);
      totalUnits += units;
    });

    const cgpa = totalUnits > 0 ? (weightedSum / totalUnits) : 0;
    
    let honors = 'None';
    if (cgpa >= 3.9) honors = 'Summa Cum Laude 🥇';
    else if (cgpa >= 3.7) honors = 'Magna Cum Laude 🥈';
    else if (cgpa >= 3.5) honors = 'Cum Laude 🥉';

    return { cgpa, honors, totalUnits };
  }, [selectedSummaryStudent, summaryStudentGrades, courses]);

  return (
    <div className="space-y-6 font-sans">
      
      {/* Navigation Sub-Tabs */}
      <div className="bg-white border border-slate-200 rounded-lg p-1.5 flex gap-1.5 shadow-sm">
        <button
          onClick={() => setActiveTab('manual')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'manual' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Manual Entry Sheet</span>
        </button>
        <button
          onClick={() => setActiveTab('import')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'import' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Import CSV Grades</span>
        </button>
        <button
          onClick={() => setActiveTab('override')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'override' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <RefreshCw className="w-4 h-4" />
          <span>Correction / Overrides</span>
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'summary' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Cumulative GPAs</span>
        </button>
      </div>

      {/* TAB 1: MANUAL GRADE ENTRY SHEET */}
      {activeTab === 'manual' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 space-y-4">
          
          {/* Filtering Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded border border-slate-200">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Academic Semester</label>
              <select 
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 cursor-pointer"
              >
                <option value="1st Sem 2024-2025">1st Sem 2024–2025</option>
                <option value="2nd Sem 2024-2025">2nd Sem 2024–2025</option>
                <option value="1st Sem 2025-2026">1st Sem 2025–2026</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Degree Program</label>
              <select 
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 cursor-pointer"
              >
                <option value="BS Computer Science">BS Computer Science</option>
                <option value="BS Engineering">BS Engineering</option>
                <option value="BA Economics">BA Economics</option>
                <option value="BS Nursing">BS Nursing</option>
                <option value="BS Education">BS Education</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Year Level</label>
              <select 
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 cursor-pointer"
              >
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Subject / Course Code</label>
              <select 
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                disabled={filteredCourses.length === 0}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 disabled:opacity-50 cursor-pointer"
              >
                {filteredCourses.length === 0 ? (
                  <option value="">No Course Available</option>
                ) : (
                  filteredCourses.map(c => (
                    <option key={c.code} value={c.code}>{c.code} — {c.title}</option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* EDIT TABLE */}
          {selectedCourse ? (
            <div className="space-y-4">
              <div className="overflow-x-auto border border-slate-100 rounded">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                      <th className="p-3">Student ID</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3 text-center w-24">Midterm (40%)</th>
                      <th className="p-3 text-center w-24">Finals (60%)</th>
                      <th className="p-3 text-center">Computed Final</th>
                      <th className="p-3 text-center">Equivalent</th>
                      <th className="p-3 text-right">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-400">
                          No active students enrolled in this program and year level.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map(stu => {
                        const score = editingGrades[stu.id] || { midterm: 0, final: 0 };
                        const math = computeEquivalentAndRemarks(score.midterm, score.final);

                        return (
                          <tr key={stu.id} className="hover:bg-slate-50">
                            <td className="p-3 font-mono font-bold text-primary">{stu.id}</td>
                            <td className="p-3 font-semibold text-slate-900">{stu.lastName}, {stu.firstName}</td>
                            <td className="p-2 text-center">
                              <input 
                                type="number" 
                                min={0} 
                                max={100}
                                value={score.midterm || ''}
                                onChange={(e) => handleGradeChange(stu.id, 'midterm', e.target.value)}
                                className="w-16 px-1.5 py-1 text-center bg-slate-50 border border-slate-200 rounded font-mono text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                              />
                            </td>
                            <td className="p-2 text-center">
                              <input 
                                type="number" 
                                min={0} 
                                max={100}
                                value={score.final || ''}
                                onChange={(e) => handleGradeChange(stu.id, 'final', e.target.value)}
                                className="w-16 px-1.5 py-1 text-center bg-slate-50 border border-slate-200 rounded font-mono text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                              />
                            </td>
                            <td className="p-3 text-center font-mono font-bold text-slate-700">
                              {math.score.toFixed(1)}%
                            </td>
                            <td className="p-3 text-center font-mono font-bold text-primary">
                              {math.equiv}
                            </td>
                            <td className="p-3 text-right">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                math.remarks === 'Passed' ? 'bg-green-50 text-success border border-green-200' : 'bg-red-50 text-danger border border-red-200'
                              }`}>
                                {math.remarks}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {filteredStudents.length > 0 && (
                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={handleSaveAllGrades}
                    className="px-4 py-2 bg-white hover:bg-slate-50 text-primary border border-slate-300 font-serif font-bold text-xs rounded shadow-sm cursor-pointer"
                  >
                    Save All Grades (Draft)
                  </button>
                  <button
                    onClick={() => setShowSubmitModal(true)}
                    className="px-5 py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded shadow transition cursor-pointer"
                  >
                    Submit Grades officially
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center bg-slate-50 rounded border border-dashed border-slate-200 text-slate-400 text-xs">
              Select program configurations to pull academic course modules.
            </div>
          )}

        </div>
      )}

      {/* TAB 2: IMPORT CSV */}
      {activeTab === 'import' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 space-y-6">
          
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-base font-serif font-bold text-primary">Import Grade sheet via CSV</h4>
              <p className="text-xs text-slate-500">Bulk upload final semestral course marks directly from academic spreadsheets</p>
            </div>
            <button
              onClick={handleDownloadTemplate}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 rounded text-xs font-bold shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV Template</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left Col: Upload Zone */}
            <div className="md:col-span-1 space-y-4">
              <div 
                onDragOver={handleCsvDragOver}
                onDrop={handleCsvDrop}
                className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-50 transition cursor-pointer flex flex-col items-center justify-center space-y-3 min-h-60"
              >
                <div className="p-3 bg-slate-100 rounded-full text-slate-400">
                  <FileSpreadsheet className="w-8 h-8 text-secondary" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-700">Drag & Drop CSV Sheet</p>
                  <p className="text-[10px] text-slate-400">or click to browse filesystem</p>
                </div>
                <input 
                  type="file"
                  accept=".csv"
                  onChange={handleCsvFileChange}
                  className="hidden"
                  id="csv-file-picker"
                />
                <label 
                  htmlFor="csv-file-picker"
                  className="px-3 py-1.5 bg-primary hover:bg-slate-800 text-white font-semibold rounded text-xs cursor-pointer shadow"
                >
                  Browse File
                </label>
              </div>

              {csvFile && (
                <div className="bg-slate-50 p-3 rounded border border-slate-200 text-xs">
                  <p className="font-bold text-slate-700 uppercase tracking-wide">Selected Spreadsheet</p>
                  <p className="text-primary font-mono mt-1 font-semibold">{csvFile.name}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{(csvFile.size / 1024).toFixed(2)} KB</p>
                </div>
              )}
            </div>

            {/* Right Cols: Preview and Warnings */}
            <div className="md:col-span-2 space-y-4">
              <div className="bg-amber-50 border border-amber-200 p-3 rounded text-xs text-amber-800 flex gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Required Template Format:</span> Ensure your spreadsheet is structured exactly as: 
                  <code className="bg-white px-1 py-0.5 rounded border border-amber-200 font-mono text-[10px] ml-1">StudentID, CourseCode, Midterm, Finals</code>
                </div>
              </div>

              {csvPreview.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Spreadsheet Data Preview</h4>
                  <div className="overflow-x-auto max-h-56 border border-slate-100 rounded">
                    <table className="w-full text-left text-[11px] border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                          <th className="p-2">Line</th>
                          <th className="p-2">Student ID</th>
                          <th className="p-2">Course Code</th>
                          <th className="p-2 text-center">Midterm</th>
                          <th className="p-2 text-center">Finals</th>
                          <th className="p-2 text-center">Computed</th>
                          <th className="p-2 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {csvPreview.map((row, idx) => (
                          <tr key={idx} className={`${row.isValid ? 'hover:bg-slate-50' : 'bg-red-50 text-red-700'}`}>
                            <td className="p-2 text-slate-400">{row.line}</td>
                            <td className="p-2 font-bold">{row.studentId}</td>
                            <td className="p-2 font-bold text-primary">{row.courseCode}</td>
                            <td className="p-2 text-center">{row.midterm}</td>
                            <td className="p-2 text-center">{row.final}</td>
                            <td className="p-2 text-center">{row.computedFinal}%</td>
                            <td className="p-2 text-right font-sans font-semibold text-[10px]">
                              {row.isValid ? (
                                <span className="text-success uppercase">Validated</span>
                              ) : (
                                <span className="text-danger uppercase font-bold" title={row.error}>Failed Validation</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {csvErrors.length > 0 && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded max-h-36 overflow-y-auto text-xs text-red-600 space-y-1">
                      <p className="font-bold uppercase tracking-wider text-[10px]">Errors Checklist ({csvErrors.length})</p>
                      {csvErrors.map((err, i) => (
                        <p key={i}>• {err}</p>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => { setCsvPreview([]); setCsvFile(null); setCsvErrors([]); }}
                      className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Clear Sheet
                    </button>
                    <button
                      onClick={handleConfirmImport}
                      disabled={csvPreview.filter(r => r.isValid).length === 0}
                      className="px-5 py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded shadow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Confirm Bulk Import
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* IMPORT SUMMARY MODAL */}
          {importSummary && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
              <div className="bg-white rounded-lg shadow-xl border border-slate-200 max-w-sm w-full p-6 text-center space-y-4">
                <div className="w-12 h-12 bg-green-50 border border-green-200 rounded-full flex items-center justify-center text-success mx-auto text-xl font-bold">
                  ✓
                </div>
                <div>
                  <h3 className="text-base font-serif font-bold text-primary">Spreadsheet Import Complete</h3>
                  <p className="text-xs text-slate-500 mt-1">Registrar database update successful</p>
                </div>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded text-xs border border-slate-200 font-mono">
                  <div>
                    <span className="text-slate-400 font-sans font-bold">SUCCESS</span>
                    <p className="text-lg font-bold text-success mt-0.5">{importSummary.success}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-sans font-bold">ERRORS</span>
                    <p className="text-lg font-bold text-danger mt-0.5">{importSummary.errors}</p>
                  </div>
                </div>
                <button
                  onClick={() => setImportSummary(null)}
                  className="w-full py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded shadow cursor-pointer"
                >
                  Acknowledge & Close
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB 3: GRADE CORRECTION / OVERRIDES */}
      {activeTab === 'override' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 space-y-6">
          
          <div className="pb-3 border-b border-slate-100">
            <h4 className="text-base font-serif font-bold text-primary">Registrar Grade Override & Audit</h4>
            <p className="text-xs text-slate-500">Correct semestral transcripts officially with full administrative logging and compliance audits</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left: Find Student & Form */}
            <div className="md:col-span-1 space-y-4 bg-slate-50 p-4 rounded border border-slate-200">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Search Student Record</h4>
              
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input 
                  type="text"
                  placeholder="Student ID or Surname..."
                  value={searchStudentQuery}
                  onChange={(e) => setSearchStudentQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              {searchResults.length > 0 && !selectedStudentForOverride && (
                <div className="bg-white border border-slate-200 rounded max-h-36 overflow-y-auto divide-y divide-slate-100">
                  {searchResults.map(s => (
                    <button
                      key={s.id}
                      onClick={() => { setSelectedStudentForOverride(s); setSearchStudentQuery(''); }}
                      className="w-full text-left p-2 hover:bg-slate-50 text-[11px] flex justify-between items-center cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800">{s.lastName}, {s.firstName}</span>
                      <span className="font-mono text-primary font-bold">{s.id}</span>
                    </button>
                  ))}
                </div>
              )}

              {selectedStudentForOverride && (
                <form onSubmit={handleRequestOverride} className="space-y-4 pt-2 border-t border-slate-200">
                  <div className="bg-white p-2.5 rounded border border-slate-200 text-xs relative">
                    <button
                      type="button"
                      onClick={() => { setSelectedStudentForOverride(null); setOverrideCourseCode(''); }}
                      className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 font-bold"
                    >
                      ✕
                    </button>
                    <p className="font-bold text-slate-700 uppercase tracking-wide">Target Dossier</p>
                    <p className="text-primary font-serif font-bold text-sm mt-1">
                      {selectedStudentForOverride.firstName} {selectedStudentForOverride.lastName}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono font-bold">{selectedStudentForOverride.id}</p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Select Course to Correct</label>
                    <select 
                      value={overrideCourseCode}
                      onChange={(e) => setOverrideCourseCode(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs cursor-pointer"
                    >
                      <option value="">-- Choose Subject Module --</option>
                      {overrideStudentGrades.map(g => (
                        <option key={g.courseCode} value={g.courseCode}>{g.courseCode} — Current: {g.equivalent}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">New Midterm (40%)</label>
                      <input 
                        type="number"
                        min={0}
                        max={100}
                        value={overrideMidterm}
                        onChange={(e) => setOverrideMidterm(parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-mono text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">New Finals (60%)</label>
                      <input 
                        type="number"
                        min={0}
                        max={100}
                        value={overrideFinal}
                        onChange={(e) => setOverrideFinal(parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-mono text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Reason for Correction *</label>
                    <textarea 
                      rows={2}
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      placeholder="e.g. Discovered typographic entry mistake in midterm sheets. Verified against actual paper."
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded shadow transition cursor-pointer"
                  >
                    Authorize Override & Log Audit
                  </button>
                </form>
              )}
            </div>

            {/* Right: Audit Log Table */}
            <div className="md:col-span-2 space-y-4">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Official Grade Correction Audit Logs</h4>
              
              <div className="overflow-x-auto border border-slate-100 rounded">
                <table className="w-full text-left text-[11px] border-collapse font-sans">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                      <th className="p-2 w-16">Log ID</th>
                      <th className="p-2">Student dossier</th>
                      <th className="p-2 text-center">Subject</th>
                      <th className="p-2 text-center">Previous</th>
                      <th className="p-2 text-center">New Mark</th>
                      <th className="p-2 text-right">Date Authorization</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {overrideLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="p-2 text-slate-400 font-bold">{log.id}</td>
                        <td className="p-2 font-sans">
                          <span className="font-bold text-slate-800">{log.studentName}</span>
                          <span className="text-[9px] text-slate-400 block">{log.studentId}</span>
                        </td>
                        <td className="p-2 text-center font-bold text-primary">{log.courseCode}</td>
                        <td className="p-2 text-center text-slate-400 font-bold line-through">{log.oldGrade}</td>
                        <td className="p-2 text-center text-green-600 font-bold">{log.newGrade}</td>
                        <td className="p-2 text-right font-sans text-[10px] text-slate-500">{log.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 4: CUMULATIVE GPA & HONORS TABLE */}
      {activeTab === 'summary' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 space-y-6">
          
          <div className="pb-3 border-b border-slate-100">
            <h4 className="text-base font-serif font-bold text-primary">Cumulative Semestral Performance & latin Honors</h4>
            <p className="text-xs text-slate-500">Calculate multi-semester weighted GPAs and verify student honor roll candidates in real-time</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Find Student Card */}
            <div className="md:col-span-1 space-y-4 bg-slate-50 p-4 rounded border border-slate-200">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Select Student dossier</h4>
              
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input 
                  type="text"
                  placeholder="Student Name or ID..."
                  value={summaryStudentQuery}
                  onChange={(e) => setSummaryStudentQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              {summarySearchResults.length > 0 && !selectedSummaryStudent && (
                <div className="bg-white border border-slate-200 rounded max-h-36 overflow-y-auto divide-y divide-slate-100">
                  {summarySearchResults.map(s => (
                    <button
                      key={s.id}
                      onClick={() => { setSelectedSummaryStudent(s); setSummaryStudentQuery(''); }}
                      className="w-full text-left p-2 hover:bg-slate-50 text-[11px] flex justify-between items-center cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800">{s.lastName}, {s.firstName}</span>
                      <span className="font-mono text-primary font-bold">{s.id}</span>
                    </button>
                  ))}
                </div>
              )}

              {selectedSummaryStudent && (
                <div className="bg-white p-3 rounded border border-slate-200 text-xs relative space-y-3">
                  <button
                    onClick={() => setSelectedSummaryStudent(null)}
                    className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 font-bold"
                  >
                    ✕
                  </button>
                  <div>
                    <p className="font-bold text-slate-500 uppercase tracking-wide">Selected Dossier</p>
                    <p className="text-primary font-serif font-bold text-base mt-1">
                      {selectedSummaryStudent.firstName} {selectedSummaryStudent.lastName}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono font-bold">{selectedSummaryStudent.id}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Degree Program</p>
                    <p className="font-semibold text-slate-700">{selectedSummaryStudent.program}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Right: GPAs performance */}
            <div className="md:col-span-2 space-y-4">
              {selectedSummaryStudent ? (
                <div className="space-y-6">
                  
                  {/* Big stats display */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-slate-50 p-4 rounded border border-slate-200 text-center space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Calculated CGPA</p>
                      <p className="text-3xl font-serif font-bold text-primary">
                        {calculatedStats.cgpa > 0 ? calculatedStats.cgpa.toFixed(2) : '0.00'}
                      </p>
                      <p className="text-[9px] text-slate-400 font-mono">Weighted Average</p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded border border-slate-200 text-center space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Latin Honors Category</p>
                      <p className="text-sm font-serif font-bold text-secondary mt-1 min-h-10 flex items-center justify-center">
                        {calculatedStats.honors}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded border border-slate-200 text-center space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Total Checked Units</p>
                      <p className="text-3xl font-serif font-bold text-slate-700">{calculatedStats.totalUnits}</p>
                      <p className="text-[9px] text-slate-400 font-mono">Academic Units</p>
                    </div>
                  </div>

                  {/* Individual semester card layout */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Detailed Subject Transcripts</h4>
                    
                    <div className="overflow-x-auto border border-slate-100 rounded">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                            <th className="p-2.5">Course Code</th>
                            <th className="p-2.5">Subject Description</th>
                            <th className="p-2.5 text-center">Midterm</th>
                            <th className="p-2.5 text-center">Finals</th>
                            <th className="p-2.5 text-center">Final average</th>
                            <th className="p-2.5 text-center">Grade Equivalent</th>
                            <th className="p-2.5 text-right">Remarks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono">
                          {summaryStudentGrades.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="p-4 text-center text-slate-400 font-sans">
                                No grades found on file.
                              </td>
                            </tr>
                          ) : (
                            summaryStudentGrades.map(g => {
                              const matchCourse = courses.find(c => c.code === g.courseCode);
                              return (
                                <tr key={g.courseCode} className="hover:bg-slate-50">
                                  <td className="p-2.5 font-bold text-primary">{g.courseCode}</td>
                                  <td className="p-2.5 font-sans font-medium text-slate-700">{matchCourse ? matchCourse.title : 'General Module'}</td>
                                  <td className="p-2.5 text-center text-slate-400">{g.midterm}</td>
                                  <td className="p-2.5 text-center text-slate-400">{g.final}</td>
                                  <td className="p-2.5 text-center font-bold">{g.computedFinal}%</td>
                                  <td className="p-2.5 text-center text-primary font-bold">{g.equivalent}</td>
                                  <td className="p-2.5 text-right font-sans">
                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                      g.remarks === 'Passed' ? 'bg-green-50 text-success' : 'bg-red-50 text-danger'
                                    }`}>
                                      {g.remarks}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="p-12 text-center bg-slate-50 rounded border border-dashed border-slate-200 text-slate-400 text-xs">
                  Select a student profile from the sidebar picker to view complete cumulative GPA analysis.
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* MANUAL SHEET CONFIRMATION MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
          <div className="bg-white rounded-lg shadow-xl border border-slate-200 max-w-sm w-full p-6 space-y-4">
            <div className="w-12 h-12 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center text-amber-600 mx-auto text-xl">
              <AlertTriangle className="w-6 h-6 text-amber-500" />
            </div>
            <div className="space-y-1 text-center">
              <h3 className="text-base font-serif font-bold text-primary">Official Academic Submission</h3>
              <p className="text-xs text-slate-500">
                You are about to officially lock and record these {filteredStudents.length} grade sheets into Greenfield's registrar transcripts. This action logs your admin credential.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-semibold text-xs rounded transition cursor-pointer"
              >
                Go Back
              </button>
              <button
                onClick={handleSubmitGradesAction}
                className="flex-1 py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded transition shadow cursor-pointer"
              >
                Lock & Submit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
