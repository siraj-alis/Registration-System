/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  BookOpen, Plus, Edit2, Trash2, Search, Filter, 
  Grid, Compass, Layers, ListFilter
} from 'lucide-react';
import { Course } from '../types';

interface CourseManagementProps {
  courses: Course[];
  onAddCourse: (course: Course) => void;
  onUpdateCourse: (course: Course) => void;
  onDeleteCourse: (code: string) => void;
  onAddActivityLog: (text: string) => void;
}

export default function CourseManagement({
  courses,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  onAddActivityLog
}: CourseManagementProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'catalog' | 'curriculum'>('catalog');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProgram, setFilterProgram] = useState('All');
  const [filterSemester, setFilterSemester] = useState('All');

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);

  const [formFields, setFormFields] = useState({
    code: '',
    title: '',
    units: 3,
    program: 'BS Computer Science',
    yearLevel: 1,
    semester: '1st Semester' as const,
    prerequisites: [] as string[],
    facultyAssigned: ''
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Curriculum Builder selected program
  const [curriculumProgram, setCurriculumProgram] = useState('BS Computer Science');

  // Filtered courses for general catalog
  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      const matchesSearch = 
        `${c.code} ${c.title} ${c.facultyAssigned}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      
      const matchesProgram = filterProgram === 'All' || c.program === filterProgram;
      const matchesSemester = filterSemester === 'All' || c.semester === filterSemester;

      return matchesSearch && matchesProgram && matchesSemester;
    });
  }, [courses, searchQuery, filterProgram, filterSemester]);

  // Open Form for Add
  const handleAddClick = () => {
    setEditingCode(null);
    setFormFields({
      code: '',
      title: '',
      units: 3,
      program: 'BS Computer Science',
      yearLevel: 1,
      semester: '1st Semester',
      prerequisites: [],
      facultyAssigned: ''
    });
    setFormErrors({});
    setShowForm(true);
  };

  // Open Form for Edit
  const handleEditClick = (course: Course) => {
    setEditingCode(course.code);
    setFormFields({
      code: course.code,
      title: course.title,
      units: course.units,
      program: course.program,
      yearLevel: course.yearLevel,
      semester: course.semester as any,
      prerequisites: course.prerequisites || [],
      facultyAssigned: course.facultyAssigned
    });
    setFormErrors({});
    setShowForm(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formFields.code.trim()) errors.code = 'Course code is required';
    if (!formFields.title.trim()) errors.title = 'Course description title is required';
    if (!formFields.facultyAssigned.trim()) errors.facultyAssigned = 'Faculty instructor is required';
    if (formFields.units < 1 || formFields.units > 5) errors.units = 'Units must be between 1 and 5';

    // check code uniqueness if ADDing
    if (!editingCode && courses.some(c => c.code.toLowerCase() === formFields.code.toLowerCase())) {
      errors.code = 'Course code already exists on catalog';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (editingCode) {
      // Edit
      onUpdateCourse(formFields);
      onAddActivityLog(`Course catalog updated: ${formFields.code}`);
    } else {
      // Add
      onAddCourse(formFields);
      onAddActivityLog(`New course added to curriculum: ${formFields.code} (${formFields.title})`);
    }

    setShowForm(false);
  };

  const handleDeleteClick = (code: string) => {
    if (confirm(`Are you sure you want to permanently delete course module ${code}? This will break prerequisites mappings.`)) {
      onDeleteCourse(code);
      onAddActivityLog(`Deleted course module from roster: ${code}`);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Top Navigation toggle */}
      <div className="bg-white border border-slate-200 rounded-lg p-1.5 flex gap-1.5 shadow-sm">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'catalog' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>General Course Catalog</span>
        </button>
        <button
          onClick={() => setActiveTab('curriculum')}
          className={`flex-1 py-2 text-xs font-serif font-bold rounded transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'curriculum' ? 'bg-primary text-white' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Academic Curriculum Grid Builder</span>
        </button>
      </div>

      {/* VIEW 1: CATALOG LIST & OPERATIONS */}
      {activeTab === 'catalog' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          
          <div className="bg-slate-50 border-b border-slate-200 p-4 flex justify-between items-center">
            <div className="space-y-0.5">
              <h3 className="text-sm font-serif font-bold text-primary">Master Course Syllabus</h3>
              <p className="text-xs text-slate-500">{filteredCourses.length} syllabus modules active</p>
            </div>
            
            {!showForm && (
              <button
                onClick={handleAddClick}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary hover:bg-yellow-600 text-white rounded font-serif font-bold text-xs shadow cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Syllabus Course</span>
              </button>
            )}
          </div>

          {showForm ? (
            <form onSubmit={handleSaveCourse} className="p-6 space-y-4">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-1 border-b border-slate-100">
                {editingCode ? `Edit Course Profile: ${editingCode}` : 'Create Course Syllabus Profile'}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Course Code *</label>
                  <input 
                    type="text"
                    disabled={!!editingCode}
                    placeholder="e.g. CS301"
                    value={formFields.code}
                    onChange={(e) => setFormFields({ ...formFields, code: e.target.value.toUpperCase() })}
                    className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none uppercase ${
                      formErrors.code ? 'border-red-300' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.code && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.code}</p>}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Subject Description Title *</label>
                  <input 
                    type="text"
                    placeholder="e.g. Design and Analysis of Algorithms"
                    value={formFields.title}
                    onChange={(e) => setFormFields({ ...formFields, title: e.target.value })}
                    className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none ${
                      formErrors.title ? 'border-red-300' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.title && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.title}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Academic Units *</label>
                  <input 
                    type="number"
                    min={1}
                    max={5}
                    value={formFields.units}
                    onChange={(e) => setFormFields({ ...formFields, units: parseInt(e.target.value) || 3 })}
                    className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none ${
                      formErrors.units ? 'border-red-300' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.units && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.units}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Target Department Program</label>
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

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Assigned Year Level</label>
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
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Assigned Semester</label>
                  <select
                    value={formFields.semester}
                    onChange={(e) => setFormFields({ ...formFields, semester: e.target.value as any })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
                  >
                    <option value="1st Semester">1st Semester</option>
                    <option value="2nd Semester">2nd Semester</option>
                    <option value="Summer">Summer Term</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Faculty Instructor Assigned *</label>
                  <input 
                    type="text"
                    placeholder="e.g. Dr. Alan Turing"
                    value={formFields.facultyAssigned}
                    onChange={(e) => setFormFields({ ...formFields, facultyAssigned: e.target.value })}
                    className={`w-full px-3 py-1.5 bg-slate-50 border rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none ${
                      formErrors.facultyAssigned ? 'border-red-300' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.facultyAssigned && <p className="text-[10px] text-red-500 mt-0.5">{formErrors.facultyAssigned}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Prerequisite Courses (Prereqs)</label>
                  <select
                    multiple
                    value={formFields.prerequisites}
                    onChange={(e) => {
                      const values = Array.from(e.target.selectedOptions, option => (option as HTMLOptionElement).value);
                      setFormFields({ ...formFields, prerequisites: values });
                    }}
                    className="w-full h-16 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
                  >
                    {courses.filter(c => c.code !== editingCode).map(c => (
                      <option key={c.code} value={c.code}>{c.code}</option>
                    ))}
                  </select>
                  <p className="text-[9px] text-slate-400 mt-0.5">Hold Ctrl/Cmd to select multiple requisites</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded shadow cursor-pointer"
                >
                  Save Subject Parameters
                </button>
              </div>
            </form>
          ) : (
            <div className="p-5 space-y-4">
              
              {/* Filter controls catalog */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  <input 
                    type="text"
                    placeholder="Search Code or Syllabus Title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex gap-2">
                  <select
                    value={filterProgram}
                    onChange={(e) => setFilterProgram(e.target.value)}
                    className="px-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 font-medium cursor-pointer"
                  >
                    <option value="All">All Programs</option>
                    <option value="BS Computer Science">BS Computer Science</option>
                    <option value="BS Engineering">BS Engineering</option>
                    <option value="BA Economics">BA Economics</option>
                    <option value="BS Nursing">BS Nursing</option>
                    <option value="BS Education">BS Education</option>
                  </select>

                  <select
                    value={filterSemester}
                    onChange={(e) => setFilterSemester(e.target.value)}
                    className="px-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 font-medium cursor-pointer"
                  >
                    <option value="All">All Semesters</option>
                    <option value="1st Semester">1st Semester</option>
                    <option value="2nd Semester">2nd Semester</option>
                    <option value="Summer">Summer Term</option>
                  </select>
                </div>
              </div>

              {/* Course Catalog Table */}
              <div className="overflow-x-auto border border-slate-100 rounded">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                      <th className="p-3 w-28">Subject Code</th>
                      <th className="p-3">Course Title</th>
                      <th className="p-3 text-center">Units</th>
                      <th className="p-3">Program/Dept</th>
                      <th className="p-3 text-center">Year / Term</th>
                      <th className="p-3">Pre-requisite(s)</th>
                      <th className="p-3">Instructor Assigned</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCourses.map(course => (
                      <tr key={course.code} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-mono font-bold text-primary">{course.code}</td>
                        <td className="p-3 font-semibold text-slate-800">{course.title}</td>
                        <td className="p-3 text-center font-bold font-mono">{course.units}</td>
                        <td className="p-3 text-slate-500 font-medium">{course.program}</td>
                        <td className="p-3 text-center font-mono text-slate-600">
                          Y{course.yearLevel} — {course.semester.replace(' Semester', 'S')}
                        </td>
                        <td className="p-3 font-mono font-semibold">
                          {course.prerequisites && course.prerequisites.length > 0 ? (
                            <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px]">
                              {course.prerequisites.join(', ')}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="p-3 font-sans italic text-slate-600">{course.facultyAssigned}</td>
                        <td className="p-3 text-right flex justify-end gap-1.5">
                          <button
                            onClick={() => handleEditClick(course)}
                            className="p-1 hover:bg-slate-100 rounded text-secondary transition cursor-pointer"
                            title="Edit syllabus"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(course.code)}
                            className="p-1 hover:bg-red-50 rounded text-danger transition cursor-pointer"
                            title="Delete module"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}

        </div>
      )}

      {/* VIEW 2: CURRICULUM MAP DISPLAY */}
      {activeTab === 'curriculum' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 space-y-6">
          
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-serif font-bold text-primary">Academic Curriculum Map Grid</h3>
              <p className="text-xs text-slate-500">Track and manage curriculum structure requirements of designated major plans</p>
            </div>
            
            <div>
              <select
                value={curriculumProgram}
                onChange={(e) => setCurriculumProgram(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-800 font-bold cursor-pointer"
              >
                <option value="BS Computer Science">BS Computer Science Map</option>
                <option value="BS Engineering">BS Engineering Map</option>
                <option value="BA Economics">BA Economics Map</option>
                <option value="BS Nursing">BS Nursing Map</option>
                <option value="BS Education">BS Education Map</option>
              </select>
            </div>
          </div>

          {/* Curriculum Mapping grid layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(year => (
              <div key={year} className="space-y-4 bg-slate-50 p-4 rounded-lg border border-slate-200 shadow-inner">
                <div className="text-center font-serif font-extrabold text-xs text-primary border-b border-primary/20 pb-1.5 uppercase tracking-wider">
                  Year Level {year}
                </div>

                {/* Semesters */}
                {['1st Semester', '2nd Semester'].map(sem => {
                  const mapped = courses.filter(c => c.program === curriculumProgram && c.yearLevel === year && c.semester === sem);
                  
                  return (
                    <div key={sem} className="space-y-2 bg-white p-3 rounded shadow-sm border border-slate-100">
                      <div className="text-[10px] font-bold text-secondary uppercase tracking-widest flex justify-between">
                        <span>{sem.replace(' Semester', ' Sem')}</span>
                        <span className="font-mono text-slate-400 font-normal">
                          {mapped.reduce((acc, c) => acc + c.units, 0)} Units
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {mapped.length === 0 ? (
                          <div className="text-[10px] text-slate-400 py-3 text-center border border-dashed border-slate-100 rounded italic">
                            Empty syllabus slot
                          </div>
                        ) : (
                          mapped.map(c => (
                            <div key={c.code} className="p-2 bg-slate-50 hover:bg-slate-100 rounded border border-slate-150 transition relative group text-left">
                              <span className="text-[10px] font-mono font-bold text-primary block">{c.code}</span>
                              <span className="text-[10px] font-medium text-slate-700 block leading-tight truncate">{c.title}</span>
                              <span className="text-[9px] font-bold text-slate-400 font-mono mt-0.5 block">{c.units} Academic Units</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}

              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
}
