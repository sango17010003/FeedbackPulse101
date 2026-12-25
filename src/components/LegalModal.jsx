import React from 'react';
import { X } from 'lucide-react';
import { THEME } from '../lib/fp101Helpers';

export default function LegalModal({ type, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
      <div className={`max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-4 ${THEME.card}`}>
        <div className="flex justify-between items-center sticky top-0 pb-2 border-b border-white/15">
          <h3 className="font-extrabold text-base sm:text-lg text-white">
            {type === 'terms' && 'Terms & Conditions — FeedbackPulse101'}
            {type === 'privacy' && 'Privacy Policy, Sub-Processors & Breach Policy (DPDP Act, 2023)'}
            {type === 'refund' && 'Refund & Cancellation Policy'}
            {type === 'contact' && 'Contact, Sales & Grievance Officer'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
        </div>

        {type === 'terms' && (
          <div className={`text-xs sm:text-sm space-y-3 leading-relaxed ${THEME.muted}`}>
            <p><strong className="text-white">1. Scope of Service:</strong> FeedbackPulse101 (MSME Registered Enterprise, Bhopal/Raisen, MP, India) provides QR &amp; NFC stand routing software and merchant dashboards.</p>
            <p><strong className="text-white">2. Eligibility &amp; Parental Verification:</strong> Users must be 18+ years old, or complete verifiable Parent/Guardian double-OTP verification prior to account activation.</p>
            <p><strong className="text-white">3. Anti-Review-Gating &amp; Consumer Protection Compliance:</strong> In compliance with the Consumer Protection Act, 2019 and CCPA Guidelines, merchants must never fabricate reviews, offer cash/discounts in exchange for positive ratings, or coerce customers.</p>
          </div>
        )}

        {type === 'privacy' && (
          <div className={`text-xs sm:text-sm space-y-3 leading-relaxed ${THEME.muted}`}>
            <p><strong className="text-white">1. Data Minimization &amp; Zero Ad Trackers:</strong> We collect only strictly required business owner credentials (email, name, stand configuration) and voluntary guest survey ratings. Zero advertising or behavioral tracking cookies are used.</p>
            <p><strong className="text-white">2. Granular Consent &amp; Timestamps:</strong> All consents (Terms, Privacy, Age/Parental Double-OTP, and separate optional Marketing) are unchecked by default and logged with exact ISO timestamps.</p>
            <p><strong className="text-white">3. Account Deletion &amp; 15-Day Recovery Window:</strong> When an owner triggers OTP-verified account deletion, they are immediately signed out and dashboard access is locked. Accounts can only be restored after payment and Super Admin approval within <strong className="text-white">15 days</strong>; after 15 days, all data is permanently purged.</p>
            <p><strong className="text-white">4. Authorized Sub-Processors (DPDP Section 8(2) DPAs Executed):</strong></p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong className="text-white">Cloudflare, Inc.</strong> — CDN Hosting, DNS, SSL/TLS &amp; Turnstile Bot Protection (Global Edge)</li>
              <li><strong className="text-white">Supabase, Inc.</strong> — PostgreSQL Database, Row-Level Security &amp; OTP Auth (AWS Cloud)</li>
              <li><strong className="text-white">Resend, Inc.</strong> — Transactional 8-Digit OTP &amp; 15-Day Non-PII Survey Report Email Delivery (US/Global Cloud)</li>
              <li><strong className="text-white">Google LLC (Google Maps)</strong> — Destination review platform when guests voluntarily choose to post publicly</li>
            </ul>
            <p><strong className="text-white">5. 72-Hour Data Breach Notification:</strong> Automated anomaly alerts trigger immediately upon detection, and any confirmed personal data breach is reported within <strong className="text-white">72 hours</strong> to the Data Protection Board of India and affected users.</p>
          </div>
        )}

        {type === 'refund' && (
          <div className={`text-xs sm:text-sm space-y-3 leading-relaxed ${THEME.muted}`}>
            <p>Physical QR/NFC stands include transit-damage replacement. Active subscription plans and custom multi-stand bundles can be cancelled anytime in the Owner Dashboard via 8-digit OTP verification prior to the next billing cycle.</p>
          </div>
        )}

        {type === 'contact' && (
          <div className={`text-xs sm:text-sm space-y-3 leading-relaxed ${THEME.muted}`}>
            <p><strong className="text-white">Enterprise Name:</strong> FeedbackPulse101 (MSME Registered Enterprise)</p>
            <p><strong className="text-white">Location:</strong> Bhopal / Raisen, Madhya Pradesh, India</p>
            <p><strong className="text-white">Phone &amp; WhatsApp Support:</strong> +91 8827379677</p>
            <p><strong className="text-white">Sales &amp; New Stand Orders:</strong> sales@feedbackpulse101.in</p>
            <p><strong className="text-white">Technical Support:</strong> support@feedbackpulse101.in</p>
            <p><strong className="text-white">DPDP Privacy &amp; Grievance Officer:</strong> grievance@feedbackpulse101.in (Response within 48 hours)</p>
          </div>
        )}
      </div>
    </div>
  );
}
