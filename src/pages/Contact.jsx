import { useRef, useState } from 'react';
import SceneAnchor from '../stage/SceneAnchor';
import { ArrowDown, ArrowUpRight } from '../components/ui/Icons';
import { PROFILE } from '../data/portfolioData';
import { supabase } from '../lib/supabase';
import styles from './Contact.module.css';
import { useLanguage } from '../i18n/LanguageContext';

const WHATSAPP_URL = 'https://wa.me/201281283181';
const PHONE_DISPLAY = '+20 01281283181';

const PROJECT_CATEGORIES = [
  'Business website',
  'E-commerce',
  'Web application / dashboard',
  'Website redesign',
  'API / backend integration',
  'Other / unsure',
];

const BUDGET_OPTIONS = [
  'Prefer not to say',
  'Under $500',
  '$500 – $1,500',
  '$1,500 – $3,500',
  '$3,500+',
  'Let’s discuss scope first',
];

const TIMELINE_OPTIONS = [
  'Flexible / exploring',
  'Within 2–4 weeks',
  '1–2 months',
  'Ongoing collaboration',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+0-9(). -]+$/;

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  preferred_contact: '',
  category: '',
  message: '',
  budget: '',
  timeline: '',
  websiteUrl: '',
};

function WhatsAppIcon({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2.75a9.25 9.25 0 0 0-8.04 13.82L2.8 21.2l4.75-1.13A9.25 9.25 0 1 0 12 2.75Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.35 8.85c-.2-.45-.4-.46-.6-.47h-.5c-.18 0-.46.07-.7.33-.24.27-.92.9-.92 2.18s.94 2.53 1.07 2.7c.13.18 1.82 2.9 4.5 3.95 2.22.88 2.68.7 3.16.66.48-.05 1.56-.64 1.78-1.26.22-.62.22-1.15.15-1.26-.06-.11-.24-.18-.5-.31-.26-.13-1.56-.77-1.8-.86-.24-.09-.42-.13-.6.13-.17.27-.68.86-.83 1.04-.15.18-.3.2-.56.07-.26-.13-1.1-.41-2.1-1.3-.78-.7-1.3-1.56-1.45-1.82-.15-.27-.02-.41.11-.54.12-.12.26-.3.4-.46.13-.15.17-.26.26-.44.09-.18.04-.33-.02-.46-.07-.13-.58-1.42-.81-1.95Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function Contact() {
  const { isArabic } = useLanguage();
  const projectCategories = isArabic ? [
    'موقع لشركة', 'متجر إلكتروني', 'تطبيق ويب أو لوحة إدارة', 'إعادة تصميم موقع',
    'API أو ربط خلفي', 'أخرى / غير متأكد',
  ] : PROJECT_CATEGORIES;
  const budgetOptions = isArabic ? [
    'أفضل عدم الإفصاح', 'أقل من 500 دولار', '500 – 1500 دولار', '1500 – 3500 دولار',
    'أكثر من 3500 دولار', 'لنناقش النطاق أولًا',
  ] : BUDGET_OPTIONS;
  const timelineOptions = isArabic ? [
    'مرن / مرحلة استكشاف', 'خلال 2–4 أسابيع', 'خلال شهر إلى شهرين', 'تعاون مستمر',
  ] : TIMELINE_OPTIONS;
  const nameInputRef = useRef(null);
  const submitLockRef = useRef(false);
  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [errors, setErrors] = useState({});
  const [showOptional, setShowOptional] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionState, setSubmissionState] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  function scrollToInquiry(event) {
    event.preventDefault();
    const target = document.getElementById('project-inquiry');
    if (target) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 280);
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSubmissionState(null);
    setErrors((prev) => {
      const next = { ...prev };
      const fieldsToClear = field === 'preferred_contact'
        ? ['preferred_contact', 'email', 'phone']
        : [field];
      fieldsToClear.forEach((fieldName) => delete next[fieldName]);
      return next;
    });
  }

  function validateForm(values) {
    const nextErrors = {};
    if (!values.name.trim()) {
      nextErrors.name = isArabic ? 'اكتب اسمك.' : 'Please enter your name.';
    }

    if (!['email', 'whatsapp', 'phone'].includes(values.preferred_contact)) {
      nextErrors.preferred_contact = isArabic ? 'اختر وسيلة التواصل.' : 'Please choose how you would like to be contacted.';
    }

    if (values.email.trim() && !EMAIL_PATTERN.test(values.email.trim())) {
      nextErrors.email = isArabic ? 'أدخل بريدًا إلكترونيًا صحيحًا.' : 'Please enter a valid email address.';
    }

    if (values.preferred_contact === 'email' && !values.email.trim()) {
      nextErrors.email = isArabic ? 'أدخل بريدك الإلكتروني.' : 'Please enter your email address.';
    }

    const phone = values.phone.trim();
    const phoneDigits = phone.replace(/[^0-9]/g, '').length;
    if (
      phone
      && (!PHONE_PATTERN.test(phone) || phoneDigits < 7 || phoneDigits > 15)
    ) {
      nextErrors.phone = isArabic ? 'أدخل رقم هاتف صحيحًا.' : 'Please enter a valid phone number.';
    } else if (
      ['whatsapp', 'phone'].includes(values.preferred_contact)
      && !phone
    ) {
      nextErrors.phone = isArabic ? 'أدخل رقمًا لهذه الوسيلة.' : 'Please enter a phone number for your preferred contact method.';
    }

    if (!values.category) {
      nextErrors.category = isArabic ? 'اختر أقرب تصنيف للمشروع.' : 'Please choose the closest project category.';
    }
    if (!values.message.trim() || values.message.trim().length < 12) {
      nextErrors.message = isArabic ? 'اكتب ملخصًا لما تريد بناءه، حتى لو في جملة واحدة.' : 'Please share a brief note about what you want to build (at least a sentence).';
    }

    const additionalContext = [
      values.timeline ? `Target timeline: ${values.timeline}` : null,
      values.websiteUrl.trim() ? `Existing website or reference: ${values.websiteUrl.trim()}` : null,
    ].filter(Boolean);
    if ([values.message.trim(), ...additionalContext].join('\n\n').length > 5000) {
      nextErrors.message = isArabic ? 'يرجى اختصار وصف المشروع أو البيانات الاختيارية قبل الإرسال.' : 'Please shorten the project overview or optional context before submitting.';
    }

    if (values.websiteUrl.trim()) {
      try {
        const referenceUrl = new URL(values.websiteUrl.trim());
        if (!['http:', 'https:'].includes(referenceUrl.protocol)) {
          nextErrors.websiteUrl = isArabic ? 'يرجى إدخال رابط http أو https صحيح.' : 'Please enter a valid http or https link.';
        }
      } catch {
        nextErrors.websiteUrl = isArabic ? 'يرجى إدخال رابط http أو https صحيح.' : 'Please enter a valid http or https link.';
      }
    }

    return nextErrors;
  }

  function buildSubmissionPayload(values) {
    const context = [
      values.timeline ? `Target timeline: ${values.timeline}` : null,
      values.websiteUrl.trim() ? `Existing website or reference: ${values.websiteUrl.trim()}` : null,
    ].filter(Boolean);

    return {
      name: values.name.trim(),
      email: values.email.trim() || null,
      phone: values.phone.trim() || null,
      preferred_contact: values.preferred_contact,
      project_type: values.category,
      budget: values.budget || null,
      message: [values.message.trim(), ...context].join('\n\n'),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitLockRef.current) return;

    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstErrorField = [
        'name',
        'preferred_contact',
        'email',
        'phone',
        'category',
        'message',
        'websiteUrl',
      ].find((key) => nextErrors[key]);

      if (firstErrorField === 'name') nameInputRef.current?.focus();
      else if (firstErrorField === 'category') document.getElementById('cat-0')?.focus();
      else {
        const fieldIds = {
          preferred_contact: 'preferred-contact',
          email: 'contact-email',
          phone: 'contact-phone',
          message: 'contact-message',
          websiteUrl: 'contact-url',
        };
        if (firstErrorField === 'websiteUrl') {
          setShowOptional(true);
          window.setTimeout(() => document.getElementById('contact-url')?.focus(), 0);
        } else {
          document.getElementById(fieldIds[firstErrorField])?.focus();
        }
      }
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setSubmissionState(null);

    try {
      const { data, error } = await supabase.functions.invoke('submit-lead', {
        body: buildSubmissionPayload(form),
      });

      if (error) {
        const status = error.context?.status;
        const message = status === 429
          ? (isArabic ? 'تمت محاولات كثيرة مؤخرًا. انتظر دقائق ثم حاول مرة أخرى.' : 'Too many inquiry attempts. Please wait a few minutes before trying again.')
          : (isArabic ? 'تعذر إرسال الطلب. ما كتبتَه ما زال موجودًا، يمكنك المحاولة لاحقًا.' : 'We could not submit your inquiry. Your details are still here; please try again later.');
        setSubmissionState({ type: 'error', message });
        return;
      }

      if (data?.success !== true) {
        setSubmissionState({
          type: 'error',
          message: isArabic ? 'تعذر تأكيد الاستلام. بياناتك ما زالت موجودة، حاول مرة أخرى.' : 'We could not confirm your inquiry was received. Your details are still here; please try again.',
        });
        return;
      }

      setForm({ ...INITIAL_FORM });
      setErrors({});
      setShowOptional(false);
      setSubmissionState({
        type: 'success',
        message: isArabic ? 'وصلني طلبك. سأرد عليك عبر الوسيلة التي اخترتها.' : 'Your inquiry has been received. I’ll follow up using your preferred contact method.',
      });
    } catch {
      setSubmissionState({
        type: 'error',
        message: isArabic ? 'تعذر إرسال طلبك. بياناتك لا تزال محفوظة؛ يرجى المحاولة لاحقًا.' : 'We could not submit your inquiry. Your details are still here; please try again later.',
      });
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function handleCopy(key, text) {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  }

  return (
    <main id="main-content" className="page-main contact-page">
      {/* Hero */}
      <header className="page-head wrap page-head--navy">
        <div className="page-head__copy">
          <p className="page-head__meta mono">
            <span className="mark">{isArabic ? 'تواصل' : 'Contact'}</span>
            <span className="page-head__aside">{isArabic ? 'مشاريع جديدة وتعاونات هندسية' : 'New projects & engineering collaborations'}</span>
          </p>
          <h1 className="h-page page-head__title" data-reveal="mask">
            {isArabic ? 'لديك فكرة أو مشروع ويب؟ لنبدأ به.' : 'Have a website or web system that needs to be built?'}
          </h1>
          <p className="lead page-head__lead">
            {isArabic ? 'أصمم وأنفذ المواقع والمتاجر وتطبيقات React والأنظمة الخلفية. أخبرني بما تريد؛ وسنرى معًا كيف نبدأ.' : 'I design and engineer corporate websites, e-commerce platforms, React applications, and backend APIs. Share where your project stands today and we’ll map out the right next step.'}
          </p>
          <div className={styles.heroActions}>
            <a
              href="#project-inquiry"
              className={`btn btn--cta ${styles.heroPrimaryCta}`}
              onClick={scrollToInquiry}
            >
              {isArabic ? 'أرسل فكرة المشروع' : 'Start your project brief'} <ArrowDown className="btn__arrow" />
            </a>
            <a className={styles.heroSecondaryLink} href={`mailto:${PROFILE.email}`}>
              {isArabic ? 'راسلني مباشرة بالبريد' : 'Email directly'} <ArrowUpRight className="link__arrow" />
            </a>
          </div>
        </div>
        <div className="page-head__scene">
          <SceneAnchor scene="hero" options={{ variant: 'closing' }} bleed={[0.15, 0.15, 0.15, 0.15]} />
        </div>
      </header>

      {/* Client Acquisition Workspace */}
      <section id="project-inquiry" className={`wrap ${styles.workspace}`} aria-labelledby="inquiry-title">
        <div className={styles.layout}>
          {/* Left Rail: Reassurance, Next Steps & Secondary Channels */}
          <aside className={styles.rail}>
            <div className={styles.railIntro}>
              <p className="mark mono" data-reveal="fade">{isArabic ? '01 · ملخص المشروع' : '01 · Project Brief'}</p>
              <h2 id="inquiry-title" className="h-section" data-reveal="mask">
                {isArabic ? 'ابدأ بالفكرة. يمكن ترتيب التفاصيل لاحقًا.' : 'Start with an idea, not a finished spec.'}
              </h2>
              <p className={styles.railLead}>
                {isArabic ? 'لا يلزم وجود وثيقة تفصيلية قبل المراسلة. يكفي أن تشرح ما تريد وما المشكلة التي تحلها.' : 'You do not need technical documentation or every decision figured out before reaching out. A short summary of what you want to achieve is enough to start.'}
              </p>
              <ul className={styles.reassuranceList}>
                {isArabic ? (
                  <>
                    <li>ملحوظة سريعة أو رابط موقع حالي يكفيان للبدء.</li>
                    <li>التواصل الأول لا يلزمك بأي قرار أو دفعة.</li>
                    <li>الميزانية والجدول حقول اختيارية.</li>
                  </>
                ) : (
                  <>
                    <li>Rough notes or an existing website link are completely fine.</li>
                    <li>An initial inquiry carries zero commitment or obligation.</li>
                    <li>Optional budget and timeline fields can be skipped if you’re still exploring.</li>
                  </>
                )}
              </ul>
            </div>

            <div className={styles.stepsBlock}>
              <h3 className={styles.blockLabel}>{isArabic ? 'الخطوات التالية' : 'What happens next'}</h3>
              <ol className={styles.stepsList}>
                <li>
                  <span className={styles.stepNum}>01</span>
                  <div>
                    <strong>{isArabic ? 'أرسل فكرة المشروع' : 'Submit your project brief'}</strong>
                    <p>{isArabic ? 'أراجع ما أرسلته وأتواصل معك.' : 'Your inquiry is submitted for review and follow-up.'}</p>
                  </div>
                </li>
                <li>
                  <span className={styles.stepNum}>02</span>
                  <div>
                    <strong>{isArabic ? 'نحدد المطلوب' : 'Scope & fit review'}</strong>
                    <p>{isArabic ? 'نحدد الأجزاء المطلوبة والنتيجة المتوقعة.' : 'I’ll review your goals and reply with clarifying questions or a practical approach.'}</p>
                  </div>
                </li>
                <li>
                  <span className={styles.stepNum}>03</span>
                  <div>
                    <strong>{isArabic ? 'تحديد مسار التنفيذ' : 'Clear next step'}</strong>
                    <p>{isArabic ? 'نضع نطاقًا واضحًا، وجدولًا وتسليمات.' : 'If it makes sense to work together, we align on deliverables, timeline, and milestones.'}</p>
                  </div>
                </li>
              </ol>
            </div>

            <div className={styles.secondaryChannels} aria-label={isArabic ? 'قنوات تواصل بديلة' : 'Alternative contact channels'}>
              <h3 className={styles.blockLabel}>{isArabic ? 'تفضّل التواصل المباشر؟' : 'Prefer a direct channel?'}</h3>
              <div className={styles.channelRows}>
                <div className={styles.channelItem}>
                  <div className={styles.channelMeta}>
                    <span className={styles.channelKind}>{isArabic ? 'البريد المباشر' : 'Direct Email'}</span>
                    <a className={styles.channelLink} href={`mailto:${PROFILE.email}`}>
                      {PROFILE.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    className={`${styles.copyBtn} ${copiedKey === 'email' ? styles.copyBtnCopied : ''}`}
                    onClick={() => handleCopy('email', PROFILE.email)}
                  >
                    {copiedKey === 'email' ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ' : 'Copy')}
                  </button>
                </div>

                <div className={styles.channelItem}>
                  <div className={styles.channelMeta}>
                    <span className={styles.channelKind}>WhatsApp</span>
                    <a
                      className={styles.channelLink}
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {PHONE_DISPLAY} ↗
                    </a>
                  </div>
                </div>

                <div className={styles.channelItem}>
                  <div className={styles.channelMeta}>
                    <span className={styles.channelKind}>GitHub</span>
                    <a
                      className={styles.channelLink}
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      @{PROFILE.githubHandle} ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Column: Primary Project Inquiry Form */}
          <div className={styles.formPanel}>
            <div className={styles.formHeader}>
              <h2 className={styles.formTitle}>{isArabic ? 'بيانات المشروع' : 'Tell me about your project'}</h2>
              <span className={styles.formTag}>{isArabic ? 'دقيقتان تقريبًا' : 'Takes ~2 minutes'}</span>
            </div>

            <form className={styles.form} onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
              <div className={styles.row2}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="contact-name">
                    {isArabic ? 'اسمك' : 'Your name'}<span className={styles.reqMark} aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="contact-name"
                    name="name"
                    type="text"
                    maxLength={120}
                    autoComplete="name"
                    placeholder={isArabic ? 'الاسم' : 'e.g. Sarah Ahmed'}
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'err-name' : undefined}
                    className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                    required
                  />
                  {errors.name && (
                    <span id="err-name" className={styles.errorMsg} role="alert">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <div className={styles.labelRow}>
                    <label className={styles.label} htmlFor="preferred-contact">
                      {isArabic ? 'التواصل المفضل' : 'Preferred contact method'}<span className={styles.reqMark} aria-hidden="true">*</span>
                    </label>
                  </div>
                  <select
                    id="preferred-contact"
                    name="preferred_contact"
                    value={form.preferred_contact}
                    onChange={(e) => updateField('preferred_contact', e.target.value)}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.preferred_contact)}
                    aria-describedby={errors.preferred_contact ? 'err-preferred-contact' : undefined}
                    className={`${styles.select} ${errors.preferred_contact ? styles.inputError : ''}`}
                    required
                  >
                    <option value="">{isArabic ? 'اختر الوسيلة' : 'Choose a contact method'}</option>
                    <option value="email">{isArabic ? 'البريد الإلكتروني' : 'Email'}</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="phone">{isArabic ? 'الهاتف' : 'Phone'}</option>
                  </select>
                  {errors.preferred_contact && (
                    <span id="err-preferred-contact" className={styles.errorMsg} role="alert">
                      {errors.preferred_contact}
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.row2}>
                <div className={styles.fieldGroup}>
                  <div className={styles.labelRow}>
                    <label className={styles.label} htmlFor="contact-email">
                      {isArabic ? 'البريد الإلكتروني' : 'Email address'}
                      {form.preferred_contact === 'email'
                        ? <span className={styles.reqMark} aria-hidden="true">*</span>
                        : null}
                    </label>
                    {form.preferred_contact !== 'email' && (
                      <span className={styles.optTag}>{isArabic ? 'اختياري' : 'Optional'}</span>
                    )}
                  </div>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    maxLength={254}
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'err-email' : undefined}
                    className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                    required={form.preferred_contact === 'email'}
                  />
                  {errors.email && (
                    <span id="err-email" className={styles.errorMsg} role="alert">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <div className={styles.labelRow}>
                    <label className={styles.label} htmlFor="contact-phone">
                      {isArabic ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp number'}
                      {['whatsapp', 'phone'].includes(form.preferred_contact)
                        ? <span className={styles.reqMark} aria-hidden="true">*</span>
                        : null}
                    </label>
                    {!['whatsapp', 'phone'].includes(form.preferred_contact) && (
                      <span className={styles.optTag}>{isArabic ? 'اختياري' : 'Optional'}</span>
                    )}
                  </div>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    maxLength={32}
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="e.g. +20 123 456 7890"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'err-phone' : undefined}
                    className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
                    required={['whatsapp', 'phone'].includes(form.preferred_contact)}
                  />
                  {errors.phone && (
                    <span id="err-phone" className={styles.errorMsg} role="alert">
                      {errors.phone}
                    </span>
                  )}
                </div>
              </div>

              <fieldset className={styles.categoryFieldset} disabled={isSubmitting}>
                <legend className={styles.label}>
                  {isArabic ? 'ما الذي تريد بناؤه؟' : 'What are you looking to build?'}<span className={styles.reqMark} aria-hidden="true">*</span>
                </legend>
                <div className={styles.categoryGrid}>
                  {projectCategories.map((category, idx) => {
                    const id = `cat-${idx}`;
                    return (
                      <div key={category} className={styles.categoryOption}>
                        <input
                          id={id}
                          className={styles.categoryInput}
                          type="radio"
                          name="category"
                          value={category}
                          checked={form.category === category}
                          onChange={(e) => updateField('category', e.target.value)}
                        />
                        <label htmlFor={id} className={styles.categoryLabel}>
                          {category}
                        </label>
                      </div>
                    );
                  })}
                </div>
                {errors.category && (
                  <span className={styles.errorMsg} role="alert">
                    {errors.category}
                  </span>
                )}
              </fieldset>

              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="contact-message">
                  {isArabic ? 'نبذة عن المشروع' : 'Project overview'}<span className={styles.reqMark} aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  maxLength={5000}
                  placeholder={isArabic ? 'ما الذي تريد بناؤه؟ من سيتعامل معه؟ وما أهم شيء يجب أن يعمله؟' : 'What are you trying to build or fix? Mention the core goal, who will use it, and any key features or pain points.'}
                  value={form.message}
                  onChange={(e) => updateField('message', e.target.value)}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'err-message' : 'hint-message'}
                  className={`${styles.textarea} ${errors.message ? styles.inputError : ''}`}
                  required
                />
                <span id="hint-message" className={styles.microcopy}>
                  {isArabic ? 'بضع جمل كافية، لا يلزم وصف تقني مفصل.' : 'A few sentences are plenty — no formal specification needed.'}
                </span>
                {errors.message && (
                  <span id="err-message" className={styles.errorMsg} role="alert">
                    {errors.message}
                  </span>
                )}
              </div>

              {/* Progressive Disclosure for Optional Qualification Fields */}
              <div className={styles.optionalBlock}>
                <button
                  type="button"
                  className={styles.optionalToggle}
                  aria-expanded={showOptional}
                  disabled={isSubmitting}
                  onClick={() => setShowOptional((prev) => !prev)}
                >
                  <span>{isArabic ? 'بيانات إضافية اختيارية' : 'Add optional context (budget, timeline, or current website)'}</span>
                  <span aria-hidden="true">{showOptional ? '−' : '+'}</span>
                </button>

                {showOptional && (
                  <div className={styles.optionalGrid}>
                    <div className={styles.row2}>
                      <div className={styles.fieldGroup}>
                        <div className={styles.labelRow}>
                          <label className={styles.label} htmlFor="contact-budget">
                            {isArabic ? 'الميزانية المتوقعة' : 'Estimated budget'}
                          </label>
                          <span className={styles.optTag}>{isArabic ? 'اختياري' : 'Optional'}</span>
                        </div>
                        <select
                          id="contact-budget"
                          name="budget"
                          value={form.budget}
                          onChange={(e) => updateField('budget', e.target.value)}
                          disabled={isSubmitting}
                          className={styles.select}
                        >
                          <option value="">{isArabic ? 'اختر نطاقًا (اختياري)' : 'Select a range (optional)'}</option>
                          {budgetOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className={styles.fieldGroup}>
                        <div className={styles.labelRow}>
                          <label className={styles.label} htmlFor="contact-timeline">
                            {isArabic ? 'الجدول المستهدف' : 'Target timeline'}
                          </label>
                          <span className={styles.optTag}>{isArabic ? 'اختياري' : 'Optional'}</span>
                        </div>
                        <select
                          id="contact-timeline"
                          name="timeline"
                          value={form.timeline}
                          onChange={(e) => updateField('timeline', e.target.value)}
                          disabled={isSubmitting}
                          className={styles.select}
                        >
                          <option value="">{isArabic ? 'اختر مدة (اختياري)' : 'Select a timeline (optional)'}</option>
                          {timelineOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className={styles.fieldGroup}>
                      <div className={styles.labelRow}>
                        <label className={styles.label} htmlFor="contact-url">
                          {isArabic ? 'الموقع الحالي أو رابط مرجعي' : 'Existing website or reference link'}
                        </label>
                        <span className={styles.optTag}>{isArabic ? 'اختياري' : 'Optional'}</span>
                      </div>
                      <input
                        id="contact-url"
                        name="websiteUrl"
                        type="url"
                        placeholder={isArabic ? 'https://your-site.com أو رابط Figma / مستند' : 'https://your-site.com or Figma / doc link'}
                        value={form.websiteUrl}
                        onChange={(e) => updateField('websiteUrl', e.target.value)}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(errors.websiteUrl)}
                        aria-describedby={errors.websiteUrl ? 'err-website-url' : undefined}
                        className={`${styles.input} ${errors.websiteUrl ? styles.inputError : ''}`}
                      />
                      {errors.websiteUrl && (
                        <span id="err-website-url" className={styles.errorMsg} role="alert">
                          {errors.websiteUrl}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.submitBar}>
                <button className="btn btn--cta" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (isArabic ? 'جارٍ إرسال الطلب…' : 'Sending inquiry…') : (isArabic ? 'إرسال طلب المشروع' : 'Send project inquiry')}
                  {!isSubmitting && <ArrowUpRight className="btn__arrow" />}
                </button>
                <span className={styles.submitNote} role="status" aria-live="polite">
                  {isSubmitting
                    ? (isArabic ? 'جارٍ إرسال طلبك…' : 'Submitting your inquiry…')
                    : (isArabic ? 'سيُحفظ طلبك للمراجعة والمتابعة.' : 'Your inquiry will be saved for review and follow-up.')}
                </span>
              </div>
            </form>

            {submissionState && (
              <div
                className={`${styles.preparedBox} ${submissionState.type === 'error' ? styles.submitFeedbackError : ''}`}
                role={submissionState.type === 'error' ? 'alert' : 'status'}
                aria-live={submissionState.type === 'error' ? 'assertive' : 'polite'}
                aria-atomic="true"
              >
                <h3 className={styles.preparedTitle}>
                  {submissionState.type === 'success' ? (isArabic ? 'تم استلام الطلب' : 'Inquiry received') : (isArabic ? 'تعذر إرسال الطلب' : 'Inquiry not submitted')}
                </h3>
                <p className={styles.preparedText}>{submissionState.message}</p>
              </div>
            )}

            <div className={styles.orDivider} aria-hidden="true">
              <span>{isArabic ? 'أو' : 'OR'}</span>
            </div>

            <a
              className={styles.whatsappRect}
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={isArabic ? `تواصل مع ${PROFILE.name} مباشرة عبر واتساب (${PHONE_DISPLAY})` : `Skip the brief and message ${PROFILE.name} directly on WhatsApp (${PHONE_DISPLAY})`}
            >
              <span className={styles.whatsappRectLeft}>
                <WhatsAppIcon className={styles.whatsappRectIcon} />
                <span className={styles.whatsappRectText}>
                  <strong>{isArabic ? 'تحدث معي مباشرة عبر واتساب' : 'Skip the brief & message directly on WhatsApp'}</strong>
                      <small>{isArabic ? 'رسالة سريعة تكفي للبدء' : 'Start a conversation immediately'} · {PHONE_DISPLAY}</small>
                </span>
              </span>
              <span className={styles.whatsappRectAction}>
                {isArabic ? 'افتح واتساب' : 'Open WhatsApp'} <ArrowUpRight />
              </span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
