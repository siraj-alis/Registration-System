/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Shield, Users, BookOpen, FileText, 
  Award, Layers, ClipboardList, LogOut, Menu, Clock
} from 'lucide-react';

// Data and Initial States
import { 
  INITIAL_STUDENTS, 
  INITIAL_COURSES, 
  INITIAL_GRADES, 
  INITIAL_TRANSCRIPT_REQUESTS, 
  INITIAL_DIPLOMA_APPLICATIONS, 
  INITIAL_ENROLLMENT_RECORDS, 
  INITIAL_ACTIVITY_LOGS, 
  INITIAL_NOTIFICATIONS,
  INITIAL_OVERRIDE_LOGS
} from './data';
import { 
  Student, 
  Course, 
  Grade, 
  TranscriptRequest, 
  DiplomaApplication, 
  EnrollmentRecord, 
  ActivityLog, 
  GradeOverrideLog 
} from './types';

// Core Components
import LoginScreen from './components/LoginScreen';
import AdminDashboard from './components/AdminDashboard';
import StudentManagement from './components/StudentManagement';
import GradeManagement from './components/GradeManagement';
import TranscriptGenerator from './components/TranscriptGenerator';
import DiplomaGenerator from './components/DiplomaGenerator';
import CourseManagement from './components/CourseManagement';
import EnrollmentManagement from './components/EnrollmentManagement';
import ReportsAnalytics from './components/ReportsAnalytics';
import StudentPortal from './components/StudentPortal';

