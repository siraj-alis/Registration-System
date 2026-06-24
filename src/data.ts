/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, Course, Grade, GradeOverrideLog, TranscriptRequest, DiplomaApplication, EnrollmentRecord, ActivityLog, Notification } from './types';

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'STU-2023-0001',
    firstName: 'Maria',
    lastName: 'Santos',
    middleName: 'Alvarez',
    dob: '2004-05-14',
    gender: 'Female',
    email: 'm.santos@greenfield.edu',
    phone: '555-0101',
    address: '124 Academic Ave, Greenfield City',
    program: 'BS Computer Science',
    yearLevel: 3,
    section: 'A',
    scholarshipStatus: 'Full Academic',
    emergencyContact: 'Jose Santos (Father) - 555-0102',
    status: 'Active',
    gpa: 3.82,
    unitsEarned: 76
  },
  {
    id: 'STU-2023-0002',
    firstName: 'John',
    lastName: 'Doe',
    middleName: 'William',
    dob: '2004-09-22',
    gender: 'Male',
    email: 'j.doe@greenfield.edu',
    phone: '555-0103',
    address: '456 College Blvd, Greenfield City',
    program: 'BS Computer Science',
    yearLevel: 3,
    section: 'A',
    scholarshipStatus: 'None',
    emergencyContact: 'Sarah Doe (Mother) - 555-0104',
    status: 'Active',
    gpa: 3.15,
    unitsEarned: 70
  },
  {
    id: 'STU-2022-0003',
    firstName: 'Liam',
    lastName: 'Chen',
    middleName: 'Wei',
    dob: '2003-11-02',
    gender: 'Male',
    email: 'l.chen@greenfield.edu',
    phone: '555-0105',
    address: '88 Lotus Lane, Greenfield City',
    program: 'BS Engineering',
    yearLevel: 4,
    section: 'B',
    scholarshipStatus: 'Partial',
    emergencyContact: 'Mei Chen (Mother) - 555-0106',
    status: 'Active',
    gpa: 3.74,
    unitsEarned: 112
  },
  {
    id: 'STU-2024-0004',
    firstName: 'Emma',
    lastName: 'Watson',
    middleName: 'Jean',
    dob: '2005-04-12',
    gender: 'Female',
    email: 'e.watson@greenfield.edu',
    phone: '555-0107',
    address: '12 Library Road, Greenfield City',
    program: 'BA Economics',
    yearLevel: 2,
    section: 'A',
    scholarshipStatus: 'None',
    emergencyContact: 'Robert Watson (Father) - 555-0108',
    status: 'Active',
    gpa: 3.45,
    unitsEarned: 38
  },
  {
    id: 'STU-2022-0005',
    firstName: 'Sophia',
    lastName: 'Rodriguez',
    middleName: 'Cruz',
    dob: '2003-08-30',
    gender: 'Female',
    email: 's.rodriguez@greenfield.edu',
    phone: '555-0109',
    address: '77 Vista Hermosa, Greenfield City',
    program: 'BS Nursing',
    yearLevel: 4,
    section: 'A',
    scholarshipStatus: 'Full Academic',
    emergencyContact: 'Angela Rodriguez (Sister) - 555-0110',
    status: 'Active',
    gpa: 3.91,
    unitsEarned: 118
  },
  {
    id: 'STU-2025-0006',
    firstName: 'Noah',
    lastName: 'Taylor',
    middleName: 'James',
    dob: '2006-01-15',
    gender: 'Male',
    email: 'n.taylor@greenfield.edu',
    phone: '555-0111',
    address: '321 Pine Crest, Greenfield City',
    program: 'BS Education',
    yearLevel: 1,
    section: 'C',
    scholarshipStatus: 'Athletic',
    emergencyContact: 'Mark Taylor (Father) - 555-0112',
    status: 'Active',
    gpa: 2.92,
    unitsEarned: 15
  },
  {
    id: 'STU-2022-0007',
    firstName: 'Lucas',
    lastName: 'Silva',
    middleName: 'Oliveira',
    dob: '2002-12-05',
    gender: 'Male',
    email: 'l.silva@greenfield.edu',
    phone: '555-0113',
    address: '15 Ocean Breeze Dr, Greenfield City',
    program: 'BS Computer Science',
    yearLevel: 4,
    section: 'A',
    scholarshipStatus: 'Full Academic',
    emergencyContact: 'Renata Silva (Mother) - 555-0114',
    status: 'Active',
    gpa: 3.96,
    unitsEarned: 120
  },
  {
    id: 'STU-2023-0008',
    firstName: 'Amara',
    lastName: 'Okafor',
    middleName: 'Nneka',
    dob: '2004-07-21',
    gender: 'Female',
    email: 'a.okafor@greenfield.edu',
    phone: '555-0115',
    address: '404 Savannah Ave, Greenfield City',
    program: 'BS Engineering',
    yearLevel: 3,
    section: 'A',
    scholarshipStatus: 'Partial',
    emergencyContact: 'Chidi Okafor (Father) - 555-0116',
    status: 'Active',
    gpa: 3.52,
    unitsEarned: 74
  },
  {
    id: 'STU-2024-0009',
    firstName: 'Yuki',
    lastName: 'Tanaka',
    middleName: 'Sato',
    dob: '2005-10-10',
    gender: 'Female',
    email: 'y.tanaka@greenfield.edu',
    phone: '555-0117',
    address: '22 Cherry Blossom Court, Greenfield City',
    program: 'BA Economics',
    yearLevel: 2,
    section: 'B',
    scholarshipStatus: 'None',
    emergencyContact: 'Kenji Tanaka (Uncle) - 555-0118',
    status: 'Active',
    gpa: 3.61,
    unitsEarned: 36
  },
  {
    id: 'STU-2025-0010',
    firstName: 'Carlos',
    lastName: 'Gomez',
    middleName: 'Mateo',
    dob: '2006-03-25',
    gender: 'Male',
    email: 'c.gomez@greenfield.edu',
    phone: '555-0119',
    address: '55 Hacienda Way, Greenfield City',
    program: 'BS Nursing',
    yearLevel: 1,
    section: 'B',
    scholarshipStatus: 'None',
    emergencyContact: 'Isabella Gomez (Mother) - 555-0120',
    status: 'Active',
    gpa: 3.12,
    unitsEarned: 16
  },
  {
    id: 'STU-2022-0011',
    firstName: 'Oliver',
    lastName: 'Smith',
    middleName: 'Thomas',
    dob: '2002-04-18',
    gender: 'Male',
    email: 'o.smith@greenfield.edu',
    phone: '555-0121',
    address: '101 Oak Street, Greenfield City',
    program: 'BS Education',
    yearLevel: 4,
    section: 'A',
    scholarshipStatus: 'None',
    emergencyContact: 'Patricia Smith (Mother) - 555-0122',
    status: 'Active',
    gpa: 3.38,
    unitsEarned: 110
  },
  {
    id: 'STU-2022-0012',
    firstName: 'Fatima',
    lastName: 'Al-Sayed',
    middleName: 'Zahra',
    dob: '2003-01-11',
    gender: 'Female',
    email: 'f.alsayed@greenfield.edu',
    phone: '555-0123',
    address: '90 Crescent Dunes Rd, Greenfield City',
    program: 'BS Computer Science',
    yearLevel: 4,
    section: 'A',
    scholarshipStatus: 'Full Academic',
    emergencyContact: 'Tariq Al-Sayed (Father) - 555-0124',
    status: 'Active',
    gpa: 3.92,
    unitsEarned: 124
  },
  {
    id: 'STU-2025-0013',
    firstName: 'Leo',
    lastName: 'Nunes',
    middleName: 'Silva',
    dob: '2006-06-05',
    gender: 'Male',
    email: 'l.nunes@greenfield.edu',
    phone: '555-0125',
    address: '19 Rio De Janeiro Way, Greenfield City',
    program: 'BS Engineering',
    yearLevel: 1,
    section: 'A',
    scholarshipStatus: 'None',
    emergencyContact: 'Juliana Nunes (Mother) - 555-0126',
    status: 'Active',
    gpa: 2.85,
    unitsEarned: 14
  },
  {
    id: 'STU-2022-0014',
    firstName: 'Chloe',
    lastName: 'Dubois',
    middleName: 'Marie',
    dob: '2003-05-19',
    gender: 'Female',
    email: 'c.dubois@greenfield.edu',
    phone: '555-0127',
    address: '64 Seine Blvd, Greenfield City',
    program: 'BA Economics',
    yearLevel: 4,
    section: 'A',
    scholarshipStatus: 'Full Academic',
    emergencyContact: 'Marc Dubois (Father) - 555-0128',
    status: 'Graduated',
    gpa: 3.78,
    unitsEarned: 124
  },
  {
    id: 'STU-2023-0015',
    firstName: 'Elijah',
    lastName: 'Brown',
    middleName: 'Alexander',
    dob: '2004-10-31',
    gender: 'Male',
    email: 'e.brown@greenfield.edu',
    phone: '555-0129',
    address: '778 Maplewood Rd, Greenfield City',
    program: 'BS Nursing',
    yearLevel: 3,
    section: 'B',
    scholarshipStatus: 'None',
    emergencyContact: 'Deborah Brown (Mother) - 555-0130',
    status: 'Inactive',
    gpa: 2.41,
    unitsEarned: 52
  }
];

