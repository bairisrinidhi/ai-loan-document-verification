import React, { useState } from 'react';
import { 
  ArrowLeft, 
  FileText, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  ShieldAlert, 
  Info, 
  User, 
  Calendar, 
  CreditCard, 
  Building2,
  FileCheck,
  AlertTriangle,
  UploadCloud,
  Check,
  RefreshCw,
  Coins,
  Briefcase
} from 'lucide-react';
import { PageType, ApplicationRecord, ApplicationStatus } from '../types';
import { WhatIfLoanSimulator } from '../components/WhatIfLoanSimulator';

interface ApplicationResultsPageProps {
  application: ApplicationRecord | null;
  applicantName: string;
  onNavigate: (page: PageType) => void;
  onUpdateApplication?: (updated: ApplicationRecord) => void;
}

export const ApplicationResultsPage: React.FC<ApplicationResultsPageProps> = ({
  application,
  applicantName,
  onNavigate,
  onUpdateApplication,
}) => {
  // Correction document upload state
  const [replacementDocType, setReplacementDocType] = useState<string>('salarySlip');
  const [replacementFile, setReplacementFile] = useState<File | null>(null);
  const [replacementSuccessMsg, setReplacementSuccessMsg] = useState<string | null>(null);

  // If no application has been submitted yet
  if (!application) {
    return (
      <div className="flex-1 bg-[#F5F7FB] py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <button
            onClick={() => onNavigate('applicant-home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#2457C5] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Applicant Home</span>
          </button>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2457C5] flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-[#10233F]">
              No Active Loan Application Found
            </h1>
            <p className="text-xs text-[#667085] max-w-md mx-auto">
              You haven't submitted a loan application yet for this session. Complete your personal details and upload required documents to initiate verification.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('loan-application')}
                className="px-6 py-2.5 bg-[#2457C5] hover:bg-[#1a44a1] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Start Loan Application
              </button>
            </div>
          </div>

          {/* Loan Simulator Available Anytime */}
          <div className="pt-4">
            <WhatIfLoanSimulator />
          </div>
        </div>
      </div>
    );
  }

  const { personalDetails } = application;
  const previousLoans = personalDetails.previousLoans;
  const hasActiveLoans = previousLoans?.hasActiveLoans === 'Yes';
  const hasRepaidLoans = previousLoans?.hasRepaidLoans === 'Yes';

  // Helper for Status Badge styling
  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Rejected':
        return 'bg-red-50 text-red-800 border-red-200';
      case 'Additional Information Required':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Review Required':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Document Verification in Progress':
      case 'Awaiting Bank Employee Review':
      case 'Application Submitted':
      default:
        return 'bg-blue-50 text-[#2457C5] border-blue-200';
    }
  };

  // 5-Stage Timeline definition
  const timelineStages = [
    { num: 1, label: 'Personal Details' },
    { num: 2, label: 'Documents Submitted' },
    { num: 3, label: 'Document Verification' },
    { num: 4, label: 'Employee Review' },
    { num: 5, label: 'Final Decision' },
  ];

  const currentTimelineIndex = application.timelineStage || 2;

  // Handle replacement document upload
  const handleReplacementUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replacementFile) {
      alert('Please choose a replacement PDF document.');
      return;
    }

    if (onUpdateApplication) {
      const updatedRecord: ApplicationRecord = {
        ...application,
        status: 'Document Verification in Progress',
        documentVerificationStatus: 'Re-verification in progress for replaced document',
        uploadedFileNames: {
          ...application.uploadedFileNames,
          [replacementDocType]: replacementFile.name,
        },
      };
      onUpdateApplication(updatedRecord);
    }

    setReplacementSuccessMsg(`Replaced document (${replacementFile.name}) has been received and queued for verification.`);
    setReplacementFile(null);
  };

  const applicantMonthlyIncome = parseFloat(personalDetails.employment?.monthlyIncome || '0');
  const applicantExistingEmi = parseFloat(previousLoans?.monthlyEmi || '0');
  const applicantOutstanding = parseFloat(previousLoans?.outstandingAmount || '0');

  return (
    <div className="flex-1 bg-[#F5F7FB] py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
          <button
            onClick={() => onNavigate('applicant-home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#2457C5] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Applicant Home</span>
          </button>

          <span className="text-xs font-mono font-semibold text-slate-500">
            {application.applicationId}
          </span>
        </div>

        {/* Page Title & Status Banner */}
        <div className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10233F] tracking-tight">
              My Loan Application
            </h1>
            <span className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold border ${getStatusBadge(application.status)}`}>
              {application.status}
            </span>
          </div>
          <p className="text-xs text-[#667085]">
            Review your application record, document verification results, and underwriting status.
          </p>
        </div>

        {/* Frontend Demonstration Disclosure */}
        {application.isFrontendDemo && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5 leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-[#10233F]">
              <Info className="w-4 h-4 text-[#2457C5]" />
              <span>Frontend Demonstration Notice</span>
            </div>
            <p className="text-slate-500 text-[11px] pl-6">
              This application record is tracked within your current session. The Python FastAPI backend has not yet committed these documents to permanent SQLite storage. In accordance with banking security protocols, final underwriting decisions are recorded exclusively by authorized bank personnel.
            </p>
          </div>
        )}

        {/* APPLICATION TIMELINE */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#10233F]">
              Application Progress Timeline
            </h2>
            <span className="text-xs text-slate-500">Stage {currentTimelineIndex} of 5</span>
          </div>

          <div className="relative">
            {/* Desktop Timeline */}
            <div className="hidden sm:grid sm:grid-cols-5 gap-2 text-center relative z-10">
              {timelineStages.map((stg) => {
                const isCompleted = stg.num < currentTimelineIndex;
                const isCurrent = stg.num === currentTimelineIndex;
                return (
                  <div key={stg.num} className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-2 transition-all ${
                      isCompleted 
                        ? 'bg-emerald-600 text-white' 
                        : isCurrent 
                        ? 'bg-[#2457C5] text-white shadow-xs' 
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}>
                      {isCompleted ? <Check className="w-4 h-4" /> : stg.num}
                    </div>
                    <span className={`text-[11px] font-semibold leading-tight ${
                      isCurrent ? 'text-[#2457C5]' : isCompleted ? 'text-slate-800' : 'text-slate-400'
                    }`}>
                      {stg.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* SECTION 1: APPLICATION DETAILS OVERVIEW */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-[#10233F]">
              Application Details
            </h2>
            <span className="text-[11px] font-mono text-slate-400">
              Submitted: {application.submissionDate}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Application ID</span>
              <span className="font-mono font-bold text-slate-800 text-sm">{application.applicationId}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Applicant Name</span>
              <span className="font-semibold text-slate-900 text-sm">{application.applicantName}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Submission Date</span>
              <span className="font-medium text-slate-800">{application.submissionDate}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Requested Loan Amount</span>
              <span className="font-mono font-bold text-[#2457C5] text-sm">
                ₹{Number(personalDetails.loanRequirements?.requestedLoanAmount || 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Loan Type & Tenure</span>
              <span className="font-medium text-slate-800">
                {personalDetails.loanRequirements?.loanType} • {personalDetails.loanRequirements?.preferredLoanTenure} mos
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Application Status</span>
              <span className="font-semibold text-slate-900">{application.status}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Document Verification Status</span>
              <span className="font-medium text-slate-800">{application.documentVerificationStatus}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Bank Employee Review</span>
              <span className="font-medium text-slate-800">
                {application.bankEmployeeReviewStatus || 'Awaiting Review'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Declared Monthly Income</span>
              <span className="font-mono font-medium text-slate-800">
                ₹{Number(personalDetails.employment?.monthlyIncome || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* FINAL LOAN DECISION CARD (Strictly Bank Employee Recorded) */}
          <div className="pt-4 border-t border-slate-100">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#10233F]">Final Loan Decision</span>
                {application.finalDecision ? (
                  <span className="font-bold text-slate-900">{application.finalDecision}</span>
                ) : (
                  <span className="text-slate-500 italic">Pending Review</span>
                )}
              </div>

              {application.finalDecision ? (
                <div className="pt-2 border-t border-slate-200/80 space-y-2">
                  {application.approvedTerms && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white p-2.5 rounded-lg border border-slate-200 font-mono text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Approved Amount:</span>
                        <span className="font-bold text-emerald-700">₹{application.approvedTerms.approvedAmount}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Interest Rate:</span>
                        <span className="font-bold text-slate-800">{application.approvedTerms.interestRate}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Tenure:</span>
                        <span className="font-bold text-slate-800">{application.approvedTerms.tenure} mos</span>
                      </div>
                    </div>
                  )}
                  <div>
                    <span className="text-slate-500 block text-[11px] mb-0.5">Employee Written Remarks:</span>
                    <p className="text-slate-800 leading-relaxed font-sans">
                      {application.employeeComments || 'No written remarks provided.'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Your application is awaiting review. The final decision will be available here once the review is completed. Applicants cannot modify the decision or status.
                </p>
              )}
            </div>
          </div>

        </div>

        {/* SECTION 2: DOCUMENT VERIFICATION SUMMARY */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#10233F]">
                Document Verification Summary
              </h2>
              <p className="text-xs text-[#667085]">
                Consistency check results across submitted salary slip, bank statement, income certificate, and address proof.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#2457C5] bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              Document Agent
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            
            {/* Income Consistency */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <span className="text-slate-500 block text-[11px]">Monthly Income Consistency</span>
              <div className="flex items-center gap-1.5 font-bold text-sm text-[#10233F]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{application.verificationSummary?.monthlyIncomeConsistency || 'Consistent'}</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Declared monthly income aligns with salary slip net pay and bank credit receipts.
              </p>
            </div>

            {/* Annual Income Calculation */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <span className="text-slate-500 block text-[11px]">Annual Income Calculation</span>
              <div className="font-mono font-bold text-sm text-[#10233F]">
                ₹{((application.verificationSummary?.annualIncomeCalculation) || (applicantMonthlyIncome * 12)).toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Calculated annualized earnings derived from monthly salary documentation.
              </p>
            </div>

            {/* Address Consistency */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <span className="text-slate-500 block text-[11px]">Address Consistency</span>
              <div className="flex items-center gap-1.5 font-bold text-sm text-[#10233F]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{application.verificationSummary?.addressConsistency || 'Matched'}</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Address proof corresponds with stated district and postal code.
              </p>
            </div>

          </div>

          {/* Mandatory Policy Clarification */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
            <strong>Important Policy Note:</strong> Document consistency check confirmation does not constitute loan approval. An authorized bank loan officer must evaluate overall risk profile, credit score, and debt service ratio.
          </div>
        </div>

        {/* SECTION 3: MISSING DOCUMENT & CORRECTION PROCESS (If required) */}
        {(application.status === 'Additional Information Required' || application.status === 'Review Required') && (
          <div className="bg-white rounded-2xl border border-amber-300 shadow-sm p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 pb-2 border-b border-amber-200">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <div>
                <h2 className="text-base font-bold text-[#10233F]">
                  Additional Information Required
                </h2>
                <p className="text-xs text-amber-800">
                  Please review the bank's instructions and upload an updated document.
                </p>
              </div>
            </div>

            {replacementSuccessMsg ? (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                {replacementSuccessMsg}
              </div>
            ) : (
              <form onSubmit={handleReplacementUpload} className="space-y-4 text-xs">
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  If the bank employee requested a replacement or clearer document, select the document type and attach the replacement PDF below:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Document to Replace:
                    </label>
                    <select
                      value={replacementDocType}
                      onChange={(e) => setReplacementDocType(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                    >
                      <option value="salarySlip">Salary Slip PDF</option>
                      <option value="bankStatement">Bank Statement PDF</option>
                      <option value="incomeCert">Income Certificate PDF</option>
                      <option value="addressProof">Address Proof PDF</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Choose Replacement PDF:
                    </label>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(e) => setReplacementFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#2457C5] file:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#2457C5] hover:bg-[#1a44a1] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Upload Replacement Document
                </button>
              </form>
            )}
          </div>
        )}

        {/* SECTION 4: MY LOAN SUMMARY (Declared vs Verified) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-[#10233F]">
              My Loan Summary
            </h2>
            <p className="text-xs text-[#667085]">
              Comparison between applicant-declared liabilities and verified credit data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Column 1: Applicant-Declared Information */}
            <div className="p-5 rounded-xl border border-blue-200/80 bg-blue-50/30 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-blue-100">
                <User className="w-4 h-4 text-[#2457C5]" />
                <h3 className="text-xs font-bold text-[#10233F] uppercase tracking-wider">
                  1. Applicant-Declared Information
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-blue-100/60">
                  <span className="text-slate-600">Active Loans:</span>
                  <span className="font-bold text-[#10233F] font-mono">
                    {hasActiveLoans ? previousLoans?.activeLoansCount || '1' : 'None'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-blue-100/60">
                  <span className="text-slate-600">Total Outstanding Amount:</span>
                  <span className="font-bold text-[#10233F] font-mono">
                    ₹{previousLoans?.outstandingAmount ? Number(previousLoans.outstandingAmount).toLocaleString('en-IN') : '0'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-blue-100/60">
                  <span className="text-slate-600">Total Monthly EMI Payments:</span>
                  <span className="font-bold text-[#10233F] font-mono">
                    ₹{previousLoans?.monthlyEmi ? Number(previousLoans.monthlyEmi).toLocaleString('en-IN') : '0'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-blue-100/60">
                  <span className="text-slate-600">Fully Repaid Previous Loans:</span>
                  <span className="font-bold text-[#10233F] font-mono">
                    {hasRepaidLoans ? previousLoans?.repaidLoansCount || '0' : 'None'}
                  </span>
                </div>

                {previousLoans?.loanTypes && previousLoans.loanTypes.length > 0 && (
                  <div className="pt-1">
                    <span className="text-slate-500 block text-[11px] mb-1">Declared Loan Types:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {previousLoans.loanTypes.map((type) => (
                        <span key={type} className="px-2 py-0.5 rounded-md bg-white border border-blue-200 text-slate-700 text-[10px] font-medium">
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Column 2: Verified Information */}
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#12B8A6]" />
                  <h3 className="text-xs font-bold text-[#10233F] uppercase tracking-wider">
                    2. Verified Information
                  </h3>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 text-slate-600 font-semibold">
                  Demo Data
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Active Verified Loans:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {hasActiveLoans ? previousLoans?.activeLoansCount || '1' : '0'} (Consistent)
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Repaid Credit Facilities:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {hasRepaidLoans ? previousLoans?.repaidLoansCount || '0' : '0'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Verified Outstanding Liabilities:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    ₹{previousLoans?.outstandingAmount ? Number(previousLoans.outstandingAmount).toLocaleString('en-IN') : '0'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Active Monthly EMI Obligation:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    ₹{previousLoans?.monthlyEmi ? Number(previousLoans.monthlyEmi).toLocaleString('en-IN') : '0'}
                  </span>
                </div>

                <div className="pt-1 text-[11px] text-slate-500">
                  Verification Source: Synthetic credit bureau record generated for demonstration testing.
                </div>
              </div>

              <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-200/80 leading-relaxed">
                Note: In production environments, authorized credit bureau APIs (e.g. CIBIL/Experian) supply verified debt details. The system never claims identification of records without authorized bureau response.
              </div>
            </div>

          </div>
        </div>

        {/* SECTION 5: WHAT-IF LOAN SIMULATOR */}
        <div>
          <WhatIfLoanSimulator
            initialMonthlyIncome={applicantMonthlyIncome}
            existingMonthlyEmi={applicantExistingEmi}
            existingOutstandingAmount={applicantOutstanding}
          />
        </div>

      </div>
    </div>
  );
};
