import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { PageType } from '../types';

interface FooterProps {
  onNavigate: (page: PageType) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#10233F] text-slate-300 pt-14 pb-10 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          
          {/* Section 1: LoanSure AI */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#2457C5] flex items-center justify-center text-white">
                <ShieldCheck className="w-4 h-4 text-[#12B8A6]" />
              </div>
              <span className="font-bold text-white text-base tracking-tight">LoanSure AI</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-assisted loan document verification for a simpler, more organized review process.
            </p>
          </div>

          {/* Section 2: Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Navigation</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('signin')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('signup')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Sign Up
                </button>
              </li>
            </ul>
          </div>

          {/* Section 3: Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Contact</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <span className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Contact Us
                </span>
              </li>
              <li>
                <span className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Email Support
                </span>
              </li>
            </ul>
          </div>

          {/* Section 4: Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Support</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <span className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Help Center
                </span>
              </li>
              <li>
                <span className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  FAQs
                </span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright notice */}
        <div className="pt-6 text-center text-xs text-slate-400">
          <p>© 2026 LoanSure AI.</p>
        </div>
      </div>
    </footer>
  );
};
