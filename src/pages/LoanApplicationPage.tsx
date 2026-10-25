import React, { useState, useRef } from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  AlertCircle, 
  FileText, 
  UploadCloud, 
  CheckCircle2, 
  RefreshCw, 
  ShieldCheck, 
  User, 
  Briefcase,
  Coins,
  CreditCard,
  FileCheck,
  Info,
  Edit2,
  X,
  AlertTriangle
} from 'lucide-react';
import { 
  PageType, 
  PersonalDetailsForm, 
  ApplicationRecord, 
  ApplicationStatus,
  DocumentVerificationSummary 
} from '../types';
import { verifyDocumentsWithBackend } from '../services/api';

interface LoanApplicationPageProps {
  onNavigate: (page: PageType) => void;
  onSubmitApplication: (application: ApplicationRecord) => void;
}

const LOAN_TYPE_OPTIONS = [
  'Personal Loan',
  'Home Loan',
  'Education Loan',
  'Vehicle Loan',
  'Other',
];

const PREVIOUS_LOAN_TYPE_OPTIONS = [
  'Personal Loan',
  'Home Loan',
  'Education Loan',
  'Vehicle Loan',
  'Gold Loan',
  'Other',
];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per PDF

export const LoanApplicationPage: React.FC<LoanApplicationPageProps> = ({ 
  onNavigate, 
  onSubmitApplication 
}) => {
  // Application stages: 1 = Personal Details & Loan Requirements, 2 = Upload Documents, 3 = Review Before Submission
  const [stage, setStage] = useState<1 | 2 | 3>(1);

  // Form State
  const [personalDetails, setPersonalDetails] = useState<PersonalDetailsForm>({
    fullName: '',
    dateOfBirth: '',
    mobileNumber: '',
    email: '',
    houseStreet: '',
    villageCity: '',
    district: '',
    state: '',
    pinCode: '',
    employment: {
      employmentType: '',
      employerOrBusinessName: '',
      monthlyIncome: '',
    },
    loanRequirements: {
      loanType: '',
      requestedLoanAmount: '',
      preferredLoanTenure: '',
      loanPurpose: '',
    },
    previousLoans: {
      hasActiveLoans: '',
      activeLoansCount: '',
      outstandingAmount: '',
      monthlyEmi: '',
      loanTypes: [],
      hasRepaidLoans: '',
      repaidLoansCount: '',
    },
  });

  // Validation errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Stage 2: Upload Documents State (Real PDF files from computer)
  const [salarySlipFile, setSalarySlipFile] = useState<File | null>(null);
  const [bankStatementFile, setBankStatementFile] = useState<File | null>(null);
  const [incomeCertFile, setIncomeCertFile] = useState<File | null>(null);
  const [addressProofFile, setAddressProofFile] = useState<File | null>(null);

  const [docErrors, setDocErrors] = useState<{
    salarySlip?: string;
    bankStatement?: string;
    incomeCert?: string;
    addressProof?: string;
  }>({});

  // Input file refs
  const salarySlipInputRef = useRef<HTMLInputElement>(null);
  const bankStatementInputRef = useRef<HTMLInputElement>(null);
  const incomeCertInputRef = useRef<HTMLInputElement>(null);
  const addressProofInputRef = useRef<HTMLInputElement>(null);

  // Submission & Backend state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionFeedback, setSubmissionFeedback] = useState<{
    applicationId: string;
    isBackendConnected: boolean;
    message: string;
  } | null>(null);

  // Handlers for Form Fields
  const handleInputChange = (field: keyof Omit<PersonalDetailsForm, 'employment' | 'loanRequirements' | 'previousLoans'>, value: string) => {
    setPersonalDetails(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleEmploymentChange = (field: keyof PersonalDetailsForm['employment'], value: string) => {
    setPersonalDetails(prev => ({
      ...prev,
      employment: { ...prev.employment, [field]: value },
    }));
    if (formErrors[field]) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleLoanReqChange = (field: keyof PersonalDetailsForm['loanRequirements'], value: string) => {
    setPersonalDetails(prev => ({
      ...prev,
      loanRequirements: { ...prev.loanRequirements, [field]: value },
    }));
    if (formErrors[field]) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handlePreviousLoanChange = (field: keyof PersonalDetailsForm['previousLoans'], value: any) => {
    setPersonalDetails(prev => ({
      ...prev,
      previousLoans: { ...prev.previousLoans, [field]: value },
    }));
    if (formErrors[field]) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleLoanTypeToggle = (type: string) => {
    const current = personalDetails.previousLoans.loanTypes || [];
    const next = current.includes(type) ? current.filter(t => t !== type) : [...current, type];
    handlePreviousLoanChange('loanTypes', next);
  };

  // Validation for Stage 1
  const validateFormStage1 = (): boolean => {
    const errors: Record<string, string> = {};

    // Section A
    if (!personalDetails.fullName.trim()) errors.fullName = 'Full Name is required.';
    if (!personalDetails.dateOfBirth.trim()) errors.dateOfBirth = 'Date of Birth is required.';
    if (!personalDetails.mobileNumber.trim()) errors.mobileNumber = 'Mobile Number is required.';
    if (!personalDetails.email.trim() || !personalDetails.email.includes('@')) {
      errors.email = 'Valid Email Address is required.';
    }
    if (!personalDetails.houseStreet.trim()) errors.houseStreet = 'House Number and Street are required.';
    if (!personalDetails.villageCity.trim()) errors.villageCity = 'Village/City is required.';
    if (!personalDetails.district.trim()) errors.district = 'District is required.';
    if (!personalDetails.state.trim()) errors.state = 'State is required.';
    if (!personalDetails.pinCode.trim()) errors.pinCode = 'PIN Code is required.';

    // Section B
    if (!personalDetails.employment.employmentType) {
      errors.employmentType = 'Select employment type.';
    }
    if (!personalDetails.employment.employerOrBusinessName.trim()) {
      errors.employerOrBusinessName = personalDetails.employment.employmentType === 'Self-Employed'
        ? 'Business / Enterprise Name is required.'
        : 'Employer / Company Name is required.';
    }
    if (!personalDetails.employment.monthlyIncome.trim() || parseFloat(personalDetails.employment.monthlyIncome) <= 0) {
      errors.monthlyIncome = 'Valid Monthly Income is required.';
    }

    // Section C
    if (!personalDetails.loanRequirements.loanType) {
      errors.loanType = 'Select requested loan type.';
    }
    if (!personalDetails.loanRequirements.requestedLoanAmount.trim() || parseFloat(personalDetails.loanRequirements.requestedLoanAmount) <= 0) {
      errors.requestedLoanAmount = 'Enter a valid requested loan amount.';
    }
    if (!personalDetails.loanRequirements.preferredLoanTenure.trim() || parseInt(personalDetails.loanRequirements.preferredLoanTenure) <= 0) {
      errors.preferredLoanTenure = 'Enter preferred loan tenure in months.';
    }
    if (!personalDetails.loanRequirements.loanPurpose.trim()) {
      errors.loanPurpose = 'Loan purpose is required.';
    }

    // Section D
    if (!personalDetails.previousLoans.hasActiveLoans) {
      errors.hasActiveLoans = 'Please indicate whether you currently have any active loans.';
    } else if (personalDetails.previousLoans.hasActiveLoans === 'Yes') {
      if (!personalDetails.previousLoans.activeLoansCount?.trim()) {
        errors.activeLoansCount = 'Enter number of active loans.';
      }
      if (!personalDetails.previousLoans.outstandingAmount?.trim()) {
        errors.outstandingAmount = 'Enter total outstanding loan amount.';
      }
      if (!personalDetails.previousLoans.monthlyEmi?.trim()) {
        errors.monthlyEmi = 'Enter total monthly EMI payments.';
      }
    }

    if (!personalDetails.previousLoans.hasRepaidLoans) {
      errors.hasRepaidLoans = 'Please indicate whether you have any fully repaid previous loans.';
    } else if (personalDetails.previousLoans.hasRepaidLoans === 'Yes') {
      if (!personalDetails.previousLoans.repaidLoansCount?.trim()) {
        errors.repaidLoansCount = 'Enter number of fully repaid loans.';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContinueToUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateFormStage1()) {
      setStage(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Helper to validate and set file
  const handleFileSelection = (
    docKey: 'salarySlip' | 'bankStatement' | 'incomeCert' | 'addressProof',
    file: File | null
  ) => {
    if (!file) {
      setDocErrors(prev => ({ ...prev, [docKey]: 'Please choose a file.' }));
      return;
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setDocErrors(prev => ({ ...prev, [docKey]: 'Only PDF documents are accepted for verification.' }));
      return;
    }

    if (file.size === 0) {
      setDocErrors(prev => ({ ...prev, [docKey]: 'The selected PDF file is empty (0 bytes).' }));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setDocErrors(prev => ({ ...prev, [docKey]: 'File size exceeds maximum allowed 10 MB.' }));
      return;
    }

    // Valid file
    setDocErrors(prev => {
      const next = { ...prev };
      delete next[docKey];
      return next;
    });

    if (docKey === 'salarySlip') setSalarySlipFile(file);
    if (docKey === 'bankStatement') setBankStatementFile(file);
    if (docKey === 'incomeCert') setIncomeCertFile(file);
    if (docKey === 'addressProof') setAddressProofFile(file);
  };

  const validateDocumentsStage2 = (): boolean => {
    const errors: typeof docErrors = {};
    if (!salarySlipFile) errors.salarySlip = 'Salary slip PDF is required.';
    if (!bankStatementFile) errors.bankStatement = 'Bank statement PDF is required.';
    if (!incomeCertFile) errors.incomeCert = 'Income certificate PDF is required.';
    if (!addressProofFile) errors.addressProof = 'Address proof PDF is required.';

    setDocErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContinueToReview = () => {
    if (validateDocumentsStage2()) {
      setStage(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Stage 3: Submit Application
  const handleSubmitApplication = async () => {
    if (!salarySlipFile || !bankStatementFile || !incomeCertFile || !addressProofFile) {
      alert('Please attach all four required PDF documents.');
      return;
    }

    setIsSubmitting(true);

    // Call API service attempting to connect to FastAPI /verify-documents
    const verificationResult = await verifyDocumentsWithBackend({
      salarySlip: salarySlipFile,
      bankStatement: bankStatementFile,
      incomeCert: incomeCertFile,
      addressProof: addressProofFile,
    });

    // Unique application ID format: LSA-2026-XXXX
    const generatedId = `LSA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    let status: ApplicationStatus = 'Application Submitted';
    let docVerificationStatus = 'Document Verification in Progress';
    let verificationSummary: DocumentVerificationSummary | undefined = undefined;

    if (verificationResult.connected && verificationResult.data) {
      // If backend responded with real Document Agent data
      docVerificationStatus = 'Document Verification Completed';
      verificationSummary = {
        monthlyIncomeConsistency: verificationResult.data.income_match ? 'Consistent' : 'Discrepancy',
        extractedSalaryMonthly: verificationResult.data.salary_amount,
        extractedBankMonthly: verificationResult.data.bank_amount,
        annualIncomeCalculation: verificationResult.data.annual_income,
        addressConsistency: verificationResult.data.address_match ? 'Matched' : 'Minor Discrepancy',
        overallVerificationStatus: verificationResult.data.status || 'Verification Complete',
        notes: verificationResult.data.notes,
      };
      if (verificationResult.data.mismatch_detected) {
        status = 'Review Required';
      }
    } else {
      // Offline/demonstration fallback
      verificationSummary = {
        monthlyIncomeConsistency: 'Consistent',
        annualIncomeCalculation: parseFloat(personalDetails.employment.monthlyIncome) * 12,
        addressConsistency: 'Matched',
        overallVerificationStatus: 'Pending Institutional Engine Connection',
        notes: 'Frontend demonstration submission. Verification checks queued for connected backend run.',
      };
    }

    const applicationRecord: ApplicationRecord = {
      applicationId: generatedId,
      submissionDate: formattedDate,
      applicantName: personalDetails.fullName,
      status,
      timelineStage: 2, // Documents Submitted stage
      documentVerificationStatus: docVerificationStatus,
      bankEmployeeReviewStatus: 'Awaiting Bank Employee Review',
      finalDecision: null,
      employeeComments: null,
      personalDetails,
      uploadedFileNames: {
        salarySlip: salarySlipFile.name,
        bankStatement: bankStatementFile.name,
        incomeCert: incomeCertFile.name,
        addressProof: addressProofFile.name,
      },
      uploadedFileSizes: {
        salarySlip: salarySlipFile.size,
        bankStatement: bankStatementFile.size,
        incomeCert: incomeCertFile.size,
        addressProof: addressProofFile.size,
      },
      verificationSummary,
      isFrontendDemo: !verificationResult.connected,
      backendConnected: verificationResult.connected,
    };

    onSubmitApplication(applicationRecord);
    setSubmissionFeedback({
      applicationId: generatedId,
      isBackendConnected: verificationResult.connected,
      message: verificationResult.connected 
        ? 'Your loan application and documents have been transmitted directly to the FastAPI verification backend.'
        : 'Your loan application has been submitted successfully in Frontend Demonstration mode. Documents have not been permanently stored or committed to the SQLite database.',
    });
    setIsSubmitted(true);
    setIsSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  return (
    <div className="flex-1 bg-[#F5F7FB] py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Navigation & Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
          <button
            onClick={() => onNavigate('applicant-home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#2457C5] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Applicant Home</span>
          </button>

          {!isSubmitted && (
            <span className="text-xs text-slate-500 font-medium">
              Stage {stage} of 3: {stage === 1 ? 'Details & Loan' : stage === 2 ? 'Upload Documents' : 'Review & Submit'}
            </span>
          )}
        </div>

        {/* Page Title */}
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10233F] tracking-tight">
            Loan Application
          </h1>
          <p className="text-xs sm:text-sm text-[#667085]">
            Complete your information, upload required verification documents, and review your submission.
          </p>
        </div>

        {/* 3-Stage Progress Stepper */}
        {!isSubmitted && (
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
            <div className="flex items-center justify-between max-w-xl mx-auto">
              
              {/* Stage 1 */}
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                    stage === 1
                      ? 'bg-[#2457C5] text-white shadow-xs'
                      : stage > 1
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {stage > 1 ? <Check className="w-4 h-4" /> : '1'}
                </div>
                <span className={`text-xs font-semibold ${stage === 1 ? 'text-[#10233F]' : 'text-slate-600'}`}>
                  1. Details
                </span>
              </div>

              <div className="flex-1 h-0.5 bg-slate-200 mx-3" />

              {/* Stage 2 */}
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                    stage === 2
                      ? 'bg-[#2457C5] text-white shadow-xs'
                      : stage > 2
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {stage > 2 ? <Check className="w-4 h-4" /> : '2'}
                </div>
                <span className={`text-xs font-semibold ${stage === 2 ? 'text-[#10233F]' : 'text-slate-500'}`}>
                  2. Documents
                </span>
              </div>

              <div className="flex-1 h-0.5 bg-slate-200 mx-3" />

              {/* Stage 3 */}
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                    stage === 3
                      ? 'bg-[#2457C5] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  3
                </div>
                <span className={`text-xs font-semibold ${stage === 3 ? 'text-[#10233F]' : 'text-slate-400'}`}>
                  3. Review
                </span>
              </div>

            </div>
          </div>
        )}

        {/* SUBMISSION CONFIRMATION MESSAGE */}
        {isSubmitted && submissionFeedback && (
          <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[#10233F]">
                  Your loan application has been submitted successfully.
                </h2>
                <p className="text-xs text-slate-600">
                  Application ID: <strong className="font-mono text-[#2457C5] text-sm">{submissionFeedback.applicationId}</strong>
                </p>
              </div>
            </div>

            {/* Clear Demonstration Disclosure */}
            {!submissionFeedback.isBackendConnected ? (
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1 leading-relaxed">
                <div className="flex items-center gap-2 font-bold text-amber-800">
                  <Info className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Frontend Demonstration Mode</span>
                </div>
                <p className="text-[11px] text-amber-800/90 pl-6">
                  {submissionFeedback.message}
                </p>
                <p className="text-[11px] text-amber-700/80 pl-6">
                  Once your Python FastAPI backend (at <code className="font-mono">http://localhost:8000</code>) is running, document payloads will be streamed directly into the Document Agent and stored in SQLite.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Backend verified: Documents received by Python Document Agent.</span>
              </div>
            )}

            {/* Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={() => onNavigate('application-results')}
                className="w-full sm:w-auto px-6 py-3 bg-[#2457C5] hover:bg-[#1a44a1] text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span>View My Application</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('applicant-home')}
                className="w-full sm:w-auto px-5 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Return to Applicant Home
              </button>
            </div>
          </div>
        )}

        {/* STAGE 1: PERSONAL DETAILS, EMPLOYMENT, LOAN REQUIREMENTS, PREVIOUS LOANS */}
        {!isSubmitted && stage === 1 && (
          <form onSubmit={handleContinueToUpload} className="space-y-8">
            
            {/* Section A: Personal Details */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <User className="w-4 h-4 text-[#2457C5]" />
                <h2 className="text-base font-bold text-[#10233F]">Section A: Personal Details</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personalDetails.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    placeholder="Enter applicant's legal full name"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.fullName ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.fullName && <p className="text-xs text-red-500 mt-1">{formErrors.fullName}</p>}
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={personalDetails.dateOfBirth}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.dateOfBirth ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.dateOfBirth && <p className="text-xs text-red-500 mt-1">{formErrors.dateOfBirth}</p>}
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={personalDetails.mobileNumber}
                    onChange={(e) => handleInputChange('mobileNumber', e.target.value)}
                    placeholder="e.g. 9876543210"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.mobileNumber ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.mobileNumber && <p className="text-xs text-red-500 mt-1">{formErrors.mobileNumber}</p>}
                </div>

                {/* Email Address */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={personalDetails.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="e.g. applicant@example.com"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.email ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.email && <p className="text-xs text-red-500 mt-1">{formErrors.email}</p>}
                </div>

                {/* House Number and Street */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    House Number and Street <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personalDetails.houseStreet}
                    onChange={(e) => handleInputChange('houseStreet', e.target.value)}
                    placeholder="e.g. Flat 302, Green Valley Apartments"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.houseStreet ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.houseStreet && <p className="text-xs text-red-500 mt-1">{formErrors.houseStreet}</p>}
                </div>

                {/* Village/City */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Village/City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personalDetails.villageCity}
                    onChange={(e) => handleInputChange('villageCity', e.target.value)}
                    placeholder="Enter city or village"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.villageCity ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.villageCity && <p className="text-xs text-red-500 mt-1">{formErrors.villageCity}</p>}
                </div>

                {/* District */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    District <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personalDetails.district}
                    onChange={(e) => handleInputChange('district', e.target.value)}
                    placeholder="Enter district"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.district ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.district && <p className="text-xs text-red-500 mt-1">{formErrors.district}</p>}
                </div>

                {/* State */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personalDetails.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    placeholder="Enter state"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.state ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.state && <p className="text-xs text-red-500 mt-1">{formErrors.state}</p>}
                </div>

                {/* PIN Code */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    PIN Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personalDetails.pinCode}
                    onChange={(e) => handleInputChange('pinCode', e.target.value)}
                    placeholder="e.g. 500001"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.pinCode ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.pinCode && <p className="text-xs text-red-500 mt-1">{formErrors.pinCode}</p>}
                </div>

              </div>
            </div>

            {/* Section B: Employment and Income */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Briefcase className="w-4 h-4 text-[#2457C5]" />
                <h2 className="text-base font-bold text-[#10233F]">Section B: Employment and Income</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Employment Type */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Employment Type <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className={`flex items-center justify-center p-3 rounded-xl border cursor-pointer text-xs font-semibold transition-all ${
                      personalDetails.employment.employmentType === 'Salaried'
                        ? 'border-[#2457C5] bg-blue-50/50 text-[#2457C5]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}>
                      <input
                        type="radio"
                        name="employmentType"
                        value="Salaried"
                        checked={personalDetails.employment.employmentType === 'Salaried'}
                        onChange={(e) => handleEmploymentChange('employmentType', e.target.value)}
                        className="sr-only"
                      />
                      <span>Salaried</span>
                    </label>

                    <label className={`flex items-center justify-center p-3 rounded-xl border cursor-pointer text-xs font-semibold transition-all ${
                      personalDetails.employment.employmentType === 'Self-Employed'
                        ? 'border-[#2457C5] bg-blue-50/50 text-[#2457C5]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}>
                      <input
                        type="radio"
                        name="employmentType"
                        value="Self-Employed"
                        checked={personalDetails.employment.employmentType === 'Self-Employed'}
                        onChange={(e) => handleEmploymentChange('employmentType', e.target.value)}
                        className="sr-only"
                      />
                      <span>Self-Employed</span>
                    </label>
                  </div>
                  {formErrors.employmentType && <p className="text-xs text-red-500 mt-1">{formErrors.employmentType}</p>}
                </div>

                {/* Employer or Business Name (Conditional Label) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {personalDetails.employment.employmentType === 'Self-Employed'
                      ? 'Business or Enterprise Name'
                      : 'Employer or Company Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personalDetails.employment.employerOrBusinessName}
                    onChange={(e) => handleEmploymentChange('employerOrBusinessName', e.target.value)}
                    placeholder={
                      personalDetails.employment.employmentType === 'Self-Employed'
                        ? 'e.g. Skyline Logistics Ltd'
                        : 'e.g. TechCorp Solutions Inc'
                    }
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.employerOrBusinessName ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.employerOrBusinessName && <p className="text-xs text-red-500 mt-1">{formErrors.employerOrBusinessName}</p>}
                </div>

                {/* Monthly Income */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Monthly Income (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={personalDetails.employment.monthlyIncome}
                    onChange={(e) => handleEmploymentChange('monthlyIncome', e.target.value)}
                    placeholder="e.g. 55000"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all font-mono ${
                      formErrors.monthlyIncome ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.monthlyIncome && <p className="text-xs text-red-500 mt-1">{formErrors.monthlyIncome}</p>}
                </div>

              </div>
            </div>

            {/* Section C: Loan Requirements */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Coins className="w-4 h-4 text-[#2457C5]" />
                <h2 className="text-base font-bold text-[#10233F]">Section C: Loan Requirements</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Loan Type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Loan Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={personalDetails.loanRequirements.loanType}
                    onChange={(e) => handleLoanReqChange('loanType', e.target.value)}
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.loanType ? 'border-red-400' : 'border-slate-200'
                    }`}
                  >
                    <option value="">Select Loan Type</option>
                    {LOAN_TYPE_OPTIONS.map((lt) => (
                      <option key={lt} value={lt}>{lt}</option>
                    ))}
                  </select>
                  {formErrors.loanType && <p className="text-xs text-red-500 mt-1">{formErrors.loanType}</p>}
                </div>

                {/* Requested Loan Amount */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Requested Loan Amount (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={personalDetails.loanRequirements.requestedLoanAmount}
                    onChange={(e) => handleLoanReqChange('requestedLoanAmount', e.target.value)}
                    placeholder="e.g. 500000"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all font-mono ${
                      formErrors.requestedLoanAmount ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.requestedLoanAmount && <p className="text-xs text-red-500 mt-1">{formErrors.requestedLoanAmount}</p>}
                </div>

                {/* Preferred Loan Tenure */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Preferred Loan Tenure (Months) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="360"
                    value={personalDetails.loanRequirements.preferredLoanTenure}
                    onChange={(e) => handleLoanReqChange('preferredLoanTenure', e.target.value)}
                    placeholder="e.g. 36 (for 3 years)"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all font-mono ${
                      formErrors.preferredLoanTenure ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.preferredLoanTenure && <p className="text-xs text-red-500 mt-1">{formErrors.preferredLoanTenure}</p>}
                </div>

                {/* Loan Purpose */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Loan Purpose <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personalDetails.loanRequirements.loanPurpose}
                    onChange={(e) => handleLoanReqChange('loanPurpose', e.target.value)}
                    placeholder="e.g. Higher education course fee, home renovation"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457C5] transition-all ${
                      formErrors.loanPurpose ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.loanPurpose && <p className="text-xs text-red-500 mt-1">{formErrors.loanPurpose}</p>}
                </div>

              </div>
            </div>

            {/* Section D: Previous and Existing Loans */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <CreditCard className="w-4 h-4 text-[#2457C5]" />
                <h2 className="text-base font-bold text-[#10233F]">Section D: Previous and Existing Loans</h2>
              </div>

              {/* Question 1: Active Loans */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-800">
                  Do you currently have any active loans? <span className="text-red-500">*</span>
                </label>
                
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="hasActiveLoans"
                      value="Yes"
                      checked={personalDetails.previousLoans.hasActiveLoans === 'Yes'}
                      onChange={(e) => handlePreviousLoanChange('hasActiveLoans', e.target.value)}
                      className="text-[#2457C5] focus:ring-[#2457C5]"
                    />
                    <span>Yes</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="hasActiveLoans"
                      value="No"
                      checked={personalDetails.previousLoans.hasActiveLoans === 'No'}
                      onChange={(e) => handlePreviousLoanChange('hasActiveLoans', e.target.value)}
                      className="text-[#2457C5] focus:ring-[#2457C5]"
                    />
                    <span>No</span>
                  </label>
                </div>
                {formErrors.hasActiveLoans && <p className="text-xs text-red-500 mt-1">{formErrors.hasActiveLoans}</p>}

                {/* Subfields if hasActiveLoans is Yes */}
                {personalDetails.previousLoans.hasActiveLoans === 'Yes' && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4 mt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Number of active loans <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={personalDetails.previousLoans.activeLoansCount || ''}
                          onChange={(e) => handlePreviousLoanChange('activeLoansCount', e.target.value)}
                          placeholder="e.g. 1"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-mono focus:ring-2 focus:ring-[#2457C5] focus:outline-none"
                        />
                        {formErrors.activeLoansCount && <p className="text-[11px] text-red-500 mt-0.5">{formErrors.activeLoansCount}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Total outstanding loan amount (₹) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={personalDetails.previousLoans.outstandingAmount || ''}
                          onChange={(e) => handlePreviousLoanChange('outstandingAmount', e.target.value)}
                          placeholder="e.g. 150000"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-mono focus:ring-2 focus:ring-[#2457C5] focus:outline-none"
                        />
                        {formErrors.outstandingAmount && <p className="text-[11px] text-red-500 mt-0.5">{formErrors.outstandingAmount}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Total monthly EMI payments (₹) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={personalDetails.previousLoans.monthlyEmi || ''}
                          onChange={(e) => handlePreviousLoanChange('monthlyEmi', e.target.value)}
                          placeholder="e.g. 8500"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-mono focus:ring-2 focus:ring-[#2457C5] focus:outline-none"
                        />
                        {formErrors.monthlyEmi && <p className="text-[11px] text-red-500 mt-0.5">{formErrors.monthlyEmi}</p>}
                      </div>

                    </div>

                    {/* Loan Types tags */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Active Loan Types (Select all that apply):
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {PREVIOUS_LOAN_TYPE_OPTIONS.map((lt) => {
                          const isSelected = (personalDetails.previousLoans.loanTypes || []).includes(lt);
                          return (
                            <button
                              type="button"
                              key={lt}
                              onClick={() => handleLoanTypeToggle(lt)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#2457C5] text-white border-[#2457C5]'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {lt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                )}
              </div>

              {/* Question 2: Fully Repaid Loans */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-800">
                  Have you previously taken any loans that are now fully repaid? <span className="text-red-500">*</span>
                </label>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="hasRepaidLoans"
                      value="Yes"
                      checked={personalDetails.previousLoans.hasRepaidLoans === 'Yes'}
                      onChange={(e) => handlePreviousLoanChange('hasRepaidLoans', e.target.value)}
                      className="text-[#2457C5] focus:ring-[#2457C5]"
                    />
                    <span>Yes</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="hasRepaidLoans"
                      value="No"
                      checked={personalDetails.previousLoans.hasRepaidLoans === 'No'}
                      onChange={(e) => handlePreviousLoanChange('hasRepaidLoans', e.target.value)}
                      className="text-[#2457C5] focus:ring-[#2457C5]"
                    />
                    <span>No</span>
                  </label>
                </div>
                {formErrors.hasRepaidLoans && <p className="text-xs text-red-500 mt-1">{formErrors.hasRepaidLoans}</p>}

                {personalDetails.previousLoans.hasRepaidLoans === 'Yes' && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 mt-2 max-w-xs">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Number of fully repaid loans <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={personalDetails.previousLoans.repaidLoansCount || ''}
                      onChange={(e) => handlePreviousLoanChange('repaidLoansCount', e.target.value)}
                      placeholder="e.g. 2"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-mono focus:ring-2 focus:ring-[#2457C5] focus:outline-none"
                    />
                    {formErrors.repaidLoansCount && <p className="text-[11px] text-red-500 mt-0.5">{formErrors.repaidLoansCount}</p>}
                  </div>
                )}
              </div>

              {/* Notice */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
                <Info className="w-4 h-4 text-[#2457C5] shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed">
                  Please provide accurate information about your existing and previous loans. Applicant-declared details remain strictly separated from authorized credit bureau records during underwriting.
                </p>
              </div>

            </div>

            {/* Bottom Actions for Stage 1 */}
            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onNavigate('applicant-home')}
                className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Back
              </button>

              <button
                type="submit"
                className="px-8 py-3 bg-[#2457C5] hover:bg-[#1a44a1] text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
              >
                <span>Save and Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </form>
        )}

        {/* STAGE 2: UPLOAD FOUR ACTUAL PDF DOCUMENTS */}
        {!isSubmitted && stage === 2 && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              
              <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#10233F]">Upload Actual Documents</h2>
                  <p className="text-xs text-[#667085]">
                    Select real PDF documents from your computer. Max file size: 10 MB per file.
                  </p>
                </div>
                <span className="text-xs text-slate-500 font-mono">PDF Only</span>
              </div>

              {/* Informational Disclosure: Documents not permanently stored yet */}
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-blue-900 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#2457C5] shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed text-blue-950">
                  <strong>Notice:</strong> The selected files are held in your browser memory for verification processing. They have not yet been permanently uploaded or saved to the database. They will be submitted for verification when you proceed.
                </p>
              </div>

              {/* Four Separate Upload Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* 1. Salary Slip */}
                <div className={`p-4 rounded-xl border transition-all ${
                  docErrors.salarySlip ? 'border-red-400 bg-red-50/30' : salarySlipFile ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-white'
                }`}>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    ref={salarySlipInputRef}
                    onChange={(e) => handleFileSelection('salarySlip', e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-xs text-slate-800">
                      <FileText className="w-4 h-4 text-[#2457C5]" />
                      <span>1. Salary Slip <span className="text-red-500">*</span></span>
                    </div>
                    {salarySlipFile && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Selected
                      </span>
                    )}
                  </div>
                  
                  {salarySlipFile ? (
                    <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                      <div className="truncate max-w-[200px]">
                        <span className="font-mono font-medium text-slate-800 truncate block">{salarySlipFile.name}</span>
                        <span className="text-[10px] text-slate-500">{formatBytes(salarySlipFile.size)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => salarySlipInputRef.current?.click()}
                        className="text-[11px] text-[#2457C5] font-semibold hover:underline cursor-pointer"
                      >
                        Replace
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => salarySlipInputRef.current?.click()}
                        className="w-full py-2.5 px-3 rounded-lg border border-dashed border-slate-300 hover:border-[#2457C5] bg-slate-50/50 hover:bg-white text-xs font-semibold text-[#2457C5] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Choose Salary Slip PDF</span>
                      </button>
                    </div>
                  )}
                  {docErrors.salarySlip && <p className="text-[11px] text-red-500 mt-1.5">{docErrors.salarySlip}</p>}
                </div>

                {/* 2. Bank Statement */}
                <div className={`p-4 rounded-xl border transition-all ${
                  docErrors.bankStatement ? 'border-red-400 bg-red-50/30' : bankStatementFile ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-white'
                }`}>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    ref={bankStatementInputRef}
                    onChange={(e) => handleFileSelection('bankStatement', e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-xs text-slate-800">
                      <FileText className="w-4 h-4 text-[#2457C5]" />
                      <span>2. Bank Statement <span className="text-red-500">*</span></span>
                    </div>
                    {bankStatementFile && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Selected
                      </span>
                    )}
                  </div>

                  {bankStatementFile ? (
                    <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                      <div className="truncate max-w-[200px]">
                        <span className="font-mono font-medium text-slate-800 truncate block">{bankStatementFile.name}</span>
                        <span className="text-[10px] text-slate-500">{formatBytes(bankStatementFile.size)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => bankStatementInputRef.current?.click()}
                        className="text-[11px] text-[#2457C5] font-semibold hover:underline cursor-pointer"
                      >
                        Replace
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => bankStatementInputRef.current?.click()}
                        className="w-full py-2.5 px-3 rounded-lg border border-dashed border-slate-300 hover:border-[#2457C5] bg-slate-50/50 hover:bg-white text-xs font-semibold text-[#2457C5] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Choose Bank Statement PDF</span>
                      </button>
                    </div>
                  )}
                  {docErrors.bankStatement && <p className="text-[11px] text-red-500 mt-1.5">{docErrors.bankStatement}</p>}
                </div>

                {/* 3. Income Certificate */}
                <div className={`p-4 rounded-xl border transition-all ${
                  docErrors.incomeCert ? 'border-red-400 bg-red-50/30' : incomeCertFile ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-white'
                }`}>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    ref={incomeCertInputRef}
                    onChange={(e) => handleFileSelection('incomeCert', e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-xs text-slate-800">
                      <FileText className="w-4 h-4 text-[#2457C5]" />
                      <span>3. Income Certificate <span className="text-red-500">*</span></span>
                    </div>
                    {incomeCertFile && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Selected
                      </span>
                    )}
                  </div>

                  {incomeCertFile ? (
                    <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                      <div className="truncate max-w-[200px]">
                        <span className="font-mono font-medium text-slate-800 truncate block">{incomeCertFile.name}</span>
                        <span className="text-[10px] text-slate-500">{formatBytes(incomeCertFile.size)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => incomeCertInputRef.current?.click()}
                        className="text-[11px] text-[#2457C5] font-semibold hover:underline cursor-pointer"
                      >
                        Replace
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => incomeCertInputRef.current?.click()}
                        className="w-full py-2.5 px-3 rounded-lg border border-dashed border-slate-300 hover:border-[#2457C5] bg-slate-50/50 hover:bg-white text-xs font-semibold text-[#2457C5] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Choose Income Certificate PDF</span>
                      </button>
                    </div>
                  )}
                  {docErrors.incomeCert && <p className="text-[11px] text-red-500 mt-1.5">{docErrors.incomeCert}</p>}
                </div>

                {/* 4. Address Proof */}
                <div className={`p-4 rounded-xl border transition-all ${
                  docErrors.addressProof ? 'border-red-400 bg-red-50/30' : addressProofFile ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-white'
                }`}>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    ref={addressProofInputRef}
                    onChange={(e) => handleFileSelection('addressProof', e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-xs text-slate-800">
                      <FileText className="w-4 h-4 text-[#2457C5]" />
                      <span>4. Address Proof <span className="text-red-500">*</span></span>
                    </div>
                    {addressProofFile && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Selected
                      </span>
                    )}
                  </div>

                  {addressProofFile ? (
                    <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                      <div className="truncate max-w-[200px]">
                        <span className="font-mono font-medium text-slate-800 truncate block">{addressProofFile.name}</span>
                        <span className="text-[10px] text-slate-500">{formatBytes(addressProofFile.size)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => addressProofInputRef.current?.click()}
                        className="text-[11px] text-[#2457C5] font-semibold hover:underline cursor-pointer"
                      >
                        Replace
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => addressProofInputRef.current?.click()}
                        className="w-full py-2.5 px-3 rounded-lg border border-dashed border-slate-300 hover:border-[#2457C5] bg-slate-50/50 hover:bg-white text-xs font-semibold text-[#2457C5] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Choose Address Proof PDF</span>
                      </button>
                    </div>
                  )}
                  {docErrors.addressProof && <p className="text-[11px] text-red-500 mt-1.5">{docErrors.addressProof}</p>}
                </div>

              </div>

            </div>

            {/* Bottom Actions for Stage 2 */}
            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => { setStage(1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Back to Personal Details
              </button>

              <button
                type="button"
                onClick={handleContinueToReview}
                className="px-8 py-3 bg-[#2457C5] hover:bg-[#1a44a1] text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
              >
                <span>Continue to Review</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

        {/* STAGE 3: REVIEW BEFORE SUBMISSION */}
        {!isSubmitted && stage === 3 && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              
              <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#10233F]">Review Your Application</h2>
                  <p className="text-xs text-[#667085]">
                    Carefully verify all details and uploaded documents before submitting for review.
                  </p>
                </div>
                <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full font-semibold">
                  Pre-Submission Review
                </span>
              </div>

              {/* Personal Details Summary */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-[#2457C5]" />
                    <h3 className="text-xs font-bold text-[#10233F] uppercase tracking-wider">
                      Section A: Personal Details
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setStage(1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2457C5] hover:underline cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit Personal Details</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Full Name</span>
                    <span className="font-semibold text-slate-800">{personalDetails.fullName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Date of Birth</span>
                    <span className="text-slate-800">{personalDetails.dateOfBirth}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Mobile Number</span>
                    <span className="text-slate-800">{personalDetails.mobileNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Email Address</span>
                    <span className="text-slate-800">{personalDetails.email}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block text-[11px]">Address</span>
                    <span className="text-slate-800">
                      {personalDetails.houseStreet}, {personalDetails.villageCity}, {personalDetails.district}, {personalDetails.state} - {personalDetails.pinCode}
                    </span>
                  </div>
                </div>
              </div>

              {/* Employment and Loan Requirements Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Employment */}
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                    <Briefcase className="w-4 h-4 text-[#2457C5]" />
                    <h3 className="text-xs font-bold text-[#10233F] uppercase tracking-wider">
                      Section B: Employment & Income
                    </h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Employment Type:</span>
                      <span className="font-semibold text-slate-800">{personalDetails.employment.employmentType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Employer / Business:</span>
                      <span className="font-semibold text-slate-800">{personalDetails.employment.employerOrBusinessName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Monthly Income:</span>
                      <span className="font-mono font-bold text-slate-900">
                        ₹{Number(personalDetails.employment.monthlyIncome).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Loan Requirements */}
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                    <Coins className="w-4 h-4 text-[#2457C5]" />
                    <h3 className="text-xs font-bold text-[#10233F] uppercase tracking-wider">
                      Section C: Loan Requirements
                    </h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Requested Loan Type:</span>
                      <span className="font-semibold text-slate-800">{personalDetails.loanRequirements.loanType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Requested Amount:</span>
                      <span className="font-mono font-bold text-[#2457C5]">
                        ₹{Number(personalDetails.loanRequirements.requestedLoanAmount).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tenure & Purpose:</span>
                      <span className="text-slate-800 text-right">
                        {personalDetails.loanRequirements.preferredLoanTenure} months ({personalDetails.loanRequirements.loanPurpose})
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Previous Loans Summary */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                  <CreditCard className="w-4 h-4 text-[#2457C5]" />
                  <h3 className="text-xs font-bold text-[#10233F] uppercase tracking-wider">
                    Section D: Declared Previous Loans
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Active Loans</span>
                    <span className="font-semibold text-slate-800">{personalDetails.previousLoans.hasActiveLoans === 'Yes' ? personalDetails.previousLoans.activeLoansCount : 'None'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Outstanding Amount</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {personalDetails.previousLoans.outstandingAmount ? `₹${Number(personalDetails.previousLoans.outstandingAmount).toLocaleString('en-IN')}` : '₹0'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Monthly EMI Payments</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {personalDetails.previousLoans.monthlyEmi ? `₹${Number(personalDetails.previousLoans.monthlyEmi).toLocaleString('en-IN')}` : '₹0'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Fully Repaid Loans</span>
                    <span className="font-semibold text-slate-800">
                      {personalDetails.previousLoans.hasRepaidLoans === 'Yes' ? personalDetails.previousLoans.repaidLoansCount : 'None'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Uploaded Documents Summary */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-[#2457C5]" />
                    <h3 className="text-xs font-bold text-[#10233F] uppercase tracking-wider">
                      Selected Documents (4 Files Attached)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setStage(2); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2457C5] hover:underline cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit Documents</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 block text-[11px]">Salary Slip:</span>
                      <span className="font-mono text-slate-600 text-[10px] truncate block max-w-[220px]">{salarySlipFile?.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{salarySlipFile ? formatBytes(salarySlipFile.size) : ''}</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 block text-[11px]">Bank Statement:</span>
                      <span className="font-mono text-slate-600 text-[10px] truncate block max-w-[220px]">{bankStatementFile?.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{bankStatementFile ? formatBytes(bankStatementFile.size) : ''}</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 block text-[11px]">Income Certificate:</span>
                      <span className="font-mono text-slate-600 text-[10px] truncate block max-w-[220px]">{incomeCertFile?.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{incomeCertFile ? formatBytes(incomeCertFile.size) : ''}</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 block text-[11px]">Address Proof:</span>
                      <span className="font-mono text-slate-600 text-[10px] truncate block max-w-[220px]">{addressProofFile?.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{addressProofFile ? formatBytes(addressProofFile.size) : ''}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Actions for Stage 3 */}
            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => { setStage(2); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                disabled={isSubmitting}
                className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Back to Document Upload
              </button>

              <button
                type="button"
                onClick={handleSubmitApplication}
                disabled={isSubmitting}
                className="px-8 py-3.5 bg-[#2457C5] hover:bg-[#1a44a1] text-white font-bold rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm hover:shadow-md disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Transmitting Documents...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Submit Application</span>
                  </>
                )}
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
