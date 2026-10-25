import React, { useState } from 'react';
import { 
  User, 
  Building2, 
  ArrowLeft, 
  Info, 
  Lock, 
  Mail, 
  BadgeCheck, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertTriangle 
} from 'lucide-react';
import { PageType } from '../types';

interface SignUpPageProps {
  onNavigate: (page: PageType) => void;
}

export const SignUpPage: React.FC<SignUpPageProps> = ({ onNavigate }) => {
  // Active role tab: 'applicant' | 'employee'
  const [activeRole, setActiveRole] = useState<'applicant' | 'employee'>('applicant');

  // Separate states for Applicant Sign Up
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPassword, setApplicantPassword] = useState('');
  const [applicantConfirmPassword, setApplicantConfirmPassword] = useState('');
  const [showApplicantPassword, setShowApplicantPassword] = useState(false);
  const [showApplicantConfirmPassword, setShowApplicantConfirmPassword] = useState(false);

  // Separate states for Employee Sign Up
  const [employeeFullName, setEmployeeFullName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [employeeOfficialEmail, setEmployeeOfficialEmail] = useState('');
  const [employeePassword, setEmployeePassword] = useState('');
  const [employeeConfirmPassword, setEmployeeConfirmPassword] = useState('');
  const [showEmployeePassword, setShowEmployeePassword] = useState(false);
  const [showEmployeeConfirmPassword, setShowEmployeeConfirmPassword] = useState(false);

  // Notice banners
  const [feedbackMessage, setFeedbackMessage] = useState<{ role: 'applicant' | 'employee'; text: string } | null>(null);

  const handleApplicantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (applicantPassword !== applicantConfirmPassword) {
      alert('Applicant passwords do not match. Please verify your passwords.');
      return;
    }
    setFeedbackMessage({
      role: 'applicant',
      text: 'Registration is not configured yet. This is an academic frontend prototype.',
    });
  };

  const handleEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (employeePassword !== employeeConfirmPassword) {
      alert('Bank employee passwords do not match. Please verify your passwords.');
      return;
    }
    setFeedbackMessage({
      role: 'employee',
      text: 'Registration is not configured yet. This is an academic frontend prototype. In a production system, employee access requires administrator authorization.',
    });
  };

  return (
    <div className="flex-1 bg-[#F5F7FB] py-12 sm:py-16">
      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Navigation & Breadcrumb Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#2457C5] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Home</span>
          </button>
        </div>

        {/* Page Title */}
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#10233F] tracking-tight">
            Create Your LoanSure AI Account
          </h1>
        </div>

        {/* Global Feedback Banner if submitted */}
        {feedbackMessage && (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <Info className="w-4 h-4 text-[#2457C5] shrink-0" />
              <span>
                <strong>{feedbackMessage.role === 'applicant' ? 'Applicant Portal' : 'Bank Employee Portal'}:</strong> {feedbackMessage.text}
              </span>
            </div>
            <button
              onClick={() => setFeedbackMessage(null)}
              className="text-xs text-blue-700 hover:text-blue-900 font-bold ml-2 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Role Selector Tabs (Matches Sign In appearance) */}
        <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-200/70 rounded-2xl border border-slate-200">
          
          {/* Tab 1: Applicant */}
          <button
            type="button"
            onClick={() => {
              setActiveRole('applicant');
              setFeedbackMessage(null);
            }}
            className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
              activeRole === 'applicant'
                ? 'bg-white text-[#10233F] shadow-sm font-bold border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 font-medium'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                activeRole === 'applicant'
                  ? 'bg-blue-50 text-[#2457C5]'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              <User className="w-4 h-4" />
            </div>
            <span className="text-xs sm:text-sm font-semibold">Applicant</span>
          </button>

          {/* Tab 2: Bank Employee */}
          <button
            type="button"
            onClick={() => {
              setActiveRole('employee');
              setFeedbackMessage(null);
            }}
            className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
              activeRole === 'employee'
                ? 'bg-white text-[#10233F] shadow-sm font-bold border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 font-medium'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                activeRole === 'employee'
                  ? 'bg-teal-50 text-[#12B8A6]'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              <Building2 className="w-4 h-4" />
            </div>
            <span className="text-xs sm:text-sm font-semibold">Bank Employee</span>
          </button>
        </div>

        {/* Centered Sign Up Form Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
          
          {/* Portal Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  activeRole === 'applicant'
                    ? 'bg-blue-50 text-[#2457C5] border border-blue-100'
                    : 'bg-teal-50 text-[#12B8A6] border border-teal-100'
                }`}
              >
                {activeRole === 'applicant' ? (
                  <User className="w-5 h-5" />
                ) : (
                  <Building2 className="w-5 h-5" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#10233F]">
                  {activeRole === 'applicant' ? 'Applicant Sign Up' : 'Bank Employee Sign Up'}
                </h2>
              </div>
            </div>

            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                activeRole === 'applicant'
                  ? 'bg-blue-50 text-[#2457C5]'
                  : 'bg-teal-50 text-[#12B8A6]'
              }`}
            >
              {activeRole === 'applicant' ? 'Applicant' : 'Employee'}
            </span>
          </div>

          {/* FORM: APPLICANT SIGN UP */}
          {activeRole === 'applicant' && (
            <form id="applicant-signup-form" onSubmit={handleApplicantSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2457C5] focus:border-transparent bg-slate-50/50 focus:bg-white transition-all text-[#182230]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    placeholder="applicant@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2457C5] focus:border-transparent bg-slate-50/50 focus:bg-white transition-all text-[#182230]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Create Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showApplicantPassword ? 'text' : 'password'}
                    required
                    value={applicantPassword}
                    onChange={(e) => setApplicantPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2457C5] focus:border-transparent bg-slate-50/50 focus:bg-white transition-all text-[#182230]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApplicantPassword(!showApplicantPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showApplicantPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showApplicantConfirmPassword ? 'text' : 'password'}
                    required
                    value={applicantConfirmPassword}
                    onChange={(e) => setApplicantConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2457C5] focus:border-transparent bg-slate-50/50 focus:bg-white transition-all text-[#182230]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApplicantConfirmPassword(!showApplicantConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showApplicantConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-[#2457C5] hover:bg-[#1a44a1] text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                >
                  <span>Create Applicant Account</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* FORM: BANK EMPLOYEE SIGN UP */}
          {activeRole === 'employee' && (
            <form id="employee-signup-form" onSubmit={handleEmployeeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Employee Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={employeeFullName}
                    onChange={(e) => setEmployeeFullName(e.target.value)}
                    placeholder="e.g. Rajesh Nair"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#12B8A6] focus:border-transparent bg-slate-50/50 focus:bg-white transition-all text-[#182230]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Employee ID
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <BadgeCheck className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      placeholder="EMP-XXXXX"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#12B8A6] focus:border-transparent bg-slate-50/50 focus:bg-white transition-all text-[#182230]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Official Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      value={employeeOfficialEmail}
                      onChange={(e) => setEmployeeOfficialEmail(e.target.value)}
                      placeholder="r.nair@bank.com"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#12B8A6] focus:border-transparent bg-slate-50/50 focus:bg-white transition-all text-[#182230]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Create Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showEmployeePassword ? 'text' : 'password'}
                    required
                    value={employeePassword}
                    onChange={(e) => setEmployeePassword(e.target.value)}
                    placeholder="Create employee password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#12B8A6] focus:border-transparent bg-slate-50/50 focus:bg-white transition-all text-[#182230]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEmployeePassword(!showEmployeePassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showEmployeePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showEmployeeConfirmPassword ? 'text' : 'password'}
                    required
                    value={employeeConfirmPassword}
                    onChange={(e) => setEmployeeConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#12B8A6] focus:border-transparent bg-slate-50/50 focus:bg-white transition-all text-[#182230]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEmployeeConfirmPassword(!showEmployeeConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showEmployeeConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Role Authorization Notice */}
              <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Authorization Notice:</strong> Bank employee registration requires subsequent administrative authorization before access is granted.
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-[#10233F] hover:bg-[#1a345c] text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                >
                  <span>Register as Bank Employee</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* Bottom Card Footer with Sign In Link */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            {activeRole === 'applicant' ? (
              <button
                type="button"
                onClick={() => onNavigate('signin')}
                className="text-[#2457C5] hover:underline font-semibold cursor-pointer"
              >
                Already have an account? Sign In
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('signin')}
                className="text-[#12B8A6] hover:underline font-semibold cursor-pointer"
              >
                Already registered? Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>

        </div>

        {/* Quick Switch Helper Box */}
        <div className="bg-slate-100/80 rounded-xl p-3.5 border border-slate-200 text-center text-xs text-slate-600 flex items-center justify-center gap-2">
          <span>Looking for {activeRole === 'applicant' ? 'employee' : 'applicant'} registration?</span>
          <button
            type="button"
            onClick={() => setActiveRole(activeRole === 'applicant' ? 'employee' : 'applicant')}
            className="font-bold text-[#10233F] hover:underline cursor-pointer"
          >
            Switch to {activeRole === 'applicant' ? 'Bank Employee Sign Up' : 'Applicant Sign Up'} →
          </button>
        </div>

      </div>
    </div>
  );
};
