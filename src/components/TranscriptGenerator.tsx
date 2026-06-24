/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, ShieldAlert, Check, Calendar, User, 
  Printer, Download, Sparkles, FileText, Settings
} from 'lucide-react';
import { Student, Course, Grade, TranscriptRequest } from '../types';

interface TranscriptGeneratorProps {
  students: Student[];
  courses: Course[];
  grades: Grade[];
  onAddTranscriptRequest: (req: TranscriptRequest) => void;
  onAddActivityLog: (text: string) => void;
  initialStudentId?: string; // Optional student pre-selected
}

export default function TranscriptGenerator({
  students,
  courses,
  grades,
  onAddTranscriptRequest,
  onAddActivityLog,
  initialStudentId = ''
}: TranscriptGeneratorProps) {
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(
    initialStudentId ? (students.find(s => s.id === initialStudentId) || null) : null
  );

  // Form parameters
  const [transcriptType, setTranscriptType] = useState<'Official Transcript of Records (TOR)' | 'Unofficial Transcript' | 'Authenticated Copy'>('Official Transcript of Records (TOR)');
  const [purpose, setPurpose] = useState<'Board Exam' | 'Employment' | 'Transfer' | 'Graduate School' | 'Personal Copy'>('Employment');
  const [copies, setCopies] = useState(1);
  const [isRush, setIsRush] = useState(false);
  const [isGenerated, setIsGenerated] = useState(!!initialStudentId);

  // Live search autocomplete
  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    return students.filter(s => 
      `${s.firstName} ${s.lastName} ${s.id}`.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);

  // Handle student change
  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    setSearchQuery('');
    setIsGenerated(false);
  };

  // Group grades by semester for structured transcript view
  const groupedGrades = useMemo<Record<string, Grade[]>>(() => {
    if (!selectedStudent) return {};
    const studentGrades = grades.filter(g => g.studentId === selectedStudent.id);
    
    const groups: Record<string, Grade[]> = {};
    studentGrades.forEach(g => {
      if (!groups[g.semester]) {
        groups[g.semester] = [];
      }
      groups[g.semester].push(g);
    });
    return groups;
  }, [grades, selectedStudent]);

  // Compute fee dynamically
  const baseFee = transcriptType === 'Official Transcript of Records (TOR)' ? 150 : transcriptType === 'Authenticated Copy' ? 100 : 50;
  const totalFee = (baseFee * copies) + (isRush ? 150 : 0);

  // Generate transcript Action
  const handleGenerateTranscript = () => {
    if (!selectedStudent) return;
    
    const newRequest: TranscriptRequest = {
      id: `TRQ-2026-${Date.now().toString().slice(-4)}`,
      studentId: selectedStudent.id,
      studentName: `${selectedStudent.firstName} ${selectedStudent.lastName}`,
      type: transcriptType,
      purpose: purpose,
      copies: copies,
      isRush: isRush,
      status: 'Ready for Pickup', // Processed instantly for convenience
      timestamp: new Date().toLocaleString()
    };

    onAddTranscriptRequest(newRequest);
    onAddActivityLog(`Transcript generated for ${selectedStudent.firstName} ${selectedStudent.lastName} (${transcriptType})`);
    setIsGenerated(true);
  };

  // Printable CSS / JS triggers
  const handlePrint = () => {
    window.print();
  };

  // Download transcript as static HTML file
  const handleDownloadHtml = () => {
    if (!selectedStudent) return;
    
    const element = document.getElementById('printable-transcript-area');
    if (!element) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Transcript - ${selectedStudent.firstName} ${selectedStudent.lastName}</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Merriweather:wght@400;700;900&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Inter', sans-serif; background-color: #ffffff; color: #000; padding: 40px; margin: 0; }
          h1, h2, h3 { font-family: 'Merriweather', serif; text-align: center; margin: 5px 0; }
          .title { font-weight: 900; letter-spacing: 1px; color: #1E3A5F; }
          .sub-title { font-size: 11px; text-transform: uppercase; color: #C8973A; font-weight: bold; margin-bottom: 20px; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 25px; border-bottom: 2px solid #1E3A5F; padding-bottom: 15px; }
          .meta-item { font-size: 12px; line-height: 1.6; }
          .meta-label { font-weight: bold; color: #555; }
          .sem-title { font-family: 'Merriweather', serif; font-size: 13px; font-weight: bold; color: #1E3A5F; border-bottom: 1px solid #C8973A; padding-bottom: 3px; margin: 20px 0 10px 0; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 20px; }
          th { background: #f8fafc; font-weight: bold; text-align: left; padding: 6px; border-bottom: 1px solid #ddd; }
          td { padding: 6px; border-bottom: 1px solid #f1f5f9; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .double-line { border-top: 3px double #1E3A5F; margin: 20px 0; }
          .footer-grid { display: flex; justify-content: space-between; margin-top: 40px; font-size: 12px; }
          .registrar-sign { border-top: 1px solid #000; width: 220px; text-align: center; padding-top: 5px; margin-top: 30px; }
          .watermark { position: absolute; top: 35%; left: 35%; width: 250px; height: 250px; opacity: 0.05; z-index: -1; }
        </style>
      </head>
      <body>
        <div style="position: relative;">
          ${element.innerHTML}
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Transcript_${selectedStudent.id}_${selectedStudent.lastName}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Calculations for GPAs inside semestral preview blocks
  const calculateSemesterGPA = (semesterGrades: Grade[]) => {
    let weightedSum = 0;
    let totalUnits = 0;
    semesterGrades.forEach(g => {
      const course = courses.find(c => c.code === g.courseCode);
      const units = course ? course.units : 3;
      let score4 = 0;
      const eq = typeof g.equivalent === 'string' ? parseFloat(g.equivalent) : g.equivalent;
      
      if (eq === 1.0) score4 = 4.0;
      else if (eq === 1.25) score4 = 3.75;
      else if (eq === 1.5) score4 = 3.5;
      else if (eq === 1.75) score4 = 3.25;
      else if (eq === 2.0) score4 = 3.0;
      else if (eq === 2.25) score4 = 2.75;
      else if (eq === 2.5) score4 = 2.5;
      else if (eq === 2.75) score4 = 2.25;
      else if (eq === 3.0) score4 = 2.0;
      
      weightedSum += (score4 * units);
      totalUnits += units;
    });
    return totalUnits > 0 ? (weightedSum / totalUnits).toFixed(2) : '0.00';
  };

  return (
    <div className="space-y-6 font-sans print:m-0 print:p-0">
      
      {/* Search and Request Form Panel (Hidden on Print) */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-6 no-print">
        <div className="pb-3 border-b border-slate-100">
          <h2 className="text-base font-serif font-bold text-primary">Academic Transcript Generation Engine</h2>
          <p className="text-xs text-slate-500">Query student indices, select dispatch rules, and render double-ruled certified transcripts</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Col 1: Search & Select */}
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Search Student dossier</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input 
                  type="text"
                  placeholder="ID Number or Surname..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              {searchResults.length > 0 && (
                <div className="bg-white border border-slate-200 rounded shadow-sm max-h-36 overflow-y-auto mt-1 divide-y divide-slate-100 z-20 relative">
                  {searchResults.map(student => (
                    <button
                      key={student.id}
                      onClick={() => handleSelectStudent(student)}
                      className="w-full text-left p-2.5 hover:bg-slate-50 text-xs flex justify-between items-center cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800">{student.lastName}, {student.firstName}</span>
                      <span className="font-mono text-primary font-bold">{student.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedStudent ? (
              <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-[9px] bg-primary text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Active Target</span>
                  <button 
                    onClick={() => { setSelectedStudent(null); setIsGenerated(false); }}
                    className="text-slate-400 hover:text-slate-600 font-bold text-xs"
                  >
                    Clear
                  </button>
                </div>
                <div className="space-y-0.5 text-xs">
                  <p className="font-serif font-bold text-primary text-sm">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                  <p className="text-slate-500 font-mono font-bold">{selectedStudent.id}</p>
                  <p className="text-slate-600 font-medium">{selectedStudent.program}</p>
                  <p className="text-slate-400 font-semibold text-[10px]">CGPA: {selectedStudent.gpa.toFixed(2)} • YEAR: {selectedStudent.yearLevel}</p>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center border border-dashed border-slate-200 text-slate-400 text-xs rounded bg-slate-50">
                Please search and select a student to load database values.
              </div>
            )}
          </div>

          {/* Col 2: Transcript parameters */}
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Transcript Copy Type</label>
              <select
                value={transcriptType}
                onChange={(e) => setTranscriptType(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
              >
                <option value="Official Transcript of Records (TOR)">Official Transcript (TOR)</option>
                <option value="Unofficial Transcript">Unofficial / Evaluation Copy</option>
                <option value="Authenticated Copy">Certified Authenticated Copy</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Intended Purpose</label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
              >
                <option value="Employment">Employment Clearance</option>
                <option value="Board Exam">Board Exam Application</option>
                <option value="Transfer">Transfer of School</option>
                <option value="Graduate School">Graduate Studies</option>
                <option value="Personal Copy">Personal Records Archive</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">No. of Copies</label>
                <input 
                  type="number" 
                  min={1} 
                  max={10} 
                  value={copies}
                  onChange={(e) => setCopies(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded font-mono text-xs focus:outline-none"
                />
              </div>
              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer h-8 select-none">
                  <input 
                    type="checkbox" 
                    checked={isRush}
                    onChange={(e) => setIsRush(e.target.checked)}
                    className="rounded text-primary border-slate-300 focus:ring-primary h-4 w-4 cursor-pointer"
                  />
                  <span className="font-semibold text-danger flex items-center gap-0.5">
                    <Sparkles className="w-3 h-3 text-secondary" />
                    Rush Processing
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Col 3: Fee Breakdowns & Submit */}
          <div className="bg-slate-50 p-4 rounded border border-slate-200 flex flex-col justify-between">
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Accounting Billing summary</h4>
              
              <div className="space-y-1 text-xs font-medium text-slate-600">
                <div className="flex justify-between">
                  <span>Base Transcript Rate:</span>
                  <span>₱{baseFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Multiplier (x{copies} copies):</span>
                  <span>₱{(baseFee * copies).toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span>Express Surcharge (Rush):</span>
                  <span>₱{(isRush ? 150 : 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-primary font-bold text-sm pt-1">
                  <span>Authorized Fee Total:</span>
                  <span className="font-mono text-secondary">₱{totalFee.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerateTranscript}
              disabled={!selectedStudent}
              className="w-full mt-4 py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded transition shadow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Generate Printable Transcript Document
            </button>
          </div>

        </div>
      </div>

      {/* Transcript Preview Panel */}
      {isGenerated && selectedStudent && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-lg p-8 relative print:border-none print:shadow-none print:p-0">
          
          {/* Control Bar (Hidden on Print) */}
          <div className="flex justify-between items-center mb-6 no-print border-b border-slate-100 pb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Certified Draft Transcript Preview</span>
            <div className="flex gap-2">
              <button 
                onClick={handleDownloadHtml}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded text-xs font-bold shadow-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Standalone HTML</span>
              </button>
              <button 
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-slate-800 text-white rounded text-xs font-serif font-bold shadow cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-secondary" />
                <span>Download Certified PDF / Print</span>
              </button>
            </div>
          </div>

          {/* PRINTABLE TRANSCRIPT WRAPPER */}
          <div id="printable-transcript-area" className="relative p-6 max-w-4xl mx-auto border-4 border-double border-primary bg-white print:border-none print:p-0">
            
            {/* Visual Background Stamp */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
              <Settings className="w-96 h-96 text-primary animate-spin-slow" />
            </div>

            {/* University Crest Header details */}
            <div className="flex flex-col items-center text-center space-y-1 relative z-10">
              <h2 className="text-2xl font-serif font-extrabold tracking-tight text-primary uppercase">Greenfield University</h2>
              <p className="text-[10px] tracking-widest font-bold text-secondary uppercase">Office of the University Registrar</p>
              <p className="text-xs text-slate-500">Main Campus, Greenfield City, Philippines 4000</p>
              <div className="w-full border-t border-slate-300 mt-2" />
              <div className="w-full border-t border-double border-primary mt-0.5" />
              <h3 className="text-sm font-serif font-bold tracking-widest text-primary uppercase mt-4">OFFICIAL TRANSCRIPT OF RECORDS</h3>
              <p className="text-[10px] font-mono text-slate-400">DRAFT AUTHENTICATION DOCUMENT</p>
            </div>

            {/* Student metadata */}
            <div className="grid grid-cols-2 gap-y-2 gap-x-6 text-xs mt-6 border-b-2 border-primary pb-4 font-sans relative z-10">
              <div>
                <span className="font-bold text-slate-500 uppercase text-[10px]">Student Full Name:</span>
                <p className="font-bold text-sm text-primary uppercase">{selectedStudent.lastName}, {selectedStudent.firstName} {selectedStudent.middleName}</p>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase text-[10px]">Student ID Identifier:</span>
                <p className="font-bold font-mono text-slate-900">{selectedStudent.id}</p>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase text-[10px]">Registered Degree Program:</span>
                <p className="font-semibold text-slate-800">{selectedStudent.program}</p>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase text-[10px]">Scholarship Plan:</span>
                <p className="font-semibold text-slate-700">{selectedStudent.scholarshipStatus}</p>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase text-[10px]">Birthdate:</span>
                <p className="font-semibold text-slate-700">{selectedStudent.dob}</p>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase text-[10px]">Transcript Purpose:</span>
                <p className="font-semibold text-slate-700 uppercase tracking-wider">{purpose}</p>
              </div>
            </div>

            {/* GRADES BY SEMESTER LISTINGS */}
            <div className="mt-6 space-y-6 relative z-10">
              {Object.keys(groupedGrades).length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs bg-slate-50 border border-slate-200">
                  This student dossier has no formal academic grade entries recorded on file yet.
                </div>
              ) : (
                Object.entries(groupedGrades).map(([sem, rawGrades]) => {
                  const semGrades = rawGrades as Grade[];
                  return (
                    <div key={sem} className="space-y-2">
                      <h4 className="font-serif text-xs font-extrabold text-primary border-b border-secondary pb-1 uppercase tracking-wider">
                        {sem}
                      </h4>
                      
                      <table className="w-full text-left text-[11px] font-sans border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                            <th className="p-1.5 w-24">Subject Code</th>
                            <th className="p-1.5">Description Title</th>
                            <th className="p-1.5 text-center w-12">Credits</th>
                            <th className="p-1.5 text-center w-16">Grade Ave.</th>
                            <th className="p-1.5 text-center w-16">Equivalent</th>
                            <th className="p-1.5 text-right w-16">Remarks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono">
                          {semGrades.map(g => {
                            const matchCourse = courses.find(c => c.code === g.courseCode);
                            return (
                              <tr key={g.courseCode}>
                                <td className="p-1.5 font-bold text-primary">{g.courseCode}</td>
                                <td className="p-1.5 font-sans font-medium text-slate-700">{matchCourse ? matchCourse.title : 'General Academic Requirement'}</td>
                                <td className="p-1.5 text-center font-sans">{matchCourse ? matchCourse.units : 3}</td>
                                <td className="p-1.5 text-center text-slate-500">{g.computedFinal}%</td>
                                <td className="p-1.5 text-center text-primary font-bold">{g.equivalent}</td>
                                <td className="p-1.5 text-right font-sans">
                                  <span className="font-bold text-[10px] text-success uppercase">{g.remarks}</span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>

                      <div className="flex justify-end text-[10px] font-sans text-slate-500 bg-slate-50 p-1 rounded pr-2">
                        <span className="font-bold text-primary uppercase">Semester Weighted GPA:</span>
                        <span className="font-mono font-extrabold ml-1.5 text-slate-800">{calculateSemesterGPA(semGrades)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* GPA Summary and Latin Honors designation */}
            <div className="mt-8 border-t border-double border-primary pt-4 grid grid-cols-2 gap-6 text-xs font-sans relative z-10">
              <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold uppercase tracking-wider text-[10px] text-slate-500">Dossier Evaluation Metrics</p>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-600">Calculated Cumulative GPA:</span>
                  <span className="font-mono font-bold text-primary">{selectedStudent.gpa.toFixed(2)} / 4.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-600">Total Units Earned:</span>
                  <span className="font-mono font-bold text-primary">{selectedStudent.unitsEarned} Units</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-600">Dossier Status:</span>
                  <span className="font-bold text-slate-700 uppercase">{selectedStudent.status}</span>
                </div>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200 flex flex-col justify-center">
                <p className="font-bold uppercase tracking-wider text-[10px] text-slate-500">Graduation Honors Candidate</p>
                <p className="text-lg font-serif font-extrabold text-secondary">
                  {selectedStudent.gpa >= 3.9 ? 'SUMMA CUM LAUDE' : 
                   selectedStudent.gpa >= 3.7 ? 'MAGNA CUM LAUDE' : 
                   selectedStudent.gpa >= 3.5 ? 'CUM LAUDE' : 'GOOD STANDING STATUS'}
                </p>
              </div>
            </div>

            {/* Signatures & Certification stamps */}
            <div className="mt-12 pt-8 flex justify-between items-end text-xs font-sans relative z-10">
              <div>
                <p className="text-[10px] text-slate-400">Date Issued:</p>
                <p className="font-semibold text-slate-800">{new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>

              <div className="text-center space-y-1">
                <div className="w-48 border-t border-slate-500 mt-6" />
                <p className="font-bold text-primary uppercase">Prof. Elena Martinez</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">University Registrar Office</p>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
