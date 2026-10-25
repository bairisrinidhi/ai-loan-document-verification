export type PageType = 
  | 'home' 
  | 'signin' 
  | 'signup' 
  | 'applicant-home' 
  | 'loan-application' 
  | 'application-results';

export interface PreviousLoanDetails {
  hasActiveLoans: 'Yes' | 'No' | '';
  activeLoansCount?: string;
  outstandingAmount?: string;
  monthlyEmi?: string;
  loanTypes?: string[];
  hasRepaidLoans: 'Yes' | 'No' | '';
  repaidLoansCount?: string;
}

export interface EmploymentDetails {
  employmentType: 'Salaried' | 'Self-Employed' | '';
  employerOrBusinessName: string;
  monthlyIncome: string;
}

export interface LoanRequirements {
  loanType: 'Personal Loan' | 'Home Loan' | 'Education Loan' | 'Vehicle Loan' | 'Other' | '';
  requestedLoanAmount: string;
  preferredLoanTenure: string;
  loanPurpose: string;
}

export interface PersonalDetailsForm {
  fullName: string;
  dateOfBirth: string;
  mobileNumber: string;
  email: string;
  houseStreet: string;
  villageCity: string;
  district: string;
  state: string;
  pinCode: string;
  // Section B
  employment: EmploymentDetails;
  // Section C
  loanRequirements: LoanRequirements;
  // Section D
  previousLoans: PreviousLoanDetails;
}

export type ApplicationStatus = 
  | 'Draft'
  | 'Application Submitted'
  | 'Document Verification in Progress'
  | 'Review Required'
  | 'Awaiting Bank Employee Review'
  | 'Additional Information Required'
  | 'Approved'
  | 'Rejected';

export interface DocumentVerificationSummary {
  monthlyIncomeConsistency: 'Consistent' | 'Discrepancy' | 'Pending';
  extractedSalaryMonthly?: number;
  extractedBankMonthly?: number;
  annualIncomeCalculation?: number;
  addressConsistency: 'Matched' | 'Minor Discrepancy' | 'Pending';
  overallVerificationStatus: string;
  notes?: string;
}

export interface ApplicationRecord {
  applicationId: string;
  submissionDate: string;
  applicantName: string;
  status: ApplicationStatus;
  timelineStage: 1 | 2 | 3 | 4 | 5; // 1: Personal Details, 2: Documents Submitted, 3: Verification, 4: Review, 5: Decision
  documentVerificationStatus: string;
  bankEmployeeReviewStatus: string;
  finalDecision: string | null;
  employeeComments: string | null;
  approvedTerms?: {
    approvedAmount?: string;
    interestRate?: string;
    tenure?: string;
    otherTerms?: string;
  } | null;
  personalDetails: PersonalDetailsForm;
  uploadedFileNames: {
    salarySlip?: string;
    bankStatement?: string;
    incomeCert?: string;
    addressProof?: string;
  };
  uploadedFileSizes?: {
    salarySlip?: number;
    bankStatement?: number;
    incomeCert?: number;
    addressProof?: number;
  };
  verificationSummary?: DocumentVerificationSummary;
  isFrontendDemo: boolean;
  backendConnected?: boolean;
}

export interface ApplicantNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'info' | 'success' | 'warning';
}

export type UserRole = 'applicant' | 'employee';

export interface ApplicantSignInForm {
  fullName: string;
  password: string;
}

export interface EmployeeSignInForm {
  employeeName: string;
  password: string;
}

export interface ApplicantSignUpForm {
  fullName: string;
  email: string;
  createPassword: string;
  confirmPassword: string;
}

export interface EmployeeSignUpForm {
  employeeFullName: string;
  employeeId: string;
  officialEmail: string;
  createPassword: string;
  confirmPassword: string;
}
