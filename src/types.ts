/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string; // Auto-generated e.g. "STU-2026-0001"
  firstName: string;
  lastName: string;
  middleName?: string;
  dob: string;
  gender: string;
  email: string;
  phone: string;
  address: string;
  program: string; // e.g. "BS Computer Science", "BS Engineering", "BA Economics", "BS Nursing", "BS Education"
  yearLevel: number; // 1, 2, 3, 4
  section: string;
  scholarshipStatus: string; // "None", "Full Academic", "Partial", "Athletic"
  emergencyContact: string;
  status: 'Active' | 'Inactive' | 'Graduated';
  gpa: number;
  unitsEarned: number;
}

export interface Course {
  code: string; // e.g. "CS101"
  title: string;
  units: number;
  program: string; // or "General"
  yearLevel: number;
  semester: string; // "1st Semester" | "2nd Semester" | "Summer"
  prerequisites: string[]; // Course codes
  facultyAssigned: string;
}

export interface Grade {
  studentId: string;
  courseCode: string;
  semester: string; // e.g. "1st Sem 2024-2025"
  midterm: number;
  final: number;
  computedFinal: number; // calculated as 40% midterm + 60% final
  equivalent: number | string; // e.g. 1.0, 1.25, ..., 5.0, "INC", "DRP"
  remarks: 'Passed' | 'Failed' | 'INC' | 'Dropped';
}

export interface GradeOverrideLog {
  id: string;
  studentId: string;
  studentName: string;
  courseCode: string;
  oldGrade: string;
  newGrade: string;
  reason: string;
  timestamp: string;
}

export interface TranscriptRequest {
  id: string;
  studentId: string;
  studentName: string;
  type: 'Official Transcript of Records (TOR)' | 'Unofficial Transcript' | 'Authenticated Copy';
  purpose: 'Board Exam' | 'Employment' | 'Transfer' | 'Graduate School' | 'Personal Copy';
  copies: number;
  isRush: boolean;
  status: 'Pending' | 'Processed' | 'Ready for Pickup';
  timestamp: string;
}

export interface DiplomaApplication {
  id: string;
  studentId: string;
  studentName: string;
  degree: string;
  gradDate: string;
  ceremony: 'Regular Graduation' | 'In Absentia';
  honors: string; // "None" | "Cum Laude" | "Magna Cum Laude" | "Summa Cum Laude"
  presidentName: string;
  registrarName: string;
  deanName: string;
  status: 'Pending' | 'Approved' | 'Issued';
  timestamp: string;
}

export interface EnrollmentRecord {
  studentId: string;
  courseCode: string;
  semester: string;
  status: 'Enrolled' | 'Dropped' | 'Waitlisted' | 'LOA';
  enrollmentDate: string;
}

export interface ActivityLog {
  id: string;
  text: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  studentId?: string; // Optional target student
}
