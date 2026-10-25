/**
 * API Service for LoanSure AI Python FastAPI Backend Integration
 * Endpoint: /verify-documents
 * Accepts: salary_slip, bank_statement, income_certificate, address_proof (multipart/form-data)
 */

export interface BackendVerificationResult {
  connected: boolean;
  endpointUrl: string;
  data: any | null;
  error?: string;
  isFrontendDemo: boolean;
}

// Configurable API URL with fallback to local FastAPI default port 8000
const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000';

export async function verifyDocumentsWithBackend(files: {
  salarySlip: File;
  bankStatement: File;
  incomeCert: File;
  addressProof: File;
}): Promise<BackendVerificationResult> {
  const formData = new FormData();
  formData.append('salary_slip', files.salarySlip);
  formData.append('bank_statement', files.bankStatement);
  formData.append('income_certificate', files.incomeCert);
  formData.append('address_proof', files.addressProof);

  const endpointUrl = `${API_BASE_URL}/verify-documents`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(endpointUrl, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return {
        connected: false,
        endpointUrl,
        data: null,
        error: `Backend responded with HTTP ${response.status}: ${errText || response.statusText}. Document files have not been saved permanently.`,
        isFrontendDemo: true,
      };
    }

    const data = await response.json();
    return {
      connected: true,
      endpointUrl,
      data,
      isFrontendDemo: false,
    };
  } catch (err: any) {
    // If backend is not running or network fails, clearly report disconnected status
    return {
      connected: false,
      endpointUrl,
      data: null,
      error: `FastAPI backend at ${endpointUrl} is unreachable. Operating in Frontend Demonstration mode. Selected documents have not been uploaded or stored in the database.`,
      isFrontendDemo: true,
    };
  }
}
