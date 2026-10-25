import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { PageType } from '../types';

interface HomePageProps {
  onNavigate: (page: PageType) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="flex-1 flex flex-col justify-center bg-[#F5F7FB]">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Text & Start Application Button */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2457C5]">
              <ShieldCheck className="w-4 h-4 text-[#12B8A6]" />
              <span>Intelligent Loan Document Verification</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#10233F] tracking-tight leading-[1.18] text-balance">
              Your Documents. Our Intelligence. A Smarter Loan Journey.
            </h1>

            <p className="text-base sm:text-lg text-[#667085] leading-relaxed max-w-xl">
              LoanSure AI simplifies loan document verification by checking the consistency of income, salary, and address information.
            </p>

            <div className="pt-2">
              <button
                onClick={() => onNavigate('signin')}
                className="px-7 py-3.5 bg-[#2457C5] hover:bg-[#1a44a1] text-white font-bold rounded-xl shadow-sm hover:shadow-md transition-all flex items-center gap-2 text-sm cursor-pointer"
              >
                <span>Start Application</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Relevant Banking Image */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto rounded-2xl overflow-hidden border border-slate-200/80 shadow-lg bg-white">
              <img
                src="/src/assets/images/loan_doc_verification_1792941890564.jpg"
                alt="AI Loan Document Verification and Secure Banking"
                className="w-full h-auto object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
