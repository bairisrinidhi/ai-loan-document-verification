/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PageType, ApplicationRecord } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { ApplicantHomePage } from './pages/ApplicantHomePage';
import { LoanApplicationPage } from './pages/LoanApplicationPage';
import { ApplicationResultsPage } from './pages/ApplicationResultsPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const [applicantName, setApplicantName] = useState<string>(() => {
    return sessionStorage.getItem('loansure_applicant_name') || '';
  });
  const [application, setApplication] = useState<ApplicationRecord | null>(() => {
    try {
      const saved = sessionStorage.getItem('loansure_application');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleNavigate = (page: PageType) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplicantSignIn = (name: string) => {
    sessionStorage.setItem('loansure_applicant_name', name);
    setApplicantName(name);
    handleNavigate('applicant-home');
  };

  const handleApplicationSubmit = (record: ApplicationRecord) => {
    setApplication(record);
    try {
      sessionStorage.setItem('loansure_application', JSON.stringify(record));
    } catch {
      // storage limit or non-serializable edge
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('loansure_applicant_name');
    sessionStorage.removeItem('loansure_application');
    setApplicantName('');
    setApplication(null);
    handleNavigate('signin');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#182230]">
      {/* Navigation Bar */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        applicantName={applicantName}
      />

      {/* Main Page Body */}
      <main className="flex-1 flex flex-col">
        {currentPage === 'home' && (
          <HomePage onNavigate={handleNavigate} />
        )}

        {currentPage === 'signin' && (
          <SignInPage 
            onNavigate={handleNavigate}
            onApplicantSignIn={handleApplicantSignIn}
          />
        )}

        {currentPage === 'signup' && (
          <SignUpPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'applicant-home' && (
          <ApplicantHomePage
            applicantName={applicantName}
            hasApplication={Boolean(application)}
            application={application}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        )}

        {currentPage === 'loan-application' && (
          <LoanApplicationPage
            onNavigate={handleNavigate}
            onSubmitApplication={handleApplicationSubmit}
          />
        )}

        {currentPage === 'application-results' && (
          <ApplicationResultsPage
            application={application}
            applicantName={applicantName}
            onNavigate={handleNavigate}
            onUpdateApplication={handleApplicationSubmit}
          />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
