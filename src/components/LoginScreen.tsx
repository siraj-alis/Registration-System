/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, BookOpen, Flame, GraduationCap, Lock, User, Info } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (username: string, role: 'Admin' | 'Student' | 'Faculty' | 'Dean') => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Admin' | 'Student' | 'Faculty' | 'Dean'>('Admin');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }

    // Direct credential check
    if (role === 'Admin' && username === 'admin' && password === 'admin123') {
      onLogin(username, 'Admin');
    } else if (role === 'Student' && username === 'student' && password === 'student123') {
      onLogin(username, 'Student');
    } else if (role === 'Dean' && username === 'dean' && password === 'dean123') {
      onLogin(username, 'Dean');
    } else if (role === 'Faculty' && username === 'faculty' && password === 'faculty123') {
      onLogin(username, 'Faculty');
    } else {
      setError('Invalid credentials for the selected role.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface relative overflow-hidden font-sans p-4">
      {/* Background Watermark seal */}
      <div className="absolute -right-32 -bottom-32 w-96 h-96 opacity-5 pointer-events-none text-primary">
        <Shield className="w-full h-full" strokeWidth={1} />
      </div>
      <div className="absolute -left-32 -top-32 w-96 h-96 opacity-5 pointer-events-none text-primary">
        <GraduationCap className="w-full h-full" strokeWidth={1} />
      </div>

      <div className="w-full max-w-md bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden relative z-10 transition-all duration-300 hover:shadow-2xl">
        <div className="p-8">
          
          {/* Custom CSS University Crest */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative w-24 h-28 bg-primary rounded-b-full flex flex-col items-center justify-center shadow-lg border-2 border-secondary overflow-hidden">
              {/* Crest Top Bar */}
              <div className="absolute top-0 w-full h-2 bg-secondary" />
              {/* Shield details */}
              <div className="flex flex-col items-center text-secondary mt-1">
                <Flame className="w-8 h-8 text-secondary animate-pulse" fill="currentColor" />
                <BookOpen className="w-8 h-8 text-white mt-1" />
              </div>
              <div className="absolute bottom-2 text-[8px] tracking-widest text-secondary font-bold">1952</div>
            </div>
            
            <h1 className="mt-4 text-center text-2xl font-serif font-bold text-primary tracking-tight">
              Greenfield University
            </h1>
            <p className="text-center text-xs font-semibold tracking-wider text-secondary uppercase mt-1">
              Office of the Registrar
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-600 flex items-start gap-2">
                <span className="font-bold text-sm leading-none">!</span>
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1" htmlFor="role">
                User Role
              </label>
              <div className="relative">
                <select
                  id="role"
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value as any);
                    setError('');
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent cursor-pointer"
                >
                  <option value="Admin">Registrar Admin</option>
                  <option value="Student">Student Portal</option>
                  <option value="Faculty">Faculty</option>
                  <option value="Dean">Dean Of College</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1" htmlFor="username">
                Username / ID
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={role === 'Student' ? 'STU-2023-0001 or student' : 'e.g. admin'}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider" htmlFor="password">
                  Password
                </label>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Please contact Greenfield IT Helpdesk at helpdesk@greenfield.edu to reset your password.');
                  }}
                  className="text-xs text-secondary hover:underline"
                >
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>

            <button
              id="login-btn"
              type="submit"
              className="w-full py-2.5 px-4 bg-primary hover:bg-slate-800 text-white font-serif font-bold text-sm tracking-wide rounded shadow transition duration-200 flex items-center justify-center gap-2 cursor-pointer mt-6 border-b-2 border-slate-900"
            >
              Sign In to Registrar Systems
            </button>
          </form>

          {/* Quick Demo Credentials Help */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="bg-slate-50 p-3 rounded border border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                <Info className="w-3.5 h-3.5 text-secondary" />
                <span>Demo Access Credentials</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 font-mono">
                <div>
                  <span className="font-bold text-primary">Admin:</span>
                  <div className="bg-white px-1.5 py-0.5 rounded border border-slate-200 mt-0.5">
                    user: admin <br /> pass: admin123
                  </div>
                </div>
                <div>
                  <span className="font-bold text-primary">Student:</span>
                  <div className="bg-white px-1.5 py-0.5 rounded border border-slate-200 mt-0.5">
                    user: student <br /> pass: student123
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
