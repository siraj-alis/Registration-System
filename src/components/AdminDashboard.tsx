/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, BookOpen, FileText, Award, ArrowUpRight, 
  Calendar, Bell, PlusCircle, Upload, Award as DiplomaIcon, FilePlus, ChevronRight
} from 'lucide-react';
import { Student, Course, ActivityLog, TranscriptRequest } from '../types';

interface AdminDashboardProps {
  students: Student[];
  courses: Course[];
  transcriptRequests: TranscriptRequest[];
  activityLogs: ActivityLog[];
  onNavigate: (moduleName: string) => void;
  onAddStudentClick: () => void;
}

export default function AdminDashboard({ 
  students, 
  courses, 
  transcriptRequests, 
  activityLogs, 
  onNavigate,
  onAddStudentClick
}: AdminDashboardProps) {
  // Count-up states for statistics
  const [studentCount, setStudentCount] = useState(0);
  const [courseCount, setCourseCount] = useState(0);
  const [pendingGrades, setPendingGrades] = useState(0);
  const [transcriptsCount, setTranscriptsCount] = useState(0);

  useEffect(() => {
    // Target stats
    const targetStudents = 2847; // Base count + our custom list size
    const targetCourses = courses.length;
    const targetPendingGrades = 38;
    const targetTranscripts = 156;

    // Run increments
    const duration = 1000; // 1 second animation
    const steps = 30;
    const stepTime = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setStudentCount(Math.min(targetStudents, Math.floor((targetStudents / steps) * step)));
      setCourseCount(Math.min(targetCourses, Math.floor((targetCourses / steps) * step)));
      setPendingGrades(Math.min(targetPendingGrades, Math.floor((targetPendingGrades / steps) * step)));
      setTranscriptsCount(Math.min(targetTranscripts, Math.floor((targetTranscripts / steps) * step)));

      if (step >= steps) {
        clearInterval(timer);
        // Set exact values at the end
        setStudentCount(targetStudents);
        setCourseCount(targetCourses);
        setPendingGrades(targetPendingGrades);
        setTranscriptsCount(targetTranscripts);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [courses.length]);

  // Dynamic GPA calculations from students state
  const gpaBands = {
    '2.0 - 2.5': 0,
    '2.5 - 3.0': 0,
    '3.0 - 3.5': 0,
    '3.5 - 4.0': 0,
  };

  students.forEach(s => {
    if (s.gpa >= 3.5) gpaBands['3.5 - 4.0']++;
    else if (s.gpa >= 3.0) gpaBands['3.0 - 3.5']++;
    else if (s.gpa >= 2.5) gpaBands['2.5 - 3.0']++;
    else if (s.gpa >= 2.0) gpaBands['2.0 - 2.5']++;
  });

  const maxCount = Math.max(...Object.values(gpaBands), 1);

  return (
    <div className="space-y-6 font-sans">
      
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Students */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Enrolled Students</p>
            <h3 className="text-2xl font-serif font-bold text-primary">{studentCount.toLocaleString()}</h3>
            <span className="text-[10px] bg-green-50 text-success border border-green-200 px-2 py-0.5 rounded-full font-bold">
              +4.2% This Term
            </span>
          </div>
          <div className="p-3 bg-slate-100 rounded-full text-primary">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Active Courses */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Curriculum Courses</p>
            <h3 className="text-2xl font-serif font-bold text-primary">{courseCount}</h3>
            <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full font-bold">
              5 Core Departments
            </span>
          </div>
          <div className="p-3 bg-slate-100 rounded-full text-primary">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        {/* Pending Grades */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Grades</p>
            <h3 className="text-2xl font-serif font-bold text-amber-600">{pendingGrades}</h3>
            <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-bold">
              Action Required
            </span>
          </div>
          <div className="p-3 bg-amber-50 rounded-full text-amber-600">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* Transcripts Generated */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Transcripts Issued</p>
            <h3 className="text-2xl font-serif font-bold text-primary">{transcriptsCount}</h3>
            <span className="text-[10px] bg-green-50 text-success border border-green-200 px-2 py-0.5 rounded-full font-bold">
              100% SLA Met
            </span>
          </div>
          <div className="p-3 bg-slate-100 rounded-full text-primary">
            <Award className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Quick Action Buttons Row */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
        <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-4">
          Quick Registrar Operations
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button 
            onClick={onAddStudentClick}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-primary hover:bg-slate-800 text-white rounded text-xs font-bold transition-all shadow cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Student</span>
          </button>
          
          <button 
            onClick={() => onNavigate('grades')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-slate-50 text-primary border border-slate-300 rounded text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <Upload className="w-4 h-4 text-secondary" />
            <span>Import Grades (CSV)</span>
          </button>

          <button 
            onClick={() => onNavigate('transcripts')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-slate-50 text-primary border border-slate-300 rounded text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <FilePlus className="w-4 h-4 text-secondary" />
            <span>Generate Transcript</span>
          </button>

          <button 
            onClick={() => onNavigate('diplomas')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-slate-50 text-primary border border-slate-300 rounded text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <DiplomaIcon className="w-4 h-4 text-secondary" />
            <span>Issue Diploma</span>
          </button>
        </div>
      </div>

      {/* Main Grid Content: GPA Chart and Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* GPA Distribution Chart */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-base font-serif font-bold text-primary">Student body GPA Distribution</h4>
              <p className="text-xs text-slate-500">Cumulative GPA distribution metrics for active student profiles</p>
            </div>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-bold uppercase tracking-wider">
              4.0 US Scale
            </span>
          </div>

          {/* SVG / CSS Bar Chart */}
          <div className="relative mt-4">
            <div className="h-64 flex items-end justify-between gap-6 px-4 border-b border-l border-slate-200 pb-2 relative">
              {/* Background grid lines */}
              <div className="absolute top-0 left-0 w-full border-t border-dashed border-slate-100 h-0" />
              <div className="absolute top-1/4 left-0 w-full border-t border-dashed border-slate-100 h-0" />
              <div className="absolute top-2/4 left-0 w-full border-t border-dashed border-slate-100 h-0" />
              <div className="absolute top-3/4 left-0 w-full border-t border-dashed border-slate-100 h-0" />

              {/* Dynamic Chart Bars */}
              {Object.entries(gpaBands).map(([band, count], index) => {
                const heightPct = count > 0 ? (count / maxCount) * 80 : 5; // minimum height
                // Colors: gold/navy alternating or gradients
                const barColor = index === 3 ? 'bg-secondary' : 'bg-primary';
                
                return (
                  <div key={band} className="flex-1 flex flex-col items-center z-10 group">
                    <span className="text-xs font-bold text-primary mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {count} {count === 1 ? 'student' : 'students'}
                    </span>
                    <div 
                      className={`w-full rounded-t ${barColor} hover:brightness-110 transition-all duration-500 shadow-sm`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-xs font-medium text-slate-600 mt-2 font-mono">
                      {band}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500 bg-slate-50 p-2.5 rounded border border-slate-200">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-secondary rounded-sm" />
              <span className="font-medium text-slate-700">Honors Range (≥ 3.5)</span>
            </div>
            <span className="font-semibold text-primary">
              {students.filter(s => s.gpa >= 3.5).length} of {students.length} Students are in Honors Range
            </span>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-base font-serif font-bold text-primary">Live Activity Feed</h4>
            <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
          </div>

          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {activityLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-start gap-3 text-xs hover:bg-slate-50 p-1.5 rounded transition">
                <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 flex-shrink-0" />
                <div className="flex-1 space-y-0.5">
                  <p className="text-slate-800 font-medium leading-tight">{log.text}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{log.timestamp}</p>
                </div>
                <ChevronRight className="w-3 h-3 text-slate-300 mt-1 self-center" />
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
