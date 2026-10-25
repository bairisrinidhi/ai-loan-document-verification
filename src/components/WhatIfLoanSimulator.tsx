import React, { useState, useMemo } from 'react';
import { Calculator, Info, AlertTriangle, CheckCircle2, TrendingUp, RefreshCw, ArrowRight } from 'lucide-react';

interface WhatIfLoanSimulatorProps {
  initialMonthlyIncome?: number;
  existingMonthlyEmi?: number;
  existingOutstandingAmount?: number;
}

export const WhatIfLoanSimulator: React.FC<WhatIfLoanSimulatorProps> = ({
  initialMonthlyIncome,
  existingMonthlyEmi,
}) => {
  // Input states - initialized empty per user instructions (never prefilled with fake applicant info)
  const [monthlyIncome, setMonthlyIncome] = useState<string>('');
  const [existingEmi, setExistingEmi] = useState<string>('');
  const [proposedLoanAmount, setProposedLoanAmount] = useState<string>('');
  const [annualInterestRate, setAnnualInterestRate] = useState<string>('');
  const [tenureMonths, setTenureMonths] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Allow applicant to optionally populate genuine declared details if available
  const hasAvailableDeclaredData = Boolean(
    (initialMonthlyIncome && initialMonthlyIncome > 0) || 
    (existingMonthlyEmi !== undefined && existingMonthlyEmi >= 0)
  );

  const handleUseDeclaredDetails = () => {
    if (initialMonthlyIncome) {
      setMonthlyIncome(String(initialMonthlyIncome));
    }
    if (existingMonthlyEmi !== undefined) {
      setExistingEmi(String(existingMonthlyEmi));
    }
  };

  const handleReset = () => {
    setMonthlyIncome('');
    setExistingEmi('');
    setProposedLoanAmount('');
    setAnnualInterestRate('');
    setTenureMonths('');
    setValidationError(null);
  };

  // Computations using the reducing-balance EMI formula
  const calculations = useMemo(() => {
    setValidationError(null);

    const income = parseFloat(monthlyIncome) || 0;
    const existing = parseFloat(existingEmi) || 0;
    const P = parseFloat(proposedLoanAmount) || 0;
    const annualRate = parseFloat(annualInterestRate) || 0;
    const n = parseFloat(tenureMonths) || 0;

    // Validate inputs
    if (P < 0 || existing < 0 || income < 0 || annualRate < 0 || n < 0) {
      setValidationError('Inputs cannot be negative.');
      return null;
    }

    if (P === 0 || n === 0) {
      return null;
    }

    if (!Number.isInteger(n) || n > 480) {
      setValidationError('Loan tenure must be a valid integer up to 480 months (40 years).');
      return null;
    }

    let newEmi = 0;
    if (annualRate === 0) {
      newEmi = P / n;
    } else {
      const r = annualRate / 12 / 100;
      const factor = Math.pow(1 + r, n);
      newEmi = (P * r * factor) / (factor - 1);
    }

    if (!isFinite(newEmi) || isNaN(newEmi)) {
      setValidationError('Calculation error. Please verify input numbers.');
      return null;
    }

    const currentRemainingIncome = income > 0 ? income - existing : 0;
    const totalEmi = existing + newEmi;
    const proposedRemainingIncome = income > 0 ? income - totalEmi : 0;
    const emiRatio = income > 0 ? (totalEmi / income) * 100 : 0;
    const isEmiExceedingIncome = income > 0 && totalEmi > income;

    return {
      income: Math.round(income),
      existingEmi: Math.round(existing),
      currentRemainingIncome: Math.round(currentRemainingIncome),
      proposedLoanAmount: Math.round(P),
      newEmi: Math.round(newEmi),
      totalEmi: Math.round(totalEmi),
      proposedRemainingIncome: Math.round(proposedRemainingIncome),
      emiRatio: Math.round(emiRatio * 10) / 10,
      isEmiExceedingIncome,
    };
  }, [monthlyIncome, existingEmi, proposedLoanAmount, annualInterestRate, tenureMonths]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#2457C5] flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#10233F]">
              What-If Loan Simulator
            </h2>
            <p className="text-xs text-[#667085]">
              Estimate how a proposed loan could affect your monthly finances and cash flow.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasAvailableDeclaredData && (
            <button
              type="button"
              onClick={handleUseDeclaredDetails}
              className="text-xs font-semibold px-3 py-1.5 bg-blue-50 text-[#2457C5] hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
            >
              Use details from my application
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-slate-500 hover:text-slate-800 p-1.5 transition-colors cursor-pointer"
            title="Reset Simulator"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Simulator Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Monthly Income */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Monthly Income (₹)
          </label>
          <input
            type="number"
            min="0"
            value={monthlyIncome}
            onChange={(e) => setMonthlyIncome(e.target.value)}
            placeholder="e.g. 60000"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2457C5] bg-slate-50/50 focus:bg-white transition-all font-mono"
          />
        </div>

        {/* Existing Total Monthly EMI */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Existing Monthly EMI (₹)
          </label>
          <input
            type="number"
            min="0"
            value={existingEmi}
            onChange={(e) => setExistingEmi(e.target.value)}
            placeholder="e.g. 10000 (or 0)"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2457C5] bg-slate-50/50 focus:bg-white transition-all font-mono"
          />
        </div>

        {/* Proposed New Loan Amount */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Proposed Loan Amount (₹) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            value={proposedLoanAmount}
            onChange={(e) => setProposedLoanAmount(e.target.value)}
            placeholder="e.g. 250000"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2457C5] bg-slate-50/50 focus:bg-white transition-all font-mono"
          />
        </div>

        {/* Annual Interest Rate */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Annual Interest Rate (%) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={annualInterestRate}
            onChange={(e) => setAnnualInterestRate(e.target.value)}
            placeholder="e.g. 10.5"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2457C5] bg-slate-50/50 focus:bg-white transition-all font-mono"
          />
        </div>

        {/* Loan Tenure */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Loan Tenure (months) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="1"
            max="480"
            value={tenureMonths}
            onChange={(e) => setTenureMonths(e.target.value)}
            placeholder="e.g. 36"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2457C5] bg-slate-50/50 focus:bg-white transition-all font-mono"
          />
        </div>

      </div>

      {validationError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Warning if total EMI exceeds monthly income */}
      {calculations && calculations.isEmiExceedingIncome && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Warning: Total Monthly EMI Exceeds Monthly Income</span>
          </div>
          <p className="pl-6 text-amber-700 leading-relaxed text-[11px]">
            Your combined monthly EMI commitments (₹{calculations.totalEmi.toLocaleString('en-IN')}) exceed your declared monthly earnings (₹{calculations.income.toLocaleString('en-IN')}). Consider decreasing the loan principal or extending the tenure.
          </p>
        </div>
      )}

      {/* Comparison: Current Situation vs After Proposed Loan */}
      {calculations ? (
        <div className="space-y-4 pt-2">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Card 1: Current Situation */}
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
              <div className="pb-2 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#10233F] uppercase tracking-wider">
                  Current Situation
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">Existing Financials</span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Monthly Income:</span>
                  <span className="font-mono font-bold text-slate-800">
                    {calculations.income > 0 ? `₹${calculations.income.toLocaleString('en-IN')}` : 'Not Specified'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Existing Monthly EMI:</span>
                  <span className="font-mono font-bold text-slate-800">
                    ₹{calculations.existingEmi.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-600">Estimated Income Remaining:</span>
                  <span className={`font-mono font-bold ${calculations.currentRemainingIncome >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
                    ₹{calculations.currentRemainingIncome.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: After Proposed Loan */}
            <div className="p-5 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
              <div className="pb-2 border-b border-blue-100 flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#10233F] uppercase tracking-wider">
                  After Proposed Loan
                </h3>
                <span className="text-[10px] text-[#2457C5] font-semibold">Projected Impact</span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-blue-100/60">
                  <span className="text-slate-600">Proposed Loan EMI:</span>
                  <span className="font-mono font-bold text-[#2457C5] text-sm">
                    ₹{calculations.newEmi.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-blue-100/60">
                  <span className="text-slate-600">Total Monthly EMI:</span>
                  <span className="font-mono font-bold text-slate-900">
                    ₹{calculations.totalEmi.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-blue-100/60">
                  <span className="text-slate-600">Estimated Income Remaining:</span>
                  <span className={`font-mono font-bold ${calculations.proposedRemainingIncome >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                    ₹{calculations.proposedRemainingIncome.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-600">EMI-to-Income Ratio:</span>
                  <span className={`font-mono font-bold ${calculations.emiRatio > 50 ? 'text-red-600' : calculations.emiRatio > 35 ? 'text-amber-600' : 'text-emerald-700'}`}>
                    {calculations.income > 0 ? `${calculations.emiRatio}%` : 'Provide Income'}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Ratio guidance note */}
          <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/80 leading-relaxed">
            <strong>Note on Debt Capacity:</strong> Financial institutions typically recommend an EMI-to-income ratio below 40%–50% to maintain household emergency savings. Calculated ratios are provided for educational awareness only and do not guarantee loan approval or rejection.
          </div>

        </div>
      ) : (
        <div className="p-6 rounded-xl bg-slate-50/60 border border-dashed border-slate-200 text-center text-xs text-slate-500">
          Enter your proposed loan amount, annual interest rate, and tenure in months to calculate estimated monthly payments and view the financial impact comparison.
        </div>
      )}

      {/* Mandatory Disclaimer */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-500 leading-relaxed flex items-start gap-2">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <span>
          This simulator provides estimates for financial planning only. Actual loan eligibility, interest rates, and approval depend on the lender's assessment and applicable policies.
        </span>
      </div>

    </div>
  );
};