export default function App() {
  // Session Authentication
  const [currentUserRole, setCurrentUserRole] = useState<'admin' | 'faculty' | 'dean' | 'student' | null>(null);
  const [loggedInStudent, setLoggedInStudent] = useState<Student | null>(null);

  // Core Database States
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [grades, setGrades] = useState<Grade[]>(INITIAL_GRADES);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>(INITIAL_ENROLLMENT_RECORDS);
  const [transcriptRequests, setTranscriptRequests] = useState<TranscriptRequest[]>(INITIAL_TRANSCRIPT_REQUESTS);
  const [diplomaApplications, setDiplomaApplications] = useState<DiplomaApplication[]>(INITIAL_DIPLOMA_APPLICATIONS);
  const [overrideLogs, setOverrideLogs] = useState<GradeOverrideLog[]>(INITIAL_OVERRIDE_LOGS);
  
  // Auxiliary States
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(INITIAL_ACTIVITY_LOGS);
  const [notifications] = useState(INITIAL_NOTIFICATIONS);

  // Active Menu / Navigation Tabs
  const [activeMenu, setActiveMenu] = useState<string>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Real-time live clock trigger
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Set initial active menu tabs according to role when logging in
  useEffect(() => {
    if (currentUserRole === 'student') {
      setActiveMenu('portal-dashboard');
    } else if (currentUserRole === 'faculty') {
      setActiveMenu('grades');
    } else {
      setActiveMenu('dashboard');
    }
  }, [currentUserRole]);

  // Handle Login Callbacks
  const handleLogin = (username: string, role: 'Admin' | 'Student' | 'Faculty' | 'Dean') => {
    if (role === 'Student') {
      // Find matching student by ID, or fallback to first student (Maria Santos) for convenience
      const match = students.find(s => s.id === username) || students[0];
      setLoggedInStudent(match);
      setCurrentUserRole('student');
    } else {
      setCurrentUserRole(role.toLowerCase() as any);
    }
  };

  const handleSignOut = () => {
    setCurrentUserRole(null);
    setLoggedInStudent(null);
  };

  // --- STATE HANDLERS / CALLBACKS ---
  const handleAddStudent = (student: Student) => {
    setStudents(prev => [student, ...prev]);
  };

  const handleUpdateStudent = (updated: Student) => {
    setStudents(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  const handleAddCourse = (course: Course) => {
    setCourses(prev => [course, ...prev]);
  };

  const handleUpdateCourse = (updated: Course) => {
    setCourses(prev => prev.map(c => c.code === updated.code ? updated : c));
  };

  const handleDeleteCourse = (code: string) => {
    setCourses(prev => prev.filter(c => c.code !== code));
  };

  const handleSaveGrades = (newGrades: Grade[]) => {
    setGrades(prev => {
      const updated = [...prev];
      newGrades.forEach(newG => {
        const idx = updated.findIndex(g => g.studentId === newG.studentId && g.courseCode === newG.courseCode);
        if (idx !== -1) {
          updated[idx] = newG;
        } else {
          updated.push(newG);
        }
      });
      return updated;
    });
  };

  const handleAddOverrideLog = (log: GradeOverrideLog) => {
    setOverrideLogs(prev => [log, ...prev]);
  };

  const handleAddEnrollment = (rec: EnrollmentRecord) => {
    setEnrollments(prev => [rec, ...prev]);
  };

  const handleUpdateEnrollmentStatus = (studentId: string, courseCode: string, status: 'Enrolled' | 'Dropped' | 'Waitlisted' | 'LOA') => {
    setEnrollments(prev => prev.map(e => (e.studentId === studentId && e.courseCode === courseCode) ? { ...e, status } : e));
  };

  const handleAddTranscriptRequest = (req: TranscriptRequest) => {
    setTranscriptRequests(prev => [req, ...prev]);
  };

  const handleAddDiplomaApplication = (app: DiplomaApplication) => {
    setDiplomaApplications(prev => [app, ...prev]);
  };

  const handleAddActivityLog = (text: string) => {
    const timeStr = new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    const newLog: ActivityLog = {
      id: `ACT-${Date.now().toString().slice(-4)}`,
      text,
      timestamp: timeStr
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  // Pre-fill student for transcript generator link click
  const [transcriptStudentId, setTranscriptStudentId] = useState('');
  const handleNavigateToTranscript = (studentId: string) => {
    setTranscriptStudentId(studentId);
    setActiveMenu('transcripts');
  };

  // Pre-fill student for diploma generator link click
  const [diplomaStudentId, setDiplomaStudentId] = useState('');
  const handleNavigateToDiploma = (studentId: string) => {
    setDiplomaStudentId(studentId);
    setActiveMenu('diplomas');
  };

  // If not authenticated, render Login view
  if (!currentUserRole) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex font-sans text-slate-800 print:bg-white print:p-0">
      
      {/* SIDEBAR NAVIGATION (Hidden on Print) */}
      <aside 
        className={`bg-[#1E3A5F] text-white flex flex-col justify-between transition-all duration-300 relative no-print shrink-0 ${
          isSidebarCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="space-y-6">
          
          {/* Header Title / Crest */}
          <div className="p-4 border-b border-white/10 flex items-center gap-3">
            <div className="w-8 h-10 bg-white rounded-b-full flex items-center justify-center border border-secondary text-primary font-bold">
              <Shield className="w-5 h-5 text-secondary" strokeWidth={1.5} />
            </div>
            {!isSidebarCollapsed && (
              <div className="leading-tight">
                <h1 className="font-serif font-extrabold text-sm tracking-wide text-white uppercase">Greenfield U.</h1>
                <p className="text-[10px] text-secondary font-bold uppercase tracking-widest">Office of Registrar</p>
              </div>
            )}
          </div>

          {/* Navigation Items (Role filtered) */}
          <nav className="px-3 space-y-1">
            
            {/* Student specific menu */}
            {currentUserRole === 'student' && (
              <button
                onClick={() => setActiveMenu('portal-dashboard')}
                className={`w-full py-2.5 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeMenu === 'portal-dashboard' ? 'bg-[#C8973A] text-white' : 'hover:bg-white/10 text-slate-200'
                }`}
              >
                <Users className="w-4 h-4" />
                {!isSidebarCollapsed && <span>My Student Portal</span>}
              </button>
            )}

            {/* Admin and Dean menu items */}
            {(currentUserRole === 'admin' || currentUserRole === 'dean') && (
              <button
                onClick={() => setActiveMenu('dashboard')}
                className={`w-full py-2.5 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeMenu === 'dashboard' ? 'bg-[#C8973A] text-white' : 'hover:bg-white/10 text-slate-200'
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                {!isSidebarCollapsed && <span>Dashboard Overview</span>}
              </button>
            )}

            {(currentUserRole === 'admin') && (
              <button
                onClick={() => setActiveMenu('students')}
                className={`w-full py-2.5 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeMenu === 'students' ? 'bg-[#C8973A] text-white' : 'hover:bg-white/10 text-slate-200'
                }`}
              >
                <Users className="w-4 h-4" />
                {!isSidebarCollapsed && <span>Student Registry</span>}
              </button>
            )}

            {(currentUserRole === 'admin' || currentUserRole === 'faculty' || currentUserRole === 'dean') && (
              <button
                onClick={() => setActiveMenu('grades')}
                className={`w-full py-2.5 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeMenu === 'grades' ? 'bg-[#C8973A] text-white' : 'hover:bg-white/10 text-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                {!isSidebarCollapsed && <span>Syllabus Grade Book</span>}
              </button>
            )}

            {(currentUserRole === 'admin') && (
              <button
                onClick={() => setActiveMenu('transcripts')}
                className={`w-full py-2.5 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeMenu === 'transcripts' ? 'bg-[#C8973A] text-white' : 'hover:bg-white/10 text-slate-200'
                }`}
              >
                <FileText className="w-4 h-4" />
                {!isSidebarCollapsed && <span>Transcript Desk</span>}
              </button>
            )}

            {(currentUserRole === 'admin') && (
              <button
                onClick={() => setActiveMenu('diplomas')}
                className={`w-full py-2.5 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeMenu === 'diplomas' ? 'bg-[#C8973A] text-white' : 'hover:bg-white/10 text-slate-200'
                }`}
              >
                <Award className="w-4 h-4" />
                {!isSidebarCollapsed && <span>Diploma Registry</span>}
              </button>
            )}

            {(currentUserRole === 'admin') && (
              <button
                onClick={() => setActiveMenu('courses')}
                className={`w-full py-2.5 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeMenu === 'courses' ? 'bg-[#C8973A] text-white' : 'hover:bg-white/10 text-slate-200'
                }`}
              >
                <Layers className="w-4 h-4" />
                {!isSidebarCollapsed && <span>Course Catalog</span>}
              </button>
            )}

            {(currentUserRole === 'admin') && (
              <button
                onClick={() => setActiveMenu('enrollment')}
                className={`w-full py-2.5 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeMenu === 'enrollment' ? 'bg-[#C8973A] text-white' : 'hover:bg-white/10 text-slate-200'
                }`}
              >
                <Users className="w-4 h-4" strokeWidth={2} />
                {!isSidebarCollapsed && <span>Class Enrollments</span>}
              </button>
            )}

            {(currentUserRole === 'admin' || currentUserRole === 'dean') && (
              <button
                onClick={() => setActiveMenu('reports')}
                className={`w-full py-2.5 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeMenu === 'reports' ? 'bg-[#C8973A] text-white' : 'hover:bg-white/10 text-slate-200'
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                {!isSidebarCollapsed && <span>Audit & Reports</span>}
              </button>
            )}

          </nav>
        </div>

        {/* Footer info & Sign Out */}
        <div className="p-4 border-t border-white/10 space-y-4">
          <button
            onClick={handleSignOut}
            className="w-full py-2 px-3 rounded text-xs font-serif font-bold transition flex items-center gap-3 bg-red-500/20 hover:bg-red-500 text-red-200 hover:text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {!isSidebarCollapsed && <span>Sign Out Systems</span>}
          </button>

          {!isSidebarCollapsed && (
            <p className="text-[9px] text-slate-400 text-center leading-normal">
              GU Registrar System v2.6 <br /> Standalone Client Session
            </p>
          )}
        </div>

      </aside>

      {/* MAIN VIEW CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 print:p-0">
        
        {/* TOP BAR / NAVIGATION HEADER (Hidden on Print) */}
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center no-print shrink-0">
          
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1 hover:bg-slate-100 rounded text-slate-600 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Real-time details */}
          <div className="flex items-center gap-6">
            
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1 rounded">
              <Clock className="w-3.5 h-3.5 text-secondary animate-pulse" />
              <span className="font-mono">
                {currentTime.toLocaleTimeString()} UTC
              </span>
            </div>

            <div className="text-right text-xs">
              <span className="font-serif font-bold text-primary block leading-tight">
                {currentUserRole === 'student' && loggedInStudent 
                  ? `${loggedInStudent.firstName} ${loggedInStudent.lastName}`
                  : `Administrative ${currentUserRole?.toUpperCase()}`}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                {currentUserRole === 'student' ? 'Student Workspace' : 'University Registrar Staff'}
              </span>
            </div>

          </div>

        </header>

        {/* MAIN BODY SCROLL CONTAINER */}
        <div className="flex-1 p-6 overflow-y-auto print:p-0 print:overflow-visible">
          
          {/* Active View Selector */}
          {activeMenu === 'dashboard' && (currentUserRole === 'admin' || currentUserRole === 'dean') && (
            <AdminDashboard 
              students={students} 
              courses={courses} 
              transcriptRequests={transcriptRequests}
              activityLogs={activityLogs}
              onNavigate={setActiveMenu}
              onAddStudentClick={() => setActiveMenu('students')}
            />
          )}

          {activeMenu === 'students' && currentUserRole === 'admin' && (
            <StudentManagement 
              students={students} 
              grades={grades} 
              onAddStudent={handleAddStudent} 
              onUpdateStudent={handleUpdateStudent} 
              onDeleteStudent={handleDeleteStudent}
              onNavigateToTranscript={handleNavigateToTranscript}
              onNavigateToDiploma={handleNavigateToDiploma}
            />
          )}

          {activeMenu === 'grades' && (currentUserRole === 'admin' || currentUserRole === 'faculty' || currentUserRole === 'dean') && (
            <GradeManagement 
              students={students} 
              courses={courses} 
              grades={grades} 
              overrideLogs={overrideLogs}
              onSaveGrades={handleSaveGrades}
              onAddOverrideLog={handleAddOverrideLog}
              onAddActivityLog={handleAddActivityLog}
            />
          )}

          {activeMenu === 'transcripts' && currentUserRole === 'admin' && (
            <TranscriptGenerator 
              students={students} 
              courses={courses} 
              grades={grades} 
              onAddTranscriptRequest={handleAddTranscriptRequest}
              onAddActivityLog={handleAddActivityLog}
              initialStudentId={transcriptStudentId}
            />
          )}

          {activeMenu === 'diplomas' && currentUserRole === 'admin' && (
            <DiplomaGenerator 
              students={students} 
              onAddDiplomaApplication={handleAddDiplomaApplication}
              onAddActivityLog={handleAddActivityLog}
              initialStudentId={diplomaStudentId}
            />
          )}

          {activeMenu === 'courses' && currentUserRole === 'admin' && (
            <CourseManagement 
              courses={courses} 
              onAddCourse={handleAddCourse} 
              onUpdateCourse={handleUpdateCourse} 
              onDeleteCourse={handleDeleteCourse}
              onAddActivityLog={handleAddActivityLog}
            />
          )}

          {activeMenu === 'enrollment' && currentUserRole === 'admin' && (
            <EnrollmentManagement 
              students={students} 
              courses={courses} 
              grades={grades} 
              enrollments={enrollments}
              onAddEnrollment={handleAddEnrollment}
              onUpdateEnrollmentStatus={handleUpdateEnrollmentStatus}
              onAddActivityLog={handleAddActivityLog}
            />
          )}

          {activeMenu === 'reports' && (currentUserRole === 'admin' || currentUserRole === 'dean') && (
            <ReportsAnalytics 
              students={students} 
              courses={courses} 
              grades={grades} 
              enrollments={enrollments}
            />
          )}

          {activeMenu === 'portal-dashboard' && currentUserRole === 'student' && loggedInStudent && (
            <StudentPortal 
              student={loggedInStudent} 
              courses={courses} 
              grades={grades} 
              enrollments={enrollments}
              notifications={notifications}
              onApplyTranscript={handleAddTranscriptRequest}
              onApplyDiploma={handleAddDiplomaApplication}
              onAddActivityLog={handleAddActivityLog}
            />
          )}

        </div>

      </main>

    </div>
  );
}
