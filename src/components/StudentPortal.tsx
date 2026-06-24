/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  User, BookOpen, GraduationCap, Award, Bell, 
  MapPin, Phone, Mail, FileText, CheckCircle, Clock
} from 'lucide-react';
import { Student, Course, Grade, EnrollmentRecord, TranscriptRequest, DiplomaApplication, Notification } from '../types';

interface StudentPortalProps {
  student: Student;
  courses: Course[];
  grades: Grade[];
  enrollments: EnrollmentRecord[];
  notifications: Notification[];
  onApplyTranscript: (req: TranscriptRequest) => void;
  onApplyDiploma: (app: DiplomaApplication) => void;
  onAddActivityLog: (text: string) => void;
}

export default function StudentPortal({
  student,
  courses,
  grades,
  enrollments,
  notifications,
  onApplyTranscript,
  onApplyDiploma,
  onAddActivityLog
}: StudentPortalProps) {
  // Tabs: 'dashboard' | 'grades' | 'applications'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'grades' | 'applications'>('dashboard');

  // Filter student-specific data
  const studentGrades = useMemo(() => {
    return grades.filter(g => g.studentId === student.id);
  }, [grades, student.id]);

  const studentEnrollments = useMemo(() => {
    return enrollments.filter(e => e.studentId === student.id && e.status === 'Enrolled');
  }, [enrollments, student.id]);

  const studentNotifications = useMemo(() => {
    return notifications.filter(n => n.studentId === student.id);
  }, [notifications, student.id]);

  // GPA visual arc calculations
  // Semi-circle path parameters: radius 50, center 60 60
  // Stroke-dasharray of full circle is 2 * PI * r = 314.16
  // For semi-circle, we use half arc: 157
  const gpaPercent = student.gpa / 4.0;
  const strokeDashoffset = 157 - (gpaPercent * 157);

  // Apply Transcript Request
  const handleRequestTranscript = () => {
    const newRequest: TranscriptRequest = {
      id: `TRQ-2026-${Date.now().toString().slice(-4)}`,
      studentId: student.id,
      studentName: `${student.firstName} ${student.lastName}`,
      type: 'Official Transcript of Records (TOR)',
      purpose: 'Employment',
      copies: 1,
      isRush: false,
      status: 'Pending',
      timestamp: new Date().toLocaleString()
    };

    onApplyTranscript(newRequest);
    onAddActivityLog(`Transcript requested by student ${student.id} via Portal`);
    alert('Academic transcript application submitted to the Office of the Registrar!');
  };

  // Apply Diploma Application
  const handleRequestDiploma = () => {
    const newApp: DiplomaApplication = {
      id: `DPL-2026-${Date.now().toString().slice(-4)}`,
      studentId: student.id,
      studentName: `${student.firstName} ${student.lastName}`,
      degree: student.program.toUpperCase(),
      gradDate: '2026-06-15',
      ceremony: 'Regular Graduation',
      honors: student.gpa >= 3.9 ? 'Summa Cum Laude' : student.gpa >= 3.7 ? 'Magna Cum Laude' : student.gpa >= 3.5 ? 'Cum Laude' : 'None',
      presidentName: 'DR. JAMES WELLINGTON',
      registrarName: 'PROF. ELENA MARTINEZ',
      deanName: 'COLLEGE DEAN SIGNATURE',
      status: 'Pending',
      timestamp: new Date().toLocaleString()
    };

    onApplyDiploma(newApp);
    onAddActivityLog(`Diploma application submitted by student ${student.id} via Portal`);
    alert('Graduation diploma application submitted officially for academic review!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 font-sans">
      
      {/* LEFT PROFILE & NAV CARD */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Profile Card */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary border-4 border-secondary flex items-center justify-center text-white text-xl font-serif font-bold mx-auto">
            {student.firstName.charAt(0)}{student.lastName.charAt(0)}
          </div>
          
          <div>
            <h3 className="font-serif font-bold text-primary text-base leading-tight">
              {student.firstName} {student.lastName}
            </h3>
            <p className="text-[10px] text-slate-400 font-mono font-bold mt-1">ID: {student.id}</p>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">{student.program}</p>
          </div>

          <div className="pt-3 border-t border-slate-100 text-left text-xs space-y-2 text-slate-600">
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span className="truncate">{student.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{student.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span className="truncate">{student.address}</span>
            </div>
          </div>
        </div>

        {/* Sidebar Nav Buttons */}
        <div className="bg-white border border-slate-200 rounded-lg p-2 shadow-sm flex flex-row lg:flex-col gap-1.5">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 py-2 px-3 text-xs font-serif font-bold rounded text-left transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'dashboard' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Portal Overview</span>
          </button>
          <button
            onClick={() => setActiveTab('grades')}
            className={`flex-1 py-2 px-3 text-xs font-serif font-bold rounded text-left transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'grades' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Academic Grades</span>
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`flex-1 py-2 px-3 text-xs font-serif font-bold rounded text-left transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'applications' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Certificates & Request</span>
          </button>
        </div>

      </div>

      {/* RIGHT MAIN DETAILS PANEL */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* TAB 1: PORTAL DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* GPA visual Gauge row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Visual SVG Progress Arc */}
              <div className="bg-white p-5 border border-slate-200 rounded-lg shadow-sm flex flex-col items-center justify-center space-y-2 md:col-span-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Academic CGPA Standing</p>
                
                <div className="relative w-36 h-20 flex items-center justify-center overflow-hidden">
                  <svg className="absolute top-0 w-32 h-32" viewBox="0 0 120 120">
                    {/* Background Arc */}
                    <path 
                      className="text-slate-100" 
                      strokeWidth="10" 
                      stroke="currentColor" 
                      fill="none" 
                      strokeLinecap="round"
                      d="M 20 80 A 45 45 0 0 1 100 80"
                    />
                    {/* Foreground Colored Arc */}
                    <path 
                      className="text-secondary" 
                      strokeWidth="10" 
                      strokeDasharray="157"
                      strokeDashoffset={strokeDashoffset}
                      stroke="currentColor" 
                      fill="none" 
                      strokeLinecap="round"
                      d="M 20 80 A 45 45 0 0 1 100 80"
                    />
                  </svg>
                  <div className="absolute bottom-1 text-center space-y-0.5">
                    <span className="text-2xl font-serif font-bold text-primary">{student.gpa.toFixed(2)}</span>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">out of 4.0 scale</p>
                  </div>
                </div>

                <p className="text-[10px] font-bold text-secondary uppercase tracking-widest text-center">
                  {student.gpa >= 3.5 ? '★ Honor Candidate ★' : 'Good Academic Standing'}
                </p>
              </div>

              {/* Units earned progress */}
              <div className="bg-white p-5 border border-slate-200 rounded-lg shadow-sm flex flex-col justify-between md:col-span-1">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Completed Units Progress</p>
                  <h3 className="text-2xl font-serif font-bold text-primary">{student.unitsEarned} / 124</h3>
                  <p className="text-[9px] text-slate-400 font-semibold uppercase">Degree Requirement Units</p>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-primary h-full rounded-full" 
                      style={{ width: `${(student.unitsEarned / 124) * 100}%` }}
                    />
                  </div>
                  <p className="text-right text-[9px] text-slate-400 font-bold">
                    {((student.unitsEarned / 124) * 100).toFixed(0)}% Completed
                  </p>
                </div>
              </div>

              {/* Quick info cards */}
              <div className="bg-white p-5 border border-slate-200 rounded-lg shadow-sm flex flex-col justify-between md:col-span-1">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Enrollment Terms</p>
                  <h3 className="text-base font-serif font-bold text-primary uppercase">2nd Sem 2025–2026</h3>
                  <p className="text-[10px] text-green-600 font-bold flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Officially Enrolled</span>
                  </p>
                </div>

                <p className="text-[9px] text-slate-400 leading-normal">
                  Schedules managed under Greenfield Registrar Academic Guidelines.
                </p>
              </div>

            </div>

            {/* Current Enrollment Table */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 space-y-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-1 border-b border-slate-100">
                Current Semester Registered Courses
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-slate-500 font-bold border-b border-slate-200">
                      <th className="py-2 w-28">Subject Code</th>
                      <th className="py-2">Course Description Title</th>
                      <th className="py-2 text-center">Academic Units</th>
                      <th className="py-2 text-right">Instructor Assigned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-sans">
                    {studentEnrollments.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-4 text-center text-slate-400 italic">
                          No active course enrollments mapped on class roster.
                        </td>
                      </tr>
                    ) : (
                      studentEnrollments.map(rec => {
                        const course = courses.find(c => c.code === rec.courseCode);
                        return (
                          <tr key={rec.courseCode}>
                            <td className="py-2.5 font-mono font-bold text-primary">{rec.courseCode}</td>
                            <td className="py-2.5 font-semibold text-slate-700">{course ? course.title : 'General Module'}</td>
                            <td className="py-2.5 text-center font-bold font-mono">{course ? course.units : 3}</td>
                            <td className="py-2.5 text-right font-semibold italic text-slate-500">{course ? course.facultyAssigned : 'Staff'}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Student Notifications panel */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 space-y-3">
              <div className="flex justify-between items-center pb-1 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Personal Academic Alerts
                </h4>
                <Bell className="w-4 h-4 text-secondary" />
              </div>

              <div className="divide-y divide-slate-100 space-y-2">
                {studentNotifications.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center">No active notifications on file.</p>
                ) : (
                  studentNotifications.map(ntf => (
                    <div key={ntf.id} className="py-2 flex items-start gap-2.5 text-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 flex-shrink-0" />
                      <div className="flex-1 space-y-0.5">
                        <p className="text-slate-700 font-medium">{ntf.text}</p>
                        <p className="text-[9px] text-slate-400 font-mono">{ntf.timestamp}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: GRADES VIEW */}
        {activeTab === 'grades' && (
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-serif font-bold text-primary pb-2 border-b border-slate-100">
              Official Academic Grade Book
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <th className="p-3 w-28">Subject Code</th>
                    <th className="p-3">Course Description Title</th>
                    <th className="p-3 text-center">Semester Term</th>
                    <th className="p-3 text-center">Units</th>
                    <th className="p-3 text-center">Score Grade</th>
                    <th className="p-3 text-center">Equivalent</th>
                    <th className="p-3 text-right">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {studentGrades.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 font-sans italic">
                        No final academic transcript grade sheets recorded on database yet.
                      </td>
                    </tr>
                  ) : (
                    studentGrades.map(g => {
                      const course = courses.find(c => c.code === g.courseCode);
                      return (
                        <tr key={g.courseCode} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 font-bold text-primary">{g.courseCode}</td>
                          <td className="p-3 font-sans font-semibold text-slate-800">{course ? course.title : 'General Module'}</td>
                          <td className="p-3 text-center font-sans font-semibold text-slate-500">{g.semester}</td>
                          <td className="p-3 text-center font-bold">{course ? course.units : 3}</td>
                          <td className="p-3 text-center">{g.computedFinal}%</td>
                          <td className="p-3 text-center font-bold text-primary text-sm">{g.equivalent}</td>
                          <td className="p-3 text-right font-sans">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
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
        )}

        {/* TAB 3: APPLICATIONS & REQUESTS */}
        {activeTab === 'applications' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Transcript request */}
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="p-3 bg-slate-50 rounded-lg text-primary w-12 flex items-center justify-center border border-slate-200">
                  <FileText className="w-6 h-6 text-secondary" />
                </div>
                <h4 className="text-base font-serif font-bold text-primary">Request Transcript of Records (TOR)</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Apply for an official academic copy of your complete university registrar record. Standard processing SLA is 3 to 5 business days.
                </p>
              </div>

              <button
                onClick={handleRequestTranscript}
                className="w-full py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded shadow transition cursor-pointer"
              >
                File Official Request
              </button>
            </div>

            {/* Diploma application */}
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="p-3 bg-slate-50 rounded-lg text-primary w-12 flex items-center justify-center border border-slate-200">
                  <Award className="w-6 h-6 text-secondary" />
                </div>
                <h4 className="text-base font-serif font-bold text-primary">Apply for Graduation Diploma</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  File formal application for credential clearances. Your academic record will be evaluated against degree program requirements.
                </p>
              </div>

              <button
                onClick={handleRequestDiploma}
                disabled={student.yearLevel < 4 && student.status !== 'Graduated'}
                className="w-full py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded shadow transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {student.status === 'Graduated' || student.yearLevel === 4 ? 'Submit Diploma Clearance' : 'Locked — Requires 4th Yr'}
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
