/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, Shield, Award, Calendar, User, 
  Printer, Download, Sparkles, AlertCircle
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { Student, DiplomaApplication } from '../types';

interface DiplomaGeneratorProps {
  students: Student[];
  onAddDiplomaApplication: (app: DiplomaApplication) => void;
  onAddActivityLog: (text: string) => void;
  initialStudentId?: string; // Optional pre-selected student
}

export default function DiplomaGenerator({
  students,
  onAddDiplomaApplication,
  onAddActivityLog,
  initialStudentId = ''
}: DiplomaGeneratorProps) {
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(
    initialStudentId ? (students.find(s => s.id === initialStudentId) || null) : null
  );

  // Form Fields
  const [degreeName, setDegreeName] = useState('BACHELOR OF SCIENCE IN COMPUTER SCIENCE');
  const [majorName, setMajorName] = useState('Major in Software Engineering');
  const [graduationDate, setGraduationDate] = useState('2026-06-15');
  const [ceremonyType, setCeremonyType] = useState<'Regular Graduation' | 'In Absentia'>('Regular Graduation');
  const [honorsDesignation, setHonorsDesignation] = useState('None');
  
  // Signatories fields (Editable as requested)
  const [presidentName, setPresidentName] = useState('DR. JAMES WELLINGTON');
  const [registrarName, setRegistrarName] = useState('PROF. ELENA MARTINEZ');
  const [deanName, setDeanName] = useState('DEAN, COLLEGE OF COMPUTING');

  const [isGenerated, setIsGenerated] = useState(!!initialStudentId);

  // Auto-populate honors and degree based on student choice
  React.useEffect(() => {
    if (selectedStudent) {
      // Auto honors
      if (selectedStudent.gpa >= 3.9) setHonorsDesignation('Summa Cum Laude');
      else if (selectedStudent.gpa >= 3.7) setHonorsDesignation('Magna Cum Laude');
      else if (selectedStudent.gpa >= 3.5) setHonorsDesignation('Cum Laude');
      else setHonorsDesignation('None');

      // Auto degree
      if (selectedStudent.program === 'BS Computer Science') {
        setDegreeName('BACHELOR OF SCIENCE IN COMPUTER SCIENCE');
        setMajorName('Major in Software Engineering');
        setDeanName('DR. ALICE LOVELACE — COLLEGE OF COMPUTING');
      } else if (selectedStudent.program === 'BS Engineering') {
        setDegreeName('BACHELOR OF SCIENCE IN ELECTRICAL ENGINEERING');
        setMajorName('Major in Power Systems');
        setDeanName('DR. NIKOLA TESLA — COLLEGE OF ENGINEERING');
      } else if (selectedStudent.program === 'BA Economics') {
        setDegreeName('BACHELOR OF ARTS IN ECONOMICS');
        setMajorName('Major in Financial Economics');
        setDeanName('DR. EVELYN CARTER — COLLEGE OF LIBERAL ARTS');
      } else if (selectedStudent.program === 'BS Nursing') {
        setDegreeName('BACHELOR OF SCIENCE IN NURSING');
        setMajorName('Major in Critical Care');
        setDeanName('DR. FLORENCE GALE — COLLEGE OF NURSING');
      } else if (selectedStudent.program === 'BS Education') {
        setDegreeName('BACHELOR OF SCIENCE IN SECONDARY EDUCATION');
        setMajorName('Major in Mathematics');
        setDeanName('DR. JOHN DEWEY — COLLEGE OF EDUCATION');
      }
    }
  }, [selectedStudent]);

  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    return students.filter(s => 
      `${s.firstName} ${s.lastName} ${s.id}`.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    setSearchQuery('');
    setIsGenerated(false);
  };

  // Date parsing helper
  const parsedDate = useMemo(() => {
    if (!graduationDate) return { day: '15th', month: 'June', year: '2026' };
    const dateObj = new Date(graduationDate);
    
    // ordinal suffixes
    const day = dateObj.getDate();
    let suffix = 'th';
    if (day === 1 || day === 21 || day === 31) suffix = 'st';
    else if (day === 2 || day === 22) suffix = 'nd';
    else if (day === 3 || day === 23) suffix = 'rd';

    const month = dateObj.toLocaleString('default', { month: 'long' });
    const year = dateObj.getFullYear();

    return {
      day: `${day}${suffix}`,
      month,
      year: String(year)
    };
  }, [graduationDate]);

  const handleGenerateDiploma = () => {
    if (!selectedStudent) return;

    const newApp: DiplomaApplication = {
      id: `DPL-2026-${Date.now().toString().slice(-4)}`,
      studentId: selectedStudent.id,
      studentName: `${selectedStudent.firstName} ${selectedStudent.lastName}`,
      degree: degreeName,
      gradDate: graduationDate,
      ceremony: ceremonyType,
      honors: honorsDesignation,
      presidentName,
      registrarName,
      deanName,
      status: 'Issued',
      timestamp: new Date().toLocaleString()
    };

    onAddDiplomaApplication(newApp);
    onAddActivityLog(`Diploma certificate issued for ${selectedStudent.firstName} ${selectedStudent.lastName}`);
    setIsGenerated(true);
  };

  // html2canvas PNG download
  const handleDownloadPng = () => {
    const element = document.getElementById('diploma-parchment-frame');
    if (!element) return;

    html2canvas(element, {
      scale: 3, // High-DPI print quality capture
      useCORS: true,
      backgroundColor: '#FDF8EC'
    }).then(canvas => {
      const link = document.createElement('a');
      link.download = `Diploma_${selectedStudent?.id || 'Certificate'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 font-sans print:m-0 print:p-0">
      
      {/* Parameter Selection panel (Hidden on Print) */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-6 no-print">
        <div className="pb-3 border-b border-slate-100">
          <h2 className="text-base font-serif font-bold text-primary">Official Academic Diploma Generator</h2>
          <p className="text-xs text-slate-500">Formulate Latin credentials, configure president / dean signatories, and export gold-embossed diplomas</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Col 1: Student selection & parameters */}
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Graduating Student dossier</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input 
                  type="text"
                  placeholder="ID Number or Surname..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-primary"
                />
              </div>

              {searchResults.length > 0 && (
                <div className="bg-white border border-slate-200 rounded shadow-sm max-h-36 overflow-y-auto mt-1 divide-y divide-slate-100 z-20 relative">
                  {searchResults.map(student => (
                    <button
                      key={student.id}
                      onClick={() => handleSelectStudent(student)}
                      className="w-full text-left p-2 hover:bg-slate-50 text-xs flex justify-between items-center cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800">{student.lastName}, {student.firstName}</span>
                      <span className="font-mono text-primary font-bold">{student.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedStudent ? (
              <div className="bg-amber-50/50 p-3 rounded border border-amber-200 space-y-1 text-xs">
                <p className="font-serif font-bold text-primary text-sm">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                <p className="text-slate-500 font-mono font-bold">ID: {selectedStudent.id}</p>
                <p className="text-slate-600 font-semibold">{selectedStudent.program}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">CGPA: {selectedStudent.gpa.toFixed(2)} / Status: {selectedStudent.status}</p>
              </div>
            ) : (
              <div className="p-6 text-center border border-dashed border-slate-200 text-slate-400 text-xs rounded bg-slate-50">
                Please search and select a graduating candidate first.
              </div>
            )}
          </div>

          {/* Col 2: Degree text mapping */}
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Conferred Degree Title</label>
              <input 
                type="text"
                value={degreeName}
                onChange={(e) => setDegreeName(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs font-serif text-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Major Specialization</label>
              <input 
                type="text"
                value={majorName}
                onChange={(e) => setMajorName(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Grad Date</label>
                <input 
                  type="date"
                  value={graduationDate}
                  onChange={(e) => setGraduationDate(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Honors</label>
                <select
                  value={honorsDesignation}
                  onChange={(e) => setHonorsDesignation(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs cursor-pointer"
                >
                  <option value="None">None</option>
                  <option value="Cum Laude">Cum Laude</option>
                  <option value="Magna Cum Laude">Magna Cum Laude</option>
                  <option value="Summa Cum Laude">Summa Cum Laude</option>
                </select>
              </div>
            </div>
          </div>

          {/* Col 3: Signatory customization */}
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">University President Signature</label>
              <input 
                type="text"
                value={presidentName}
                onChange={(e) => setPresidentName(e.target.value.toUpperCase())}
                className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">University Registrar Signature</label>
              <input 
                type="text"
                value={registrarName}
                onChange={(e) => setRegistrarName(e.target.value.toUpperCase())}
                className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">College Dean Signature</label>
              <input 
                type="text"
                value={deanName}
                onChange={(e) => setDeanName(e.target.value.toUpperCase())}
                className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-primary focus:outline-none font-semibold"
              />
            </div>

            <button
              onClick={handleGenerateDiploma}
              disabled={!selectedStudent}
              className="w-full py-2 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-xs rounded transition shadow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Generate Certificate Canvas
            </button>
          </div>

        </div>
      </div>

      {/* Diploma Parchment Certificate Display */}
      {isGenerated && selectedStudent && (
        <div className="space-y-4">
          
          {/* Action Row */}
          <div className="flex justify-between items-center bg-white border border-slate-200 p-4 rounded-lg shadow-sm no-print">
            <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded border border-amber-200 font-medium">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>For parchment effects, please use the <strong>Save high-res PNG</strong> button or print layout settings.</span>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleDownloadPng}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded text-xs font-bold shadow-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-secondary" />
                <span>Save High-Res PNG Certificate</span>
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-slate-800 text-white rounded text-xs font-serif font-bold shadow cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-secondary" />
                <span>Print Certified Parchment (PDF)</span>
              </button>
            </div>
          </div>

          {/* PARCHMENT SHEET FRAME */}
          <div className="bg-slate-900 p-8 rounded-lg flex items-center justify-center print:bg-white print:p-0 overflow-x-auto">
            <div 
              id="diploma-parchment-frame"
              className="relative w-[842px] h-[595px] bg-[#FDF8EC] text-slate-900 border-[16px] border-[#1E3A5F] p-12 flex flex-col justify-between items-center text-center shadow-2xl relative select-none print:border-[#1E3A5F] print:shadow-none print:m-0"
              style={{
                boxShadow: 'inset 0 0 40px rgba(139,94,26,0.15)',
                fontFamily: '"Merriweather", Georgia, serif'
              }}
            >
              
              {/* Ornate corner flourishes via CSS */}
              <div className="absolute top-4 left-4 w-12 h-12 border-t-4 border-l-4 border-secondary pointer-events-none" />
              <div className="absolute top-4 right-4 w-12 h-12 border-t-4 border-r-4 border-secondary pointer-events-none" />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-b-4 border-l-4 border-secondary pointer-events-none" />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-b-4 border-r-4 border-secondary pointer-events-none" />

              {/* Ornate Inner Double line Border */}
              <div className="absolute inset-2 border-2 border-dashed border-secondary/40 pointer-events-none" />

              {/* Header crest */}
              <div className="flex flex-col items-center space-y-1">
                <div className="w-12 h-14 bg-primary rounded-b-full flex items-center justify-center border border-secondary relative">
                  <Shield className="w-7 h-7 text-secondary" strokeWidth={1.5} />
                  <div className="absolute bottom-1 text-[5px] text-white font-mono tracking-widest font-bold">1952</div>
                </div>
                <h2 className="text-xl font-bold text-primary uppercase tracking-widest mt-2 font-academic">Greenfield University</h2>
                <p className="text-[9px] tracking-widest text-slate-500 uppercase font-semibold font-sans">Greenfield City, Luzon, Philippines</p>
              </div>

              {/* Conferred statement */}
              <div className="space-y-1 text-xs italic text-slate-600 font-sans mt-3">
                <p>To all who read these presents, Greetings.</p>
                <p>Be it known that the Board of Trustees, upon recommendations of the University Senate, hereby confers upon</p>
              </div>

              {/* Graduate student Name */}
              <div className="my-2">
                <h1 className="text-3xl font-extrabold text-primary uppercase tracking-wider font-academic border-b-2 border-secondary/20 pb-1 px-8 inline-block">
                  {selectedStudent.firstName} {selectedStudent.lastName}
                </h1>
                {honorsDesignation !== 'None' && (
                  <p className="text-xs font-bold text-secondary uppercase tracking-widest mt-1.5 font-sans">
                    ★ {honorsDesignation} ★
                  </p>
                )}
              </div>

              {/* Conferred degree */}
              <div className="space-y-1 mt-1">
                <p className="text-xs italic text-slate-600 font-sans">who has satisfactorily completed the courses of study prescribed for the degree of</p>
                <h3 className="text-lg font-bold text-secondary tracking-wide uppercase font-academic">
                  {degreeName}
                </h3>
                <p className="text-xs font-bold text-slate-500 tracking-wider font-sans uppercase">
                  {majorName}
                </p>
                <p className="text-[11px] italic text-slate-600 font-sans">with all the rights, privileges, and responsibilities thereunto appertaining.</p>
              </div>

              {/* Date details */}
              <p className="text-xs text-slate-700 font-sans mt-3">
                Given at Greenfield City, Philippines, this <strong className="font-serif">{parsedDate.day}</strong> day of <strong className="font-serif">{parsedDate.month}</strong>, in the year <strong className="font-serif">{parsedDate.year}</strong>.
              </p>

              {/* Latin motto stamp & Ornate stamp */}
              <div className="absolute left-16 bottom-14 flex items-center gap-3">
                {/* CSS Gold Stamp Seal */}
                <div className="w-16 h-16 rounded-full bg-secondary border-4 border-dashed border-white shadow-md flex items-center justify-center relative transform rotate-12">
                  <div className="text-[7px] text-white font-bold leading-tight uppercase font-sans text-center">
                    LUX ET VERITAS <br />
                    <span className="text-[5px]">SEAL 1952</span>
                  </div>
                </div>
                <p className="text-[9px] italic text-slate-500 tracking-wider max-w-28 text-left font-sans leading-snug">
                  "Lux et Veritas" <br /> Light and Truth
                </p>
              </div>

              {/* Signatures */}
              <div className="w-full flex justify-between px-16 text-center font-sans mt-6">
                
                {/* President */}
                <div className="space-y-1">
                  <p className="font-serif italic text-primary text-xs font-bold font-academic">{presidentName}</p>
                  <div className="w-32 border-t border-slate-400 mx-auto" />
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">University President</p>
                </div>

                {/* Dean */}
                <div className="space-y-1 self-end">
                  <p className="font-serif italic text-primary text-xs font-bold font-academic">DR. EVALYN CARTER</p>
                  <div className="w-32 border-t border-slate-400 mx-auto" />
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">College Dean</p>
                </div>

                {/* Registrar */}
                <div className="space-y-1">
                  <p className="font-serif italic text-primary text-xs font-bold font-academic">{registrarName}</p>
                  <div className="w-32 border-t border-slate-400 mx-auto" />
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">University Registrar</p>
                </div>

              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
