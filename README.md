# LoanSure AI — Intelligent Loan Document Verification System

A simple, modern, professional banking website for an AI-based Loan Document Verification System. Built with React and TypeScript.

## Architecture

This project consists of three dedicated frontend pages designed for a clean presentation:

1. **Home (`/`)**:
   - Navigation Bar with shield/checkmark logo, project name, and direct navigation links.
   - Clean Hero Section with heading *"Your Documents. Our Intelligence. A Smarter Loan Journey."*, supporting description, *"Start Application"* action button, and high-fidelity banking illustration.
   - Four-section Footer (*LoanSure AI*, *Navigation*, *Contact*, *Support*) with academic project notice.

2. **Sign In (`/signin`)**:
   - Page Heading: *"Welcome Back to LoanSure AI"*
   - Two separate, role-isolated side-by-side cards (stacked vertically on mobile):
     - **Applicant Sign In**: Full Name, Password, Sign In action, link to Applicant Registration, and Return Home link.
     - **Bank Employee Sign In**: Employee Name, Password, Sign In action, link to Employee Registration, and Return Home link.

3. **Sign Up (`/signup`)**:
   - Page Heading: *"Create Your LoanSure AI Account"*
   - Two separate, role-isolated side-by-side cards:
     - **Applicant Sign Up**: Full Name, Email Address, Create Password, Confirm Password, Create Account action.
     - **Bank Employee Sign Up**: Employee Full Name, Employee ID, Official Email Address, Create Password, Confirm Password, and Role Authorization Notice.

## Design Identity
- **Colors**: Navy Blue (`#10233F`), Primary Blue (`#2457C5`), Teal Accent (`#12B8A6`), Clean White (`#FFFFFF`), Light Neutral Background (`#F5F7FB`).
- **Typography**: Plus Jakarta Sans.
- **Role Isolation**: Applicant and Bank Employee forms use separate state models and explicit role boundaries.
- **Authentication**: Academic demonstration mode; passwords and credentials are never stored in browser storage.

## Running the Application

```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.
