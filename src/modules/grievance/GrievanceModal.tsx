import {
  AlertTriangle,
  CheckCircle2,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { TranslationDictionary } from '../../i18n/translations';
import { modulesApiService } from '../../services/modulesApiService';
import type { LanguageCode } from '../../types/app';
import type { GrievanceCategory, GrievanceSubmitResult } from '../../types/grievance';

interface GrievanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: LanguageCode;
  t: TranslationDictionary;
  defaultCategory?: GrievanceCategory;
}

const CATEGORIES: ReadonlyArray<{ id: GrievanceCategory; en: string; hi: string }> = [
  { id: 'weather_data', en: 'Weather & Forecast Data', hi: 'मौसम और पूर्वानुमान डेटा' },
  { id: 'news_live_tv', en: 'News & Live TV Streams', hi: 'समाचार और लाइव टीवी स्ट्रीम' },
  { id: 'currency_countries', en: 'Currency & Explore Countries', hi: 'मुद्रा और देश जानकारी' },
  { id: 'movies_media', en: 'Movies & Preview Trailers', hi: 'फ़िल्में और ट्रेलर' },
  { id: 'bug_performance', en: 'Bug or Performance Issue', hi: 'बग या प्रदर्शन समस्या' },
  { id: 'accessibility_ui', en: 'Accessibility & UI Feedback', hi: 'सुगम्यता और UI सुझाव' },
  { id: 'privacy_rights', en: 'Privacy or Content Rights Notice', hi: 'गोपनीयता या सामग्री अधिकार सूचना' },
  { id: 'other', en: 'Other Inquiry', hi: 'अन्य विषय' },
];

