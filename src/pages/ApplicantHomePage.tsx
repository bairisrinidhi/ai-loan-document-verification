import React, { useRef } from 'react';
import { 
  User, 
  UploadCloud, 
  ShieldCheck, 
  UserCheck, 
  CheckCircle2, 
  ArrowLeft, 
  LogOut, 
  ArrowRight, 
  Info, 
  FileText, 
  Clock, 
  Calculator, 
  Bell, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import { PageType, ApplicationRecord } from '../types';
import { WhatIfLoanSimulator } from '../components/WhatIfLoanSimulator';

interface ApplicantHomePageProps {
  applicantName: string;
  hasApplication: boolean;
  application: ApplicationRecord | null;
  onNavigate: (page: PageType) => void;
  onLogout: () => void;
}

export const ApplicantHomePage: React.FC<ApplicantHomePageProps> = ({
  applicantName,
  hasApplication,
  application,
  onNavigate,
  onLogout,
}) => {
  const simulatorRef = useRef<HTMLDivElement>(null);
  const displayName = applicantName.trim() || 'Applicant';

  const steps = [
    {
      num: 1,
      title: 'Personal Details',
      desc: 'Provide your basic personal information, employment, and loan requirements.',
      icon: User,
    },
    {
      num: 2,
      title: 'Upload Documents',
      desc: 'Upload salary slip, bank statement, income certificate, and address proof PDF files.',
      icon: UploadCloud,
    },
    {
      num: 3,
      title: 'Document Verification',
      desc: 'Our Document Agent checks document consistency and calculates annual income.',
      icon: ShieldCheck,
    },
    {
      num: 4,
      title: 'Bank Employee Review',
      desc: 'An authorized bank employee reviews your application and underwriting criteria.',
      icon: UserCheck,
    },
    {
      num: 5,
      title: 'Loan Decision',
      desc: 'View your official loan decision once recorded by bank personnel.',
      icon: CheckCircle2,
    },
  ];

  const handleStartApplication = () => {
    onNavigate('loan-application');
  };

  const handleViewApplication = () => {
    onNavigate('application-results');
  };

  const scrollToSimulator = () => {
    simulatorRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Convert monthly income string to number if available
  const applicantIncome = application?.personalDetails?.employment?.monthlyIncome
    ? parseFloat(application.personalDetails.employment.monthlyIncome)
    : undefined;

  const currentOutstanding = application?.personalDetails?.previousLoans?.outstandingAmount
    ? parseFloat(application.personalDetails.previousLoans.outstandingAmount)
    : undefined;

  const currentMonthlyEmi = application?.personalDetails?.previousLoans?.monthlyEmi
    ? parseFloat(application.personalDetails.previousLoans.monthlyEmi)
    : undefined;

  // Actual progress calculation based on application data
  const currentStep = hasApplication && application ? (application.timelineStage || 2) : 0;

  // Build real notifications based strictly on actual application state
  const notifications = [];
  if (hasApplication && application) {
    notifications.push({
      id: 'notif-submit',
      title: 'Application Submitted',
      message: `Your application (${application.applicationId}) was submitted on ${application.submissionDate}.`,
      date: application.submissionDate,
      type: 'success' as const,
    });

    if (application.documentVerificationStatus.includes('Completed')) {
      notifications.push({
        id: 'notif-verify',
        title: 'Document Consistency Check Finished',
        message: 'The Document Agent has completed the initial cross-document consistency checks.',
        date: application.submissionDate,
        type: 'info' as const,
      });
    }

    if (application.status === 'Additional Information Required') {
      notifications.push({
        id: 'notif-info-req',
        title: 'Additional Information Requested',
        message: 'Bank underwriting requires clarification or replacement of a submitted document.',
        date: application.submissionDate,
        type: 'warning' as const,
      });
    }

    if (application.finalDecision) {
      notifications.push({
        id: 'notif-decision',
        title: 'Final Underwriting Decision Recorded',
        message: `An authorized bank officer recorded: ${application.finalDecision}.`,
        date: application.submissionDate,
        type: 'info' as const,
      });
    }
  }

  return (
    <div className="flex-1 bg-[#F5F7FB] py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Navigation Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#2457C5] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleViewApplication}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2457C5] hover:text-[#1a44a1] transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>View My Application</span>
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Personalized Greeting */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#10233F] tracking-tight">
            Hi, {displayName}!
          </h1>
          <p className="text-sm sm:text-base text-[#667085]">
            Welcome to LoanSure AI. Manage your loan application and track its progress in one place.
          </p>
        </div>

        {/* THREE MAIN QUICK ACCESS OPTIONS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Option 1: Start Loan Application */}
          <button
            onClick={handleStartApplication}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-[#2457C5] shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2457C5] group-hover:bg-[#2457C5] group-hover:text-white transition-colors flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#10233F]">
                {hasApplication ? 'Start New Application' : 'Start Loan Application'}
              </h3>
              <p className="text-xs text-[#667085] leading-relaxed">
                Provide personal details, loan requirements, and upload verification PDFs.
              </p>
            </div>
            <div className="pt-4 flex items-center gap-1 text-xs font-semibold text-[#2457C5]">
              <span>Begin Application</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Option 2: View My Application */}
          <button
            onClick={handleViewApplication}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-[#2457C5] shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2457C5] group-hover:bg-[#2457C5] group-hover:text-white transition-colors flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#10233F]">
                View My Application
              </h3>
              <p className="text-xs text-[#667085] leading-relaxed">
                Track verification progress, review consistency checks, and view decision status.
              </p>
            </div>
            <div className="pt-4 flex items-center gap-1 text-xs font-semibold text-[#2457C5]">
              <span>{hasApplication ? 'Track Application' : 'View Status'}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Option 3: What-If Loan Simulator */}
          <button
            onClick={scrollToSimulator}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-[#2457C5] shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2457C5] group-hover:bg-[#2457C5] group-hover:text-white transition-colors flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#10233F]">
                What-If Loan Simulator
              </h3>
              <p className="text-xs text-[#667085] leading-relaxed">
                Estimate how monthly EMI payments affect your disposable income and debt ratio.
              </p>
            </div>
            <div className="pt-4 flex items-center gap-1 text-xs font-semibold text-[#2457C5]">
              <span>Open Simulator</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

        </div>

        {/* NOTIFICATIONS AREA */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#2457C5]" />
              <h2 className="text-sm font-bold text-[#10233F]">
                Applicant Notifications
              </h2>
            </div>
            {notifications.length > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#2457C5] border border-blue-200">
                {notifications.length} update{notifications.length > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {notifications.length > 0 ? (
            <div className="space-y-2.5">
              {notifications.map((notif) => (
                <div 
                  key={notif.id}
                  className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                    notif.type === 'success' 
                      ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' 
                      : notif.type === 'warning'
                      ? 'bg-amber-50/60 border-amber-200 text-amber-900'
                      : 'bg-blue-50/60 border-blue-200 text-blue-900'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="font-bold block">{notif.title}</span>
                    <p className="text-[11px] opacity-90">{notif.message}</p>
                  </div>
                  <span className="text-[10px] opacity-60 shrink-0 font-mono">{notif.date}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
              No new notifications. When you submit your loan documents, updates on verification and review will appear here.
            </div>
          )}
        </div>

        {/* Section: Simple Five-Step Loan Process with Actual Progress */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-8">
          
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-[#10233F] tracking-tight">
                Five-Step Loan Process
              </h2>
              <p className="text-xs text-[#667085]">
                {hasApplication 
                  ? `Application in progress (Stage ${currentStep} of 5)` 
                  : 'Complete these five simple steps to apply for your loan.'}
              </p>
            </div>
            {hasApplication && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-[#2457C5] border border-blue-200">
                Active Application #{application?.applicationId}
              </span>
            )}
          </div>

          {/* Stepper with actual progress */}
          <div>
            {/* Desktop Stepper */}
            <div className="hidden lg:block">
              <div className="grid grid-cols-5 gap-3 relative">
                {steps.map((step) => {
                  const Icon = step.icon;
                  const isCompleted = currentStep > step.num;
                  const isCurrent = currentStep === step.num;

                  return (
                    <div key={step.num} className="flex flex-col items-center text-center p-3 rounded-xl border border-slate-100 bg-slate-50/40">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs mb-3 shadow-xs ${
                        isCompleted 
                          ? 'bg-emerald-600 text-white' 
                          : isCurrent 
                          ? 'bg-[#2457C5] text-white' 
                          : 'bg-white border-2 border-slate-200 text-slate-400'
                      }`}>
                        {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                      </div>

                      <h3 className="text-xs font-bold text-[#10233F] mb-1 leading-snug">
                        {step.num}. {step.title}
                      </h3>

                      <p className="text-[11px] text-[#667085] leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile Stepper */}
            <div className="block lg:hidden space-y-3">
              {steps.map((step) => {
                const Icon = step.icon;
                const isCompleted = currentStep > step.num;
                const isCurrent = currentStep === step.num;

                return (
                  <div key={step.num} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                      isCompleted 
                        ? 'bg-emerald-600 text-white' 
                        : isCurrent 
                        ? 'bg-[#2457C5] text-white' 
                        : 'bg-white border border-slate-300 text-slate-400'
                    }`}>
                      {isCompleted ? <Check className="w-4 h-4" /> : step.num}
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-[#10233F]">
                        {step.num}. {step.title}
                      </h3>
                      <p className="text-[11px] text-[#667085] mt-0.5">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleStartApplication}
              className="w-full sm:w-auto px-7 py-3 bg-[#2457C5] hover:bg-[#1a44a1] text-white font-bold rounded-xl text-xs transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{hasApplication ? 'Start New Application' : 'Start Loan Application'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleViewApplication}
              className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-[#10233F] font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#2457C5]" />
              <span>View My Application</span>
            </button>
          </div>

        </div>

        {/* Section: What-If Loan Simulator */}
        <div ref={simulatorRef}>
          <WhatIfLoanSimulator
            initialMonthlyIncome={applicantIncome}
            existingMonthlyEmi={currentMonthlyEmi}
            existingOutstandingAmount={currentOutstanding}
          />
        </div>

      </div>
    </div>
  );
};