export const INITIAL_COURSES: Course[] = [
  // Year 1 Sem 1
  { code: 'CS101', title: 'Introduction to Computing', units: 3, program: 'BS Computer Science', yearLevel: 1, semester: '1st Semester', prerequisites: [], facultyAssigned: 'Dr. Alan Turing' },
  { code: 'MATH101', title: 'Calculus I', units: 4, program: 'BS Computer Science', yearLevel: 1, semester: '1st Semester', prerequisites: [], facultyAssigned: 'Dr. Isaac Newton' },
  { code: 'GE101', title: 'English Communication', units: 3, program: 'BS Computer Science', yearLevel: 1, semester: '1st Semester', prerequisites: [], facultyAssigned: 'Prof. William Shakespeare' },
  
  // Year 1 Sem 2
  { code: 'CS102', title: 'Computer Programming I', units: 3, program: 'BS Computer Science', yearLevel: 1, semester: '2nd Semester', prerequisites: ['CS101'], facultyAssigned: 'Dr. Grace Hopper' },
  { code: 'MATH102', title: 'Calculus II', units: 4, program: 'BS Computer Science', yearLevel: 1, semester: '2nd Semester', prerequisites: ['MATH101'], facultyAssigned: 'Dr. Isaac Newton' },
  { code: 'GE102', title: 'Ethics and Critical Thinking', units: 3, program: 'BS Computer Science', yearLevel: 1, semester: '2nd Semester', prerequisites: [], facultyAssigned: 'Dr. Socrates Miller' },

  // Year 2 Sem 1
  { code: 'CS201', title: 'Data Structures and Algorithms', units: 3, program: 'BS Computer Science', yearLevel: 2, semester: '1st Semester', prerequisites: ['CS102'], facultyAssigned: 'Prof. Donald Knuth' },
  { code: 'CS202', title: 'Discrete Structures', units: 3, program: 'BS Computer Science', yearLevel: 2, semester: '1st Semester', prerequisites: ['MATH101'], facultyAssigned: 'Dr. Ada Lovelace' },
  { code: 'PHYS101', title: 'University Physics I', units: 4, program: 'BS Computer Science', yearLevel: 2, semester: '1st Semester', prerequisites: ['MATH101'], facultyAssigned: 'Dr. Marie Curie' },

  // Year 2 Sem 2
  { code: 'CS203', title: 'Object-Oriented Programming', units: 3, program: 'BS Computer Science', yearLevel: 2, semester: '2nd Semester', prerequisites: ['CS102'], facultyAssigned: 'Prof. James Gosling' },
  { code: 'CS204', title: 'Database Systems', units: 3, program: 'BS Computer Science', yearLevel: 2, semester: '2nd Semester', prerequisites: ['CS201'], facultyAssigned: 'Dr. Edgar Codd' },

  // Year 3 Sem 1
  { code: 'CS301', title: 'Design & Analysis of Algorithms', units: 3, program: 'BS Computer Science', yearLevel: 3, semester: '1st Semester', prerequisites: ['CS201'], facultyAssigned: 'Prof. Donald Knuth' },
  { code: 'CS302', title: 'Software Engineering I', units: 3, program: 'BS Computer Science', yearLevel: 3, semester: '1st Semester', prerequisites: ['CS203'], facultyAssigned: 'Dr. Elena Martinez' },
  
  // Year 3 Sem 2
  { code: 'CS303', title: 'Operating Systems', units: 3, program: 'BS Computer Science', yearLevel: 3, semester: '2nd Semester', prerequisites: ['CS201'], facultyAssigned: 'Dr. Linus Torvalds' },
  { code: 'CS304', title: 'Computer Architecture', units: 3, program: 'BS Computer Science', yearLevel: 3, semester: '2nd Semester', prerequisites: [], facultyAssigned: 'Dr. Gene Amdahl' },

  // Year 4 Sem 1
  { code: 'CS401', title: 'Thesis / Capstone I', units: 3, program: 'BS Computer Science', yearLevel: 4, semester: '1st Semester', prerequisites: ['CS302'], facultyAssigned: 'Dr. Elena Martinez' },
  { code: 'CS402', title: 'Artificial Intelligence', units: 3, program: 'BS Computer Science', yearLevel: 4, semester: '1st Semester', prerequisites: ['CS301'], facultyAssigned: 'Dr. Marvin Minsky' },

  // Year 4 Sem 2
  { code: 'CS403', title: 'Thesis / Capstone II', units: 3, program: 'BS Computer Science', yearLevel: 4, semester: '2nd Semester', prerequisites: ['CS401'], facultyAssigned: 'Dr. Elena Martinez' },
  { code: 'CS404', title: 'Information Security', units: 3, program: 'BS Computer Science', yearLevel: 4, semester: '2nd Semester', prerequisites: ['CS303'], facultyAssigned: 'Dr. Bruce Schneier' },

  // Other majors courses
  { code: 'EG101', title: 'Introduction to Engineering', units: 3, program: 'BS Engineering', yearLevel: 1, semester: '1st Semester', prerequisites: [], facultyAssigned: 'Dr. Nikola Tesla' },
  { code: 'EC101', title: 'Microeconomic Principles', units: 3, program: 'BA Economics', yearLevel: 1, semester: '1st Semester', prerequisites: [], facultyAssigned: 'Dr. Adam Smith' },
  { code: 'NS101', title: 'Anatomy and Physiology', units: 4, program: 'BS Nursing', yearLevel: 1, semester: '1st Semester', prerequisites: [], facultyAssigned: 'Prof. Florence Nightingale' },
  { code: 'ED101', title: 'Foundations of Education', units: 3, program: 'BS Education', yearLevel: 1, semester: '1st Semester', prerequisites: [], facultyAssigned: 'Prof. John Dewey' }
];

