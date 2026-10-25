import React, { useState } from 'react';
import { ShieldCheck, User, Menu, X } from 'lucide-react';
import { PageType } from '../types';

interface NavbarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  applicantName?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, applicantName }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: PageType) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        
        {/* Left: Shield/Checkmark Logo & Project Name */}
        <button
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#10233F] flex items-center justify-center text-white shadow-xs group-hover:bg-[#2457C5] transition-colors">
            <ShieldCheck className="w-5 h-5 text-[#12B8A6]" />
          </div>
          <span className="text-xl font-bold text-[#10233F] tracking-tight">
            LoanSure <span className="text-[#2457C5]">AI</span>
          </span>
        </button>

        {/* Right: Home, Sign In, Sign Up, Human/profile icon */}
        <nav className="hidden md:flex items-center gap-7">
          <button
            onClick={() => handleNav('home')}
            className={`text-sm font-semibold transition-colors cursor-pointer ${
              currentPage === 'home'
                ? 'text-[#2457C5]'
                : 'text-slate-600 hover:text-[#10233F]'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => handleNav('signin')}
            className={`text-sm font-semibold transition-colors cursor-pointer ${
              currentPage === 'signin'
                ? 'text-[#2457C5]'
                : 'text-slate-600 hover:text-[#10233F]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => handleNav('signup')}
            className={`text-sm font-semibold transition-colors cursor-pointer ${
              currentPage === 'signup'
                ? 'text-[#2457C5]'
                : 'text-slate-600 hover:text-[#10233F]'
            }`}
          >
            Sign Up
          </button>
          <button
            onClick={() => handleNav(applicantName ? 'applicant-home' : 'signin')}
            className={`w-9 h-9 rounded-full ${
              applicantName ? 'bg-blue-50 text-[#2457C5] border-blue-200' : 'bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-[#2457C5]'
            } border border-slate-200 flex items-center justify-center transition-colors cursor-pointer`}
            title={applicantName ? `Signed in as ${applicantName}` : 'Account / Sign In'}
            aria-label="Account Profile"
          >
            <User className="w-4 h-4" />
          </button>
        </nav>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => handleNav(applicantName ? 'applicant-home' : 'signin')}
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200"
            aria-label="Account"
          >
            <User className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 hover:text-slate-900 rounded-lg"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <button
            onClick={() => handleNav('home')}
            className={`w-full text-left py-2 px-3 text-sm font-semibold rounded-lg ${
              currentPage === 'home' ? 'bg-blue-50 text-[#2457C5]' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => handleNav('signin')}
            className={`w-full text-left py-2 px-3 text-sm font-semibold rounded-lg ${
              currentPage === 'signin' ? 'bg-blue-50 text-[#2457C5]' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => handleNav('signup')}
            className={`w-full text-left py-2 px-3 text-sm font-semibold rounded-lg ${
              currentPage === 'signup' ? 'bg-blue-50 text-[#2457C5]' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Sign Up
          </button>
        </div>
      )}
    </header>
  );
};