const EMAIL_CHECK =
  /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[^\s@<>()[\]\\,;:\s@"]{2,}$/;

function generateToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `grv-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function GrievanceModal({
  isOpen,
  onClose,
  language,
  t,
  defaultCategory = 'bug_performance',
}: GrievanceModalProps) {
  const [fullName, setFullName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [category, setCategory] = useState<GrievanceCategory>(defaultCategory);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => generateToken());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GrievanceSubmitResult | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCategory(defaultCategory);
      setError(null);
    }
  }, [isOpen, defaultCategory]);

  // Escape to close & lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const resetForm = () => {
    setFullName('');
    setUserEmail('');
    setCategory(defaultCategory);
    setSubject('');
    setDetails('');
    setError(null);
    setResult(null);
    setIdempotencyKey(generateToken());
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = fullName.trim();
    const cleanEmail = userEmail.trim();
    const cleanSubject = subject.trim();
    const cleanDetails = details.trim();

    if (cleanName.length < 2 || cleanName.length > 100 || /[\r\n]/.test(cleanName)) {
      setError(
        language === 'hi'
          ? 'कृपया अपना पूरा नाम लिखें (2 से 100 अक्षर)।'
          : 'Please enter your full name (2 to 100 characters).'
      );
      return;
    }
    if (!EMAIL_CHECK.test(cleanEmail)) {
      setError(
        language === 'hi'
          ? 'कृपया पुष्टिकरण के लिए एक मान्य ईमेल पता दर्ज करें।'
          : 'Please enter a valid email address so we can send your confirmation.'
      );
      return;
    }
    if (cleanSubject.length < 4 || cleanSubject.length > 140 || /[\r\n]/.test(cleanSubject)) {
      setError(
        language === 'hi'
          ? 'विषय 4 से 140 अक्षरों के बीच एक पंक्ति में होना चाहिए।'
          : 'Subject must be a single line between 4 and 140 characters.'
      );
      return;
    }
    if (cleanDetails.length < 15 || cleanDetails.length > 4000) {
      setError(
        language === 'hi'
          ? 'शिकायत का विवरण 15 से 4000 अक्षरों के बीच होना चाहिए।'
          : 'Complaint details must be between 15 and 4000 characters.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await modulesApiService.submitGrievance({
        fullName: cleanName,
        userEmail: cleanEmail,
        category,
        subject: cleanSubject,
        details: cleanDetails,
        idempotencyKey,
        language,
      });
      setResult(response);
      setSubmitting(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit complaint right now.');
      setSubmitting(false);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="grievance-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={t.grievanceTitle}
          className="fixed inset-0 z-50 bg-[#060D17]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <motion.div
            key="grievance-modal-card"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
          >
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#ECCAD1] dark:border-[#513666] flex items-start justify-between gap-3 shrink-0">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#E54F6D]/15 border border-[#E54F6D]/35 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#261633] dark:text-[#FDF2F4]">
                    {t.grievanceTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                    {t.grievanceSubtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.closeModal}
                className="w-9 h-9 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] flex items-center justify-center text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              {/* Zero-Database Privacy Indicator */}
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.grievancePrivacyBadge}</span>
              </div>

              {result ? (
                <section
                  role="status"
                  className={`rounded-2xl border p-5 space-y-4 ${
                    result.partialFailure
                      ? 'bg-amber-500/10 border-amber-500/40'
                      : 'bg-[#FDF5F6] dark:bg-[#1D1226]/70 border-[#ECCAD1] dark:border-[#513666]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {result.partialFailure ? (
                      <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" aria-hidden="true" />
                    )}
                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-bold text-[#261633] dark:text-[#FDF2F4]">
                        {result.partialFailure ? t.grievancePartialTitle : t.grievanceSuccessTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC]">
                        {result.message}
                      </p>
                    </div>
                  </div>

                  {/* Clean summary showing ONLY Reference ID and User's Own Email */}
                  <dl className="divide-y divide-[#ECCAD1] dark:divide-[#513666] text-xs sm:text-sm">
                    <div className="py-2.5 flex justify-between gap-2">
                      <dt className="text-[#6A527A] dark:text-[#D6BEDC]">
                        {t.grievanceReferenceLabel}
                      </dt>
                      <dd className="font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                        {result.referenceId}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-2">
                      <dt className="text-[#6A527A] dark:text-[#D6BEDC]">
                        {t.grievanceYourEmailLabel}
                      </dt>
                      <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] break-all text-right">
                        {result.userEmail}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-2">
                      <dt className="text-[#6A527A] dark:text-[#D6BEDC]">
                        {t.grievanceConfirmationStatusLabel}
                      </dt>
                      <dd
                        className={`font-semibold ${
                          result.userConfirmationSent
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {result.userConfirmationSent
                          ? t.grievanceDeliveredLabel
                          : t.grievancePendingLabel}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2 rounded-xl bg-[#E54F6D] text-white text-xs font-semibold hover:bg-[#D63B5B] cursor-pointer"
                    >
                      {t.grievanceNewBtn}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-xs font-semibold text-[#261633] dark:text-[#FDF2F4] cursor-pointer"
                    >
                      {t.closeModal}
                    </button>
                  </div>
                </section>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
                    >
                      <span>{error}</span>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 font-semibold text-xs shrink-0 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" aria-hidden="true" />
                        <span>{t.retryButton}</span>
                      </button>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="grievance-modal-fullname"
                      className="block text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]"
                    >
                      {t.grievanceFullNameLabel} *
                    </label>
                    <input
                      id="grievance-modal-fullname"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.grievanceFullNamePlaceholder}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="grievance-modal-email"
                      className="block text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]"
                    >
                      {t.grievanceEmailLabel} *
                    </label>
                    <input
                      id="grievance-modal-email"
                      type="email"
                      required
                      maxLength={160}
                      autoComplete="email"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      placeholder={t.grievanceEmailPlaceholder}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="grievance-modal-category"
                      className="block text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]"
                    >
                      {t.grievanceCategoryLabel} *
                    </label>
                    <select
                      id="grievance-modal-category"
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value as GrievanceCategory)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {language === 'hi' ? cat.hi : cat.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="grievance-modal-subject"
                      className="block text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]"
                    >
                      {t.grievanceSubjectLabel} *
                    </label>
                    <input
                      id="grievance-modal-subject"
                      type="text"
                      required
                      minLength={4}
                      maxLength={140}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={t.grievanceSubjectPlaceholder}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="grievance-modal-details"
                        className="block text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]"
                      >
                        {t.grievanceDetailsLabel} *
                      </label>
                      <span className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                        {details.length} / 4000
                      </span>
                    </div>
                    <textarea
                      id="grievance-modal-details"
                      required
                      rows={5}
                      minLength={15}
                      maxLength={4000}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder={t.grievanceDetailsPlaceholder}
                      className="w-full p-3.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D] resize-y"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-medium text-[#261633] dark:text-[#FDF2F4] cursor-pointer min-h-[42px]"
                    >
                      {t.grievanceClearFormBtn}
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E54F6D] text-white font-semibold text-sm hover:bg-[#D63B5B] transition-colors cursor-pointer disabled:opacity-60 min-h-[42px]"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{submitting ? t.grievanceSubmittingBtn : t.grievanceSubmitBtn}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
