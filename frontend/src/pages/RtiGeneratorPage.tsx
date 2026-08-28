import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { RTIReport } from '../types';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  FileCheck2,
  Download,
  Copy,
  Check,
  Building2,
  Scale,
  MapPin,
  HelpCircle,
  FileText,
  Sparkles
} from 'lucide-react';

export const RtiGeneratorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const villageParam = searchParams.get('village') || 'Kovilpatti North';
  const districtParam = searchParams.get('district') || 'Thoothukudi';
  const schemeParam = searchParams.get('scheme') || 'Rural Housing Support Scheme';
  const appIdParam = searchParams.get('appId') || '';

  const [village, setVillage] = useState(villageParam);
  const [district, setDistrict] = useState(districtParam);
  const [scheme, setScheme] = useState(schemeParam);
  const [applicantName, setApplicantName] = useState('Meenakshi Sundaram (Civic Auditor / Citizen)');
  const [timePeriod, setTimePeriod] = useState('Last 12 Months (2025-2026)');

  const [report, setReport] = useState<RTIReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateReport = async () => {
    try {
      setIsLoading(true);
      const res = await api.generateRTI({
        village,
        district,
        scheme_type: scheme,
        time_period: timePeriod,
        applicant_concern: 'Unusually High Village Rejection Disparity',
        applicant_name_optional: applicantName,
        application_id_optional: appIdParam || undefined,
      });
      setReport(res);
    } catch (err) {
      console.error('Error generating RTI inquiry:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    generateReport();
  }, [village, district, scheme, timePeriod]);

  const handleDownloadPdf = async () => {
    try {
      setIsDownloading(true);
      const blob = await api.downloadRTIPdf({
        village,
        district,
        scheme_type: scheme,
        time_period: timePeriod,
        applicant_concern: 'Unusually High Village Rejection Disparity',
        applicant_name_optional: applicantName,
        application_id_optional: appIdParam || undefined,
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `WelfareLens_RTI_Inquiry_${village.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('PDF download error:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopyText = () => {
    if (!report) return;
    navigator.clipboard.writeText(report.formal_rti_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              RTI Evidence & Statutory Inquiry Generator
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
              RTI Act, 2005 Compliant
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Converts statistical rejection disparities and SHAP findings into structured Right to Information requests.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyText}
            disabled={!report || isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-xs disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy Request Text'}</span>
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={isDownloading || isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-sky-400" />
            <span>{isDownloading ? 'Generating PDF...' : 'Download Official PDF'}</span>
          </button>
        </div>
      </div>

      {/* Inquiry Configuration Parameters */}
      <div className="civic-card p-5 bg-white space-y-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Inquiry Parameters & Jurisdiction Target
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="text-slate-600 block font-semibold mb-1">Target Village Cluster</label>
            <select
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold text-slate-800"
            >
              <option value="Kovilpatti North">Kovilpatti North (71.2% Rejection)</option>
              <option value="Melur South">Melur South (68.4% Rejection)</option>
              <option value="Alangulam East">Alangulam East (64.2% Rejection)</option>
              <option value="Vellalore West">Vellalore West (61.5% Rejection)</option>
              <option value="Kayathar">Kayathar (48.5% Rejection)</option>
              <option value="Ottapidaram Central">Ottapidaram Central (31.2% Rejection)</option>
            </select>
          </div>

          <div>
            <label className="text-slate-600 block font-semibold mb-1">District</label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold text-slate-800"
            />
          </div>

          <div>
            <label className="text-slate-600 block font-semibold mb-1">Welfare Scheme</label>
            <select
              value={scheme}
              onChange={(e) => setScheme(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold text-slate-800"
            >
              <option value="Rural Housing Support Scheme">Rural Housing Support Scheme</option>
              <option value="Senior Citizen Pension Aid">Senior Citizen Pension Aid</option>
              <option value="Smallholder Crop Insurance Subsidy">Smallholder Crop Insurance</option>
              <option value="National Food Security Card (BPL)">National Food Security (BPL)</option>
            </select>
          </div>

          <div>
            <label className="text-slate-600 block font-semibold mb-1">Applicant / Auditor Name</label>
            <input
              type="text"
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold text-slate-800"
            />
          </div>
        </div>
      </div>

      {/* Generated RTI Document Preview */}
      {isLoading ? (
        <div className="civic-card p-6">
          <LoadingSkeleton rows={10} />
        </div>
      ) : report ? (
        <div className="civic-card p-8 bg-white border-slate-200 shadow-sm space-y-6 font-sans">
          {/* Document Header */}
          <div className="text-center border-b border-slate-200 pb-4 space-y-1">
            <span className="text-[11px] font-mono font-bold text-sky-700 uppercase tracking-widest block">
              FORMAL CITIZEN INQUIRY UNDER RIGHT TO INFORMATION ACT, 2005
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              EVIDENCE-BACKED WELFARE REJECTION DISPARITY PETITION
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Reference Inquiry ID: <strong className="font-mono text-slate-800">{report.report_id}</strong> | Dated: {report.date_generated}
            </p>
          </div>

          {/* Addressee Info */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1">
            <div className="font-bold text-slate-900">TO:</div>
            <div className="text-slate-700 font-semibold">{report.target_public_authority}</div>
            <div className="text-slate-500">{report.jurisdiction}</div>
          </div>

          {/* Empirical Ground Section */}
          <div className="space-y-3 text-xs">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs border-b border-slate-100 pb-1">
              1. Empirical Grounds & Statistical Proof
            </h3>
            <p className="text-slate-600 leading-relaxed">
              A public data audit reveals that <strong>{report.statistical_findings.village}</strong> has experienced an aggregate rejection rate of{' '}
              <strong className="text-red-600 font-mono">
                {(report.statistical_findings.village_rejection_rate * 100).toFixed(1)}%
              </strong>{' '}
              ({report.statistical_findings.village_rejected} of {report.statistical_findings.village_applications} applications rejected). This represents a statistically significant elevation of{' '}
              <strong className="text-red-700 font-mono">
                +{(report.statistical_findings.difference * 100).toFixed(1)}%
              </strong>{' '}
              over the district baseline of {(report.statistical_findings.district_avg_rejection * 100).toFixed(1)}% (Two-Proportion Z-Test:{' '}
              <strong className="font-mono text-slate-900">z = {report.statistical_findings.z_statistic.toFixed(2)}, p = {report.statistical_findings.p_value.toFixed(4)}</strong>).
            </p>
          </div>

          {/* Statutory Questionnaire */}
          <div className="space-y-3 text-xs">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs border-b border-slate-100 pb-1">
              2. Specific Questions Submitted under Section 6(1), RTI Act
            </h3>
            <div className="space-y-3 pt-1">
              {report.suggested_questions.map((q) => (
                <div key={q.number} className="p-3 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-1">
                  <div className="flex items-start gap-2">
                    <span className="font-mono font-bold text-sky-700 shrink-0">Q{q.number}.</span>
                    <p className="text-slate-800 font-semibold leading-relaxed">{q.question}</p>
                  </div>
                  <div className="text-[11px] text-slate-500 pl-6">
                    <strong>Statutory Basis:</strong> {q.legal_basis} ({q.statutory_context})
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legal Declaration */}
          <div className="p-4 bg-red-50/50 border border-red-200 rounded-xl text-xs text-red-950 space-y-1">
            <div className="font-bold text-[11px] uppercase tracking-wider">Statutory Notice & Legal Disclaimer</div>
            <p className="text-[11px] leading-relaxed text-slate-600">
              {report.legal_declaration}
            </p>
          </div>
        </div>
      ) : null}

      <ResponsibleAINote />
    </div>
  );
};