export const INITIAL_GRADES: Grade[] = [
  // Let's seed complete grades for some students
  // Maria Santos (Year 3 student, has grades for Year 1 Sem 1, Year 1 Sem 2, Year 2 Sem 1)
  { studentId: 'STU-2023-0001', courseCode: 'CS101', semester: '1st Sem 2024-2025', midterm: 96, final: 98, computedFinal: 97.2, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2023-0001', courseCode: 'MATH101', semester: '1st Sem 2024-2025', midterm: 92, final: 95, computedFinal: 93.8, equivalent: 1.25, remarks: 'Passed' },
  { studentId: 'STU-2023-0001', courseCode: 'GE101', semester: '1st Sem 2024-2025', midterm: 94, final: 94, computedFinal: 94.0, equivalent: 1.25, remarks: 'Passed' },
  
  { studentId: 'STU-2023-0001', courseCode: 'CS102', semester: '2nd Sem 2024-2025', midterm: 95, final: 98, computedFinal: 96.8, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2023-0001', courseCode: 'MATH102', semester: '2nd Sem 2024-2025', midterm: 88, final: 92, computedFinal: 90.4, equivalent: 1.5, remarks: 'Passed' },
  { studentId: 'STU-2023-0001', courseCode: 'GE102', semester: '2nd Sem 2024-2025', midterm: 91, final: 95, computedFinal: 93.4, equivalent: 1.25, remarks: 'Passed' },

  { studentId: 'STU-2023-0001', courseCode: 'CS201', semester: '1st Sem 2025-2026', midterm: 98, final: 96, computedFinal: 96.8, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2023-0001', courseCode: 'CS202', semester: '1st Sem 2025-2026', midterm: 90, final: 94, computedFinal: 92.4, equivalent: 1.5, remarks: 'Passed' },
  { studentId: 'STU-2023-0001', courseCode: 'PHYS101', semester: '1st Sem 2025-2026', midterm: 95, final: 93, computedFinal: 93.8, equivalent: 1.25, remarks: 'Passed' },

  // John Doe (Year 3 student, CS)
  { studentId: 'STU-2023-0002', courseCode: 'CS101', semester: '1st Sem 2024-2025', midterm: 85, final: 82, computedFinal: 83.2, equivalent: 2.25, remarks: 'Passed' },
  { studentId: 'STU-2023-0002', courseCode: 'MATH101', semester: '1st Sem 2024-2025', midterm: 78, final: 80, computedFinal: 79.2, equivalent: 2.5, remarks: 'Passed' },
  { studentId: 'STU-2023-0002', courseCode: 'GE101', semester: '1st Sem 2024-2025', midterm: 85, final: 88, computedFinal: 86.8, equivalent: 2.0, remarks: 'Passed' },

  { studentId: 'STU-2023-0002', courseCode: 'CS102', semester: '2nd Sem 2024-2025', midterm: 80, final: 85, computedFinal: 83.0, equivalent: 2.25, remarks: 'Passed' },
  { studentId: 'STU-2023-0002', courseCode: 'MATH102', semester: '2nd Sem 2024-2025', midterm: 72, final: 75, computedFinal: 73.8, equivalent: 3.0, remarks: 'Passed' },
  { studentId: 'STU-2023-0002', courseCode: 'GE102', semester: '2nd Sem 2024-2025', midterm: 82, final: 84, computedFinal: 83.2, equivalent: 2.25, remarks: 'Passed' },

  { studentId: 'STU-2023-0002', courseCode: 'CS201', semester: '1st Sem 2025-2026', midterm: 88, final: 89, computedFinal: 88.6, equivalent: 1.75, remarks: 'Passed' },
  { studentId: 'STU-2023-0002', courseCode: 'CS202', semester: '1st Sem 2025-2026', midterm: 75, final: 76, computedFinal: 75.6, equivalent: 2.75, remarks: 'Passed' },
  { studentId: 'STU-2023-0002', courseCode: 'PHYS101', semester: '1st Sem 2025-2026', midterm: 80, final: 82, computedFinal: 81.2, equivalent: 2.5, remarks: 'Passed' },

  // Lucas Silva (Year 4 student, CS - Graduating Candidate)
  { studentId: 'STU-2022-0007', courseCode: 'CS101', semester: '1st Sem 2024-2025', midterm: 98, final: 100, computedFinal: 99.2, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0007', courseCode: 'MATH101', semester: '1st Sem 2024-2025', midterm: 96, final: 98, computedFinal: 97.2, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0007', courseCode: 'CS201', semester: '2nd Sem 2024-2025', midterm: 97, final: 99, computedFinal: 98.2, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0007', courseCode: 'CS301', semester: '1st Sem 2025-2026', midterm: 98, final: 97, computedFinal: 97.4, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0007', courseCode: 'CS302', semester: '1st Sem 2025-2026', midterm: 95, final: 98, computedFinal: 96.8, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0007', courseCode: 'CS401', semester: '1st Sem 2025-2026', midterm: 99, final: 99, computedFinal: 99.0, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0007', courseCode: 'CS402', semester: '1st Sem 2025-2026', midterm: 94, final: 96, computedFinal: 95.2, equivalent: 1.25, remarks: 'Passed' },

  // Fatima Al-Sayed (Year 4 CS, Summa Cum Laude candidate)
  { studentId: 'STU-2022-0012', courseCode: 'CS101', semester: '1st Sem 2024-2025', midterm: 100, final: 99, computedFinal: 99.4, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0012', courseCode: 'MATH101', semester: '1st Sem 2024-2025', midterm: 98, final: 98, computedFinal: 98.0, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0012', courseCode: 'CS201', semester: '2nd Sem 2024-2025', midterm: 97, final: 99, computedFinal: 98.2, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0012', courseCode: 'CS301', semester: '1st Sem 2025-2026', midterm: 99, final: 98, computedFinal: 98.4, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0012', courseCode: 'CS302', semester: '1st Sem 2025-2026', midterm: 98, final: 99, computedFinal: 98.6, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0012', courseCode: 'CS401', semester: '1st Sem 2025-2026', midterm: 100, final: 100, computedFinal: 100.0, equivalent: 1.0, remarks: 'Passed' },
  { studentId: 'STU-2022-0012', courseCode: 'CS402', semester: '1st Sem 2025-2026', midterm: 98, final: 98, computedFinal: 98.0, equivalent: 1.0, remarks: 'Passed' },

  // Chloe Dubois (Graduated)
  { studentId: 'STU-2022-0014', courseCode: 'EC101', semester: '1st Sem 2024-2025', midterm: 94, final: 96, computedFinal: 95.2, equivalent: 1.25, remarks: 'Passed' }
];

export const INITIAL_OVERRIDE_LOGS: GradeOverrideLog[] = [
  {
    id: 'LOG-001',
    studentId: 'STU-2023-0001',
    studentName: 'Maria Santos',
    courseCode: 'CS102',
    oldGrade: 'INC',
    newGrade: '1.0',
    reason: 'Student submitted the final laboratory requirement which resolved the Incomplete status.',
    timestamp: '2026-06-23 10:15 AM'
  },
  {
    id: 'LOG-002',
    studentId: 'STU-2023-0002',
    studentName: 'John Doe',
    courseCode: 'MATH101',
    oldGrade: '3.0',
    newGrade: '2.5',
    reason: 'Correction of calculation error in the finals sheet. Section 4 questions 2-4 were not counted.',
    timestamp: '2026-06-20 02:30 PM'
  }
];

export const INITIAL_TRANSCRIPT_REQUESTS: TranscriptRequest[] = [
  {
    id: 'TRQ-2026-0001',
    studentId: 'STU-2023-0001',
    studentName: 'Maria Santos',
    type: 'Official Transcript of Records (TOR)',
    purpose: 'Employment',
    copies: 2,
    isRush: true,
    status: 'Ready for Pickup',
    timestamp: '2026-06-23 09:30 AM'
  },
  {
    id: 'TRQ-2026-0002',
    studentId: 'STU-2022-0003',
    studentName: 'Liam Chen',
    type: 'Authenticated Copy',
    purpose: 'Board Exam',
    copies: 1,
    isRush: false,
    status: 'Processed',
    timestamp: '2026-06-22 11:15 AM'
  },
  {
    id: 'TRQ-2026-0003',
    studentId: 'STU-2023-0002',
    studentName: 'John Doe',
    type: 'Unofficial Transcript',
    purpose: 'Personal Copy',
    copies: 1,
    isRush: false,
    status: 'Pending',
    timestamp: '2026-06-24 08:00 AM'
  }
];

export const INITIAL_DIPLOMA_APPLICATIONS: DiplomaApplication[] = [
  {
    id: 'DPL-2026-0001',
    studentId: 'STU-2022-0014',
    studentName: 'Chloe Dubois',
    degree: 'Bachelor of Arts in Economics',
    gradDate: '2026-06-15',
    ceremony: 'Regular Graduation',
    honors: 'Magna Cum Laude',
    presidentName: 'Dr. James Wellington',
    registrarName: 'Prof. Elena Martinez',
    deanName: 'Dr. Evelyn Carter',
    status: 'Issued',
    timestamp: '2026-06-10 02:00 PM'
  },
  {
    id: 'DPL-2026-0002',
    studentId: 'STU-2022-0007',
    studentName: 'Lucas Silva',
    degree: 'Bachelor of Science in Computer Science',
    gradDate: '2026-06-15',
    ceremony: 'Regular Graduation',
    honors: 'Summa Cum Laude',
    presidentName: 'Dr. James Wellington',
    registrarName: 'Prof. Elena Martinez',
    deanName: 'Dr. Elena Martinez', // Assigned Dean
    status: 'Approved',
    timestamp: '2026-06-22 04:30 PM'
  }
];

export const INITIAL_ENROLLMENT_RECORDS: EnrollmentRecord[] = [
  // 3rd year CS student Maria Santos current semester enrollment (for 2nd Sem 2025-2026 or current active)
  { studentId: 'STU-2023-0001', courseCode: 'CS303', semester: '2nd Sem 2025-2026', status: 'Enrolled', enrollmentDate: '2026-01-10' },
  { studentId: 'STU-2023-0001', courseCode: 'CS304', semester: '2nd Sem 2025-2026', status: 'Enrolled', enrollmentDate: '2026-01-10' },

  // John Doe current enrollment
  { studentId: 'STU-2023-0002', courseCode: 'CS303', semester: '2nd Sem 2025-2026', status: 'Enrolled', enrollmentDate: '2026-01-11' },
  { studentId: 'STU-2023-0002', courseCode: 'CS304', semester: '2nd Sem 2025-2026', status: 'Enrolled', enrollmentDate: '2026-01-11' }
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  { id: 'ACT-001', text: 'Transcript generated for Maria Santos', timestamp: '2 mins ago' },
  { id: 'ACT-002', text: 'Grade updated for CS201', timestamp: '5 mins ago' },
  { id: 'ACT-003', text: 'New student enrolled: Carlos Gomez', timestamp: '15 mins ago' },
  { id: 'ACT-004', text: 'Diploma issued to Chloe Dubois', timestamp: '1 hour ago' },
  { id: 'ACT-005', text: 'Curriculum map updated for BS Computer Science', timestamp: '2 hours ago' },
  { id: 'ACT-006', text: 'Dean approved grade correction request for MATH101', timestamp: '4 hours ago' },
  { id: 'ACT-007', text: 'Backup of registrar archives completed successfully', timestamp: '1 day ago' },
  { id: 'ACT-008', text: 'System parameter update: Semester set to 2nd Sem 2025-2026', timestamp: '1 day ago' }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: 'NTF-001', text: '38 grades are pending submission by College of Engineering.', timestamp: '10 mins ago', isRead: false },
  { id: 'NTF-002', text: 'New transcript request received from Lucas Silva.', timestamp: '1 hour ago', isRead: false },
  { id: 'NTF-003', text: 'Graduation candidate clearance processing has started.', timestamp: '3 hours ago', isRead: true },
  { id: 'NTF-004', text: 'Your transcript request has been approved and is ready for pickup.', timestamp: '1 day ago', isRead: false, studentId: 'STU-2023-0001' },
  { id: 'NTF-005', text: 'Notice: Enrolled successfully in CS303 and CS304 for 2nd Sem 2025-2026.', timestamp: '2 days ago', isRead: true, studentId: 'STU-2023-0002' }
];
