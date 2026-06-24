/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Users, CheckCircle, ShieldAlert, Search, Plus, 
  Trash2, Filter, Settings, BookOpen, Clock, XCircle
} from 'lucide-react';
import { Student, Course, Grade, EnrollmentRecord } from '../types';

interface EnrollmentManagementProps {
  students: Student[];
  courses: Course[];
  grades: Grade[];
  enrollments: EnrollmentRecord[];
  onAddEnrollment: (rec: EnrollmentRecord) => void;
  onUpdateEnrollmentStatus: (studentId: string, courseCode: string, status: 'Enrolled' | 'Dropped' | 'Waitlisted' | 'LOA') => void;
  onAddActivityLog: (text: string) => void;
}

export default function EnrollmentManagement({
  students,
  courses,
  grades,
  enrollments,
  onAddEnrollment,
  onUpdateEnrollmentStatus,
  onAddActivityLog
}: EnrollmentManagementProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'roster' | 'register'>('roster');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSemester, setFilterSemester] = useState('2nd Sem 2025-2026');
  const [filterStatus, setFilterStatus] = useState('All');

  // Register Form State
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseCode, setSelectedCourseCode] = useState('');
  const [enrollmentSemester, setEnrollmentSemester] = useState('2nd Sem 2025-2026');
  
  // Real-time conflict validations state
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [validationSuccess, setValidationSuccess] = useState<string>('');

  const selectedStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId) || null;
  }, [students, selectedStudentId]);

  const selectedCourse = useMemo(() => {
    return courses.find(c => c.code === selectedCourseCode) || null;
  }, [courses, selectedCourseCode]);

  // Sync course selection options based on selected student's program and year level
  const recommendedCourses = useMemo(() => {
    if (!selectedStudent) return [];
    return courses.filter(c => c.program === selectedStudent.program);
  }, [courses, selectedStudent]);

  // Run real-time pre-requisite check
  React.useEffect(() => {
    if (!selectedStudent || !selectedCourse) {
      setValidationErrors([]);
      setValidationSuccess('');
      return;
    }

    const errors: string[] = [];
    const studentGrades = grades.filter(g => g.studentId === selectedStudent.id);

    // 1. Check if already enrolled in this course for this semester
    const isAlreadyEnrolled = enrollments.some(e => 
      e.studentId === selectedStudent.id && 
      e.courseCode === selectedCourse.code && 
      e.semester === enrollmentSemester &&
      e.status === 'Enrolled'
    );
    if (isAlreadyEnrolled) {
      errors.push(`Conflict: Student is already actively enrolled in ${selectedCourse.code} for ${enrollmentSemester}.`);
    }

    // 2. Check if student already passed this course historically
    const hasAlreadyPassed = studentGrades.some(g => 
      g.courseCode === selectedCourse.code && 
      g.remarks === 'Passed'
    );
    if (hasAlreadyPassed) {
      errors.push(`Conflict: Academic credit for ${selectedCourse.code} has already been earned and passed.`);
    }

    // 3. Prerequisite checking
    if (selectedCourse.prerequisites && selectedCourse.prerequisites.length > 0) {
      selectedCourse.prerequisites.forEach(prereqCode => {
        const prereqRecord = studentGrades.find(g => g.courseCode === prereqCode);
        
        if (!prereqRecord) {
          errors.push(`Missing Prerequisite: Student has no recorded mark for required course ${prereqCode}.`);
        } else if (prereqRecord.remarks !== 'Passed') {
          errors.push(`Prerequisite Failure: Required course ${prereqCode} is on file as ${prereqRecord.remarks} (${prereqRecord.equivalent}).`);
        }
      });
    }

    setValidationErrors(errors);
    if (errors.length === 0) {
      setValidationSuccess(`Syllabus Validated: Student meets all required academic criteria for ${selectedCourse.code}.`);
    } else {
      setValidationSuccess('');
    }

  }, [selectedStudent, selectedCourse, grades, enrollments, enrollmentSemester]);

  // Handle Register (Enroll) submission
  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !selectedCourse) {
      alert('Please select both a student and a course module.');
      return;
    }
    if (validationErrors.length > 0) {
      alert('Registration blocked due to prerequisite or enrollment conflicts.');
      return;
    }

    const newRecord: EnrollmentRecord = {
      studentId: selectedStudent.id,
      courseCode: selectedCourse.code,
      semester: enrollmentSemester,
      status: 'Enrolled',
      enrollmentDate: new Date().toISOString().split('T')[0]
    };

    onAddEnrollment(newRecord);
    onAddActivityLog(`Enrolled student ${selectedStudent.id} in ${selectedCourse.code}`);
    
    // reset selectors
    setSelectedCourseCode('');
    setSelectedStudentId('');
    alert('Student enrolled successfully!');
  };

  // Drop course action
  const handleDropCourse = (stuId: string, crsCode: string) => {
    if (confirm(`Authorize Official DROPPING of course ${crsCode} for Student ${stuId}? This will record a DRP status.`)) {
      onUpdateEnrollmentStatus(stuId, crsCode, 'Dropped');
      onAddActivityLog(`Authorized Dropped course: ${crsCode} for Student ${stuId}`);
    }
  };

  // Stats Breakdown Computations
  const stats = useMemo(() => {
    const total = enrollments.length;
    const active = enrollments.filter(e => e.status === 'Enrolled').length;
    const dropped = enrollments.filter(e => e.status === 'Dropped').length;
    const waitlisted = enrollments.filter(e => e.status === 'Waitlisted').length;
    return { total, active, dropped, waitlisted };
  }, [enrollments]);

  // Filtered list
  const filteredRoster = useMemo(() => {
    return enrollments.filter(e => {
      const student = students.find(s => s.id === e.studentId);
      const studentName = student ? `${student.firstName} ${student.lastName}` : '';
      
      const matchesSearch = 
        `${e.studentId} ${e.courseCode} ${studentName}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesSemester = e.semester === filterSemester;
      const matchesStatus = filterStatus === 'All' || e.status === filterStatus;

      return matchesSearch && matchesSemester && matchesStatus;
    });
  }, [enrollments, students, searchQuery, filterSemester, filterStatus]);

  return (
    <div className="space-y-6 font-sans">
      
      {/* Statistics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-5 border border-slate-200 rounded-lg shadow-sm">
        
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Registrations</p>
          <h3 className="text-xl font-serif font-bold text-primary">{stats.total} Records</h3>
          <p className="text-[9px] text-slate-400">All Semesters cumulative</p>
        </div>

        <div className="space-y-1 border-l border-slate-100 pl-4">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actively Enrolled</p>
          <h3 className="text-xl font-serif font-bold text-success">{stats.active} Students</h3>
          <p className="text-[9px] text-slate-400">Attending classes</p>
        </div>

        <div className="space-y-1 border-l border-slate-100 pl-4">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Dropped Modules</p>
          <h3 className="text-xl font-serif font-bold text-danger">{stats.dropped} Units</h3>
          <p className="text-[9px] text-slate-400">Officially withdrawn</p>
        </div>

        <div className="space-y-1 border-l border-slate-100 pl-4">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Waitlisted Students</p>
          <h3 className="text-xl font-serif font-bold text-amber-500">{stats.waitlisted} Candidates</h3>
          <p className="text-[9px] text-slate-400">Awaiting roster slots</p>
        </div>

      </div>

      {/* Tabs Menu */}
      <div className="bg-white border border-slate-200 rounded-lg p-1.5 flex gap-1.5 shadow-sm">
        <button
          onClick={() => setActiveTab('roster')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'roster' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Active Semester Enrollment List</span>
        </button>
        <button
          onClick={() => setActiveTab('register')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'register' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Register Course Enrollment</span>
        </button>
      </div>

      {/* VIEW 1: ACTIVE SEMESTER ROSTER */}
      {activeTab === 'roster' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 space-y-4">
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input 
                type="text"
                placeholder="Search Student ID or Subject Code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 font-bold cursor-pointer"
              >
                <option value="1st Sem 2024-2025">1st Sem 2024–2025</option>
                <option value="2nd Sem 2024-2025">2nd Sem 2024–2025</option>
                <option value="1st Sem 2025-2026">1st Sem 2025–2026</option>
                <option value="2nd Sem 2025-2026">2nd Sem 2025–2026</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 font-bold cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Enrolled">Enrolled</option>
                <option value="Dropped">Dropped</option>
                <option value="Waitlisted">Waitlisted</option>
                <option value="LOA">LOA</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <th className="p-3">Student dossier</th>
                  <th className="p-3 text-center">Course Code</th>
                  <th className="p-3">Course Description</th>
                  <th className="p-3 text-center">Semester Term</th>
                  <th className="p-3 text-center">Enrollment Date</th>
                  <th className="p-3 text-center">Badge Status</th>
                  <th className="p-3 text-right">Withdrawn Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRoster.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No matching student registration schedules on file.
                    </td>
                  </tr>
                ) : (
                  filteredRoster.map(rec => {
                    const student = students.find(s => s.id === rec.studentId);
                    const course = courses.find(c => c.code === rec.courseCode);
                    
                    return (
                      <tr key={`${rec.studentId}-${rec.courseCode}`} className="hover:bg-slate-50">
                        <td className="p-3">
                          <span className="font-bold text-slate-900 block">{student ? `${student.lastName}, ${student.firstName}` : 'Unknown Student'}</span>
                          <span className="text-[10px] font-mono text-slate-400 font-semibold block">{rec.studentId}</span>
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-primary">{rec.courseCode}</td>
                        <td className="p-3 font-medium text-slate-700">{course ? course.title : 'General Module'}</td>
                        <td className="p-3 text-center text-slate-500 font-semibold">{rec.semester}</td>
                        <td className="p-3 text-center font-mono text-slate-400">{rec.enrollmentDate}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            rec.status === 'Enrolled' 
                              ? 'bg-green-50 text-success border-green-200' 
                              : rec.status === 'Dropped' 
                              ? 'bg-red-50 text-danger border-red-200' 
                              : 'bg-amber-50 text-amber-600 border-amber-200'
                          }`}>
                            {rec.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          {rec.status === 'Enrolled' ? (
                            <button
                              onClick={() => handleDropCourse(rec.studentId, rec.courseCode)}
                              className="px-2 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-danger font-semibold text-[10px] rounded transition cursor-pointer"
                            >
                              Drop Subject
                            </button>
                          ) : (
                            <span className="text-slate-400 text-[10px] italic">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* VIEW 2: REGISTER SYSTEM (ADD ENROLLMENT) */}
      {activeTab === 'register' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 space-y-6">
          
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-base font-serif font-bold text-primary">Class Registration Wizard</h3>
            <p className="text-xs text-slate-500">Formulate course bookings, perform prerequisite evaluations, and update records</p>
          </div>

          <form onSubmit={handleEnrollSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Form Fields left */}
            <div className="md:col-span-2 space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Select Student dossier</label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs text-slate-800 cursor-pointer focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="">-- Choose Enrolling Student --</option>
                    {students.filter(s => s.status === 'Active').map(s => (
                      <option key={s.id} value={s.id}>{s.id} — {s.lastName}, {s.firstName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Academic Term Semester</label>
                  <select
                    value={enrollmentSemester}
                    onChange={(e) => setEnrollmentSemester(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs text-slate-800 cursor-pointer focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="2nd Sem 2025-2026">2nd Sem 2025–2026 (Active)</option>
                    <option value="Summer 2026">Summer Term 2026</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Select Course Subject Module</label>
                <select
                  disabled={!selectedStudentId}
                  value={selectedCourseCode}
                  onChange={(e) => setSelectedCourseCode(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs text-slate-800 disabled:opacity-50 cursor-pointer focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="">-- Choose Course syllabus --</option>
                  {recommendedCourses.map(c => (
                    <option key={c.code} value={c.code}>{c.code} — {c.title} ({c.units} Units)</option>
                  ))}
                </select>
                {!selectedStudentId && <p className="text-[10px] text-slate-400 mt-1">Please select student above to populate program course recommendations</p>}
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => { setSelectedStudentId(''); setSelectedCourseCode(''); }}
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Clear Fields
                </button>
                <button
                  type="submit"
                  disabled={validationErrors.length > 0 || !selectedStudentId || !selectedCourseCode}
                  className="px-5 py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded shadow transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Confirm Registration Booking
                </button>
              </div>

            </div>

            {/* Validation Panel Right */}
            <div className="md:col-span-1 space-y-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">System Syllabus validation Rules</h4>
              
              {!selectedStudentId || !selectedCourseCode ? (
                <div className="text-center text-slate-400 py-12 text-xs flex flex-col items-center justify-center space-y-2">
                  <Clock className="w-6 h-6 text-slate-300" />
                  <span>Awaiting parameters selection...</span>
                </div>
              ) : (
                <div className="space-y-3">
                  
                  {/* Student/Course Detail check */}
                  <div className="bg-white p-2.5 rounded border border-slate-200 space-y-1 text-xs">
                    <p className="font-bold text-[10px] text-slate-500 uppercase">Registered major</p>
                    <p className="font-semibold text-primary">{selectedStudent?.program}</p>
                    <p className="text-[10px] text-slate-400">Class: Year {selectedStudent?.yearLevel} / Section {selectedStudent?.section}</p>
                  </div>

                  <div className="bg-white p-2.5 rounded border border-slate-200 space-y-1 text-xs">
                    <p className="font-bold text-[10px] text-slate-500 uppercase">Syllabus Prerequisites</p>
                    <p className="font-semibold text-slate-700">
                      {selectedCourse?.prerequisites && selectedCourse.prerequisites.length > 0 
                        ? selectedCourse.prerequisites.join(', ') 
                        : 'None (Introductory Level)'}
                    </p>
                  </div>

                  {/* Conflict alerts */}
                  {validationErrors.length > 0 && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-600 space-y-1.5">
                      <div className="flex items-center gap-1 text-[10px] font-bold text-red-800 uppercase tracking-wider">
                        <ShieldAlert className="w-4 h-4 text-danger" />
                        <span>Enrollment Blocked</span>
                      </div>
                      {validationErrors.map((err, i) => (
                        <p key={i} className="leading-snug text-[11px]">• {err}</p>
                      ))}
                    </div>
                  )}

                  {validationSuccess && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded text-xs text-green-700 space-y-1.5">
                      <div className="flex items-center gap-1 text-[10px] font-bold text-green-800 uppercase tracking-wider">
                        <CheckCircle className="w-4 h-4 text-success" />
                        <span>Cleared for Enrollment</span>
                      </div>
                      <p className="leading-snug text-[11px]">{validationSuccess}</p>
                    </div>
                  )}

                </div>
              )}

            </div>

          </form>

        </div>
      )}

    </div>
  );
}
