/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, Filter, Plus, Edit2, Eye, Trash2, ArrowLeft, 
  User, Mail, Phone, MapPin, GraduationCap, Calendar, ShieldCheck
} from 'lucide-react';
import { Student, Grade } from '../types';

interface StudentManagementProps {
  students: Student[];
  grades: Grade[];
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onNavigateToTranscript: (studentId: string) => void;
  onNavigateToDiploma: (studentId: string) => void;
  // Trigger open form directly from dashboard
  forceOpenAddForm?: boolean;
  onResetForceOpen?: () => void;
}

export default function StudentManagement({
  students,
  grades,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onNavigateToTranscript,
  onNavigateToDiploma,
  forceOpenAddForm = false,
  onResetForceOpen
}: StudentManagementProps) {
  
  // Views: 'list' | 'add' | 'edit' | 'profile'
  const [view, setView] = useState<'list' | 'add' | 'edit' | 'profile'>(
    forceOpenAddForm ? 'add' : 'list'
  );
  
  // Handle external force open
  React.useEffect(() => {
    if (forceOpenAddForm) {
      setView('add');
      if (onResetForceOpen) onResetForceOpen();
    }
  }, [forceOpenAddForm, onResetForceOpen]);

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProgram, setFilterProgram] = useState('All');
  const [filterYearLevel, setFilterYearLevel] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Form Fields
  const [formFields, setFormFields] = useState({
    firstName: '',
    lastName: '',
    middleName: '',
    dob: '',
    gender: 'Female',
    email: '',
    phone: '',
    address: '',
    program: 'BS Computer Science',
    yearLevel: 1,
    section: 'A',
    scholarshipStatus: 'None',
    emergencyContact: '',
    status: 'Active' as const,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Reset form fields
  const resetForm = () => {
    setFormFields({
      firstName: '',
      lastName: '',
      middleName: '',
      dob: '',
      gender: 'Female',
      email: '',
      phone: '',
      address: '',
      program: 'BS Computer Science',
      yearLevel: 1,
      section: 'A',
      scholarshipStatus: 'None',
      emergencyContact: '',
      status: 'Active',
    });
    setFormErrors({});
  };

  // Setup form fields for editing
  const handleEditClick = (student: Student) => {
    setSelectedStudent(student);
    setFormFields({
      firstName: student.firstName,
      lastName: student.lastName,
      middleName: student.middleName || '',
      dob: student.dob,
      gender: student.gender,
      email: student.email,
      phone: student.phone,
      address: student.address,
      program: student.program,
      yearLevel: student.yearLevel,
      section: student.section,
      scholarshipStatus: student.scholarshipStatus,
      emergencyContact: student.emergencyContact,
      status: student.status,
    });
    setFormErrors({});
    setView('edit');
  };

  const handleProfileClick = (student: Student) => {
    setSelectedStudent(student);
    setView('profile');
  };

  // Form validation
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formFields.firstName.trim()) errors.firstName = 'First name is required';
    if (!formFields.lastName.trim()) errors.lastName = 'Last name is required';
    if (!formFields.dob) errors.dob = 'Date of birth is required';
    if (!formFields.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formFields.email)) {
      errors.email = 'Email address is invalid';
    }
    if (!formFields.phone.trim()) errors.phone = 'Phone number is required';
    if (!formFields.address.trim()) errors.address = 'Address is required';
    if (!formFields.emergencyContact.trim()) errors.emergencyContact = 'Emergency contact is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Save (Add)
  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Generate Student ID STU-YYYY-XXXX
    const currentYear = new Date().getFullYear();
    const studentsInYear = students.filter(s => s.id.startsWith(`STU-${currentYear}`));
    const nextNumber = studentsInYear.length + 1;
    const paddedNumber = String(nextNumber).padStart(4, '0');
    const autoId = `STU-${currentYear}-${paddedNumber}`;

    const newStudent: Student = {
      id: autoId,
      ...formFields,
      gpa: 0, // Fresh student
      unitsEarned: 0
    };

    onAddStudent(newStudent);
    resetForm();
    setView('list');
  };

  // Handle Update (Edit)
  const handleUpdateStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !selectedStudent) return;

    const updatedStudent: Student = {
      ...selectedStudent,
      ...formFields,
    };

    onUpdateStudent(updatedStudent);
    resetForm();
    setSelectedStudent(null);
    setView('list');
  };

  // Handle Delete
  const handleDeleteClick = (id: string) => {
    if (confirm('Are you absolutely sure you want to permanently delete this student record? This cannot be undone.')) {
      onDeleteStudent(id);
      setView('list');
    }
  };

  // Filter students
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchesSearch = 
        `${student.firstName} ${student.lastName} ${student.id}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      
      const matchesProgram = filterProgram === 'All' || student.program === filterProgram;
      const matchesYear = filterYearLevel === 'All' || student.yearLevel === parseInt(filterYearLevel);
      const matchesStatus = filterStatus === 'All' || student.status === filterStatus;

      return matchesSearch && matchesProgram && matchesYear && matchesStatus;
    });
  }, [students, searchQuery, filterProgram, filterYearLevel, filterStatus]);

  // Paginated students
  const paginatedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredStudents.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredStudents, currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / itemsPerPage));

  // Student specific grades lookup
  const studentGrades = useMemo(() => {
    if (!selectedStudent) return [];
    return grades.filter(g => g.studentId === selectedStudent.id);
  }, [grades, selectedStudent]);

  // Extract initials for visual avatar placeholder
  const getInitials = (student: Student) => {
    return `${student.firstName.charAt(0)}${student.lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden font-sans">
      
      {/* HEADER SECTION */}
      <div className="bg-primary p-4 text-white flex justify-between items-center print-container">
        <div className="flex items-center gap-3">
          {view !== 'list' && (
            <button 
              onClick={() => { setView('list'); resetForm(); }}
              className="p-1 text-white hover:bg-slate-800 rounded transition cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-lg font-serif font-bold">
              {view === 'list' && 'Student Management Registry'}
              {view === 'add' && 'Enroll & Register New Student'}
              {view === 'edit' && `Modify Profile: ${selectedStudent?.firstName} ${selectedStudent?.lastName}`}
              {view === 'profile' && `Academic Record: ${selectedStudent?.firstName} ${selectedStudent?.lastName}`}
            </h2>
            <p className="text-xs text-slate-300">
              {view === 'list' && `${filteredStudents.length} student records found`}
              {view === 'add' && 'Establish student identifier and profile parameters'}
              {view === 'edit' && `ID: ${selectedStudent?.id}`}
              {view === 'profile' && `Student Dossier — Year Level: ${selectedStudent?.yearLevel}`}
            </p>
          </div>
        </div>

        {view === 'list' && (
          <button 
            onClick={() => { resetForm(); setView('add'); }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary hover:bg-yellow-600 text-white font-serif font-bold text-xs rounded transition shadow cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Student</span>
          </button>
        )}
      </div>

      {/* VIEW: STUDENT LISTING */}
      {view === 'list' && (
        <div className="p-5 space-y-4">
          
          {/* SEARCH & FILTERS ROW */}
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input 
                type="text" 
                placeholder="Search Student Name or ID..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            
            {/* Filters */}
            <div className="grid grid-cols-3 gap-2 w-full md:w-auto">
              {/* Program */}
              <select 
                value={filterProgram}
                onChange={(e) => { setFilterProgram(e.target.value); setCurrentPage(1); }}
                className="px-2 py-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 font-medium focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="All">All Programs</option>
                <option value="BS Computer Science">BS Computer Science</option>
                <option value="BS Engineering">BS Engineering</option>
                <option value="BA Economics">BA Economics</option>
                <option value="BS Nursing">BS Nursing</option>
                <option value="BS Education">BS Education</option>
              </select>

              {/* Year Level */}
              <select 
                value={filterYearLevel}
                onChange={(e) => { setFilterYearLevel(e.target.value); setCurrentPage(1); }}
                className="px-2 py-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 font-medium focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="All">All Years</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>

              {/* Status */}
              <select 
                value={filterStatus}
                onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
                className="px-2 py-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 font-medium focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Graduated">Graduated</option>
              </select>
            </div>
          </div>

          {/* RESPONSIVE TABLE */}
          <div className="overflow-x-auto border border-slate-100 rounded-lg">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <th className="p-3">Student ID</th>
                  <th className="p-3">Full Name</th>
                  <th className="p-3">Program</th>
                  <th className="p-3 text-center">Year Level</th>
                  <th className="p-3 text-center">CGPA</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No student records match the search parameters.
                    </td>
                  </tr>
                ) : (
                  paginatedStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-primary">{student.id}</td>
                      <td className="p-3 font-medium text-slate-900">
                        {student.lastName}, {student.firstName} {student.middleName ? `${student.middleName.charAt(0)}.` : ''}
                      </td>
                      <td className="p-3 text-slate-600">{student.program}</td>
                      <td className="p-3 text-center font-semibold text-slate-700">{student.yearLevel} Yr</td>
                      <td className="p-3 text-center font-mono font-bold text-slate-900">
                        {student.gpa > 0 ? student.gpa.toFixed(2) : 'N/A'}
                      </td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          student.status === 'Active' 
                            ? 'bg-green-50 text-success border-green-200' 
                            : student.status === 'Graduated' 
                            ? 'bg-blue-50 text-blue-600 border-blue-200' 
                            : 'bg-red-50 text-danger border-red-200'
                        }`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="p-3 text-right flex justify-end gap-1.5">
                        <button 
                          onClick={() => handleProfileClick(student)}
                          className="p-1 hover:bg-slate-100 rounded text-primary transition cursor-pointer" 
                          title="View Profile dossier"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleEditClick(student)}
                          className="p-1 hover:bg-slate-100 rounded text-secondary transition cursor-pointer" 
                          title="Edit Profile"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(student.id)}
                          className="p-1 hover:bg-red-50 rounded text-danger transition cursor-pointer" 
                          title="Delete Student Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION PANEL */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Showing Page <strong className="text-slate-800">{currentPage}</strong> of <strong className="text-slate-800">{totalPages}</strong>
              </span>
              <div className="flex gap-1.5">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="px-2.5 py-1 text-xs font-semibold bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  Previous
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="px-2.5 py-1 text-xs font-semibold bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* VIEW: ADD OR EDIT STUDENT FORM */}
      {(view === 'add' || view === 'edit') && (
        <form onSubmit={view === 'add' ? handleSaveStudent : handleUpdateStudentSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* Column 1: Personal Particulars */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-1 border-b border-slate-100">
                Personal Particulars
              </h3>
              
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">First Name *</label>
                <input 
                  type="text"
                  value={formFields.firstName}
                  onChange={(e) => setFormFields({ ...formFields, firstName: e.target.value })}
                  className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs ${formErrors.firstName ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200'}`}
                />
                {formErrors.firstName && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.firstName}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Last Name *</label>
                <input 
                  type="text"
                  value={formFields.lastName}
                  onChange={(e) => setFormFields({ ...formFields, lastName: e.target.value })}
                  className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs ${formErrors.lastName ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200'}`}
                />
                {formErrors.lastName && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.lastName}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Middle Name</label>
                <input 
                  type="text"
                  value={formFields.middleName}
                  onChange={(e) => setFormFields({ ...formFields, middleName: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Birth Date *</label>
                  <input 
                    type="date"
                    value={formFields.dob}
                    onChange={(e) => setFormFields({ ...formFields, dob: e.target.value })}
                    className={`w-full px-2 py-1.5 bg-slate-50 border rounded text-xs ${formErrors.dob ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200'}`}
                  />
                  {formErrors.dob && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.dob}</p>}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Gender</label>
                  <select 
                    value={formFields.gender}
                    onChange={(e) => setFormFields({ ...formFields, gender: e.target.value })}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Column 2: Contact & Demographics */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-1 border-b border-slate-100">
                Contact & Demographics
              </h3>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Email Address *</label>
                <input 
                  type="email"
                  value={formFields.email}
                  onChange={(e) => setFormFields({ ...formFields, email: e.target.value })}
                  className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs ${formErrors.email ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200'}`}
                />
                {formErrors.email && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.email}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Phone Number *</label>
                <input 
                  type="text"
                  value={formFields.phone}
                  onChange={(e) => setFormFields({ ...formFields, phone: e.target.value })}
                  className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs ${formErrors.phone ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200'}`}
                />
                {formErrors.phone && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.phone}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Mailing Address *</label>
                <textarea 
                  rows={2}
                  value={formFields.address}
                  onChange={(e) => setFormFields({ ...formFields, address: e.target.value })}
                  className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs ${formErrors.address ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200'}`}
                />
                {formErrors.address && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.address}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Emergency Contact Info *</label>
                <input 
                  type="text"
                  placeholder="e.g. Maria Santos (Mother) - 555-0102"
                  value={formFields.emergencyContact}
                  onChange={(e) => setFormFields({ ...formFields, emergencyContact: e.target.value })}
                  className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs ${formErrors.emergencyContact ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200'}`}
                />
                {formErrors.emergencyContact && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.emergencyContact}</p>}
              </div>
            </div>

            {/* Column 3: Academic Parameters */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-1 border-b border-slate-100">
                Academic Program Parameters
              </h3>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Degree Program</label>
                <select 
                  value={formFields.program}
                  onChange={(e) => setFormFields({ ...formFields, program: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
                >
                  <option value="BS Computer Science">BS Computer Science</option>
                  <option value="BS Engineering">BS Engineering</option>
                  <option value="BA Economics">BA Economics</option>
                  <option value="BS Nursing">BS Nursing</option>
                  <option value="BS Education">BS Education</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Year Level</label>
                  <select 
                    value={formFields.yearLevel}
                    onChange={(e) => setFormFields({ ...formFields, yearLevel: parseInt(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Section</label>
                  <input 
                    type="text"
                    value={formFields.section}
                    onChange={(e) => setFormFields({ ...formFields, section: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Scholarship Allocation</label>
                <select 
                  value={formFields.scholarshipStatus}
                  onChange={(e) => setFormFields({ ...formFields, scholarshipStatus: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
                >
                  <option value="None">None</option>
                  <option value="Full Academic">Full Academic Scholarship</option>
                  <option value="Partial">Partial Tuition Waiver</option>
                  <option value="Athletic">Athletic Scholarship</option>
                </select>
              </div>

              {view === 'edit' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Academic Status</label>
                  <select 
                    value={formFields.status}
                    onChange={(e) => setFormFields({ ...formFields, status: e.target.value as any })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Graduated">Graduated</option>
                  </select>
                </div>
              )}
            </div>

          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button 
              type="button"
              onClick={() => { setView('list'); resetForm(); }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-5 py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded transition shadow cursor-pointer"
            >
              {view === 'add' ? 'Save Student Record' : 'Update Record'}
            </button>
          </div>
        </form>
      )}

      {/* VIEW: STUDENT PROFILE DOSSIER */}
      {view === 'profile' && selectedStudent && (
        <div className="p-6 space-y-6">
          
          {/* Profile Header Cards */}
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center bg-slate-50 p-5 rounded-lg border border-slate-200">
            {/* Visual CSS Avatar Placeholder */}
            <div className="w-20 h-20 rounded-full bg-primary border-4 border-secondary flex items-center justify-center text-white text-2xl font-serif font-bold shadow-md">
              {getInitials(selectedStudent)}
            </div>
            
            <div className="flex-1 space-y-1">
              <h3 className="text-xl font-serif font-bold text-primary">
                {selectedStudent.lastName}, {selectedStudent.firstName} {selectedStudent.middleName}
              </h3>
              <p className="text-xs text-slate-600 font-mono font-bold flex items-center gap-1">
                <span className="text-slate-400">ID:</span> {selectedStudent.id}
                <span className="mx-2 text-slate-300">|</span>
                <span className="text-slate-400">STATUS:</span> 
                <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold border ${
                  selectedStudent.status === 'Active' ? 'bg-green-100 text-success border-green-200' : 'bg-red-100 text-danger border-red-200'
                }`}>
                  {selectedStudent.status}
                </span>
              </p>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                {selectedStudent.program} • {selectedStudent.yearLevel}rd Year • Section {selectedStudent.section}
              </p>
            </div>

            {/* Quick Actions for Profile */}
            <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
              <button 
                onClick={() => onNavigateToTranscript(selectedStudent.id)}
                className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-primary font-serif font-bold text-xs rounded shadow-sm cursor-pointer"
              >
                View Transcript
              </button>
              <button 
                onClick={() => onNavigateToDiploma(selectedStudent.id)}
                disabled={selectedStudent.status !== 'Graduated' && selectedStudent.yearLevel < 4}
                className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-primary font-serif font-bold text-xs rounded shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Generate Diploma
              </button>
              <button 
                onClick={() => window.print()}
                className="px-3 py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded shadow cursor-pointer"
              >
                Print Profile
              </button>
            </div>
          </div>

          {/* Details Tabs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left Col: Demographic & Emergency */}
            <div className="bg-white rounded-lg border border-slate-100 p-4 space-y-4 shadow-sm">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-1 border-b border-slate-100">
                Demographic Information
              </h4>
              
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Date of Birth</p>
                    <p className="font-semibold text-slate-800">{selectedStudent.dob}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Gender</p>
                    <p className="font-semibold text-slate-800">{selectedStudent.gender}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Email Address</p>
                    <p className="font-semibold text-slate-800">{selectedStudent.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Phone Number</p>
                    <p className="font-semibold text-slate-800">{selectedStudent.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Mailing Address</p>
                    <p className="font-semibold text-slate-800">{selectedStudent.address}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <p className="text-slate-400 text-[10px] font-bold uppercase">Scholarship Status</p>
                  <p className="font-semibold text-primary flex items-center gap-1.5 mt-0.5">
                    <ShieldCheck className="w-4 h-4 text-secondary" />
                    <span>{selectedStudent.scholarshipStatus}</span>
                  </p>
                </div>

                <div className="pt-2">
                  <p className="text-slate-400 text-[10px] font-bold uppercase">Emergency Contact</p>
                  <p className="font-medium text-slate-800 mt-0.5 leading-relaxed bg-slate-50 p-2 rounded border border-slate-200">
                    {selectedStudent.emergencyContact}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Cols: Grades Summary and Academic Credits */}
            <div className="md:col-span-2 space-y-6">
              
              {/* Academic Overview Cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded border border-slate-200 text-center space-y-1">
                  <p className="text-slate-400 text-[10px] font-bold uppercase">Cumulative GPA</p>
                  <p className="text-3xl font-serif font-bold text-primary">
                    {selectedStudent.gpa > 0 ? selectedStudent.gpa.toFixed(2) : '0.00'}
                  </p>
                  <p className="text-[10px] font-semibold text-secondary uppercase tracking-wider">
                    {selectedStudent.gpa >= 3.9 ? 'Summa Cum Laude Candidate' : 
                     selectedStudent.gpa >= 3.7 ? 'Magna Cum Laude Candidate' : 
                     selectedStudent.gpa >= 3.5 ? 'Cum Laude Candidate' : 'Good Standing'}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded border border-slate-200 text-center space-y-1">
                  <p className="text-slate-400 text-[10px] font-bold uppercase">Academic Credits Earned</p>
                  <p className="text-3xl font-serif font-bold text-primary">{selectedStudent.unitsEarned} Units</p>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">
                    Requires 124 Units for Graduation
                  </p>
                </div>
              </div>

              {/* Grades Table by Semester */}
              <div className="bg-white rounded-lg border border-slate-100 p-4 shadow-sm space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Academic Semester Performance
                  </h4>
                  <span className="text-[10px] font-bold font-mono text-primary bg-slate-100 px-2 py-0.5 rounded">
                    {studentGrades.length} Records
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-slate-500 font-bold border-b border-slate-200">
                        <th className="py-2">Semester</th>
                        <th className="py-2">Course Code</th>
                        <th className="py-2 text-center">Final Average</th>
                        <th className="py-2 text-center">Equivalent</th>
                        <th className="py-2 text-right">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {studentGrades.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-4 text-center text-slate-400">
                            No academic grade records exist on file yet.
                          </td>
                        </tr>
                      ) : (
                        studentGrades.map((grade) => (
                          <tr key={grade.courseCode} className="hover:bg-slate-50">
                            <td className="py-2 font-semibold text-slate-700">{grade.semester}</td>
                            <td className="py-2 font-mono font-bold text-primary">{grade.courseCode}</td>
                            <td className="py-2 text-center font-mono">{grade.computedFinal.toFixed(1)}%</td>
                            <td className="py-2 text-center font-mono font-bold">{grade.equivalent}</td>
                            <td className="py-2 text-right">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                grade.remarks === 'Passed' ? 'bg-green-50 text-success' : 'bg-red-50 text-danger'
                              }`}>
                                {grade.remarks}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
