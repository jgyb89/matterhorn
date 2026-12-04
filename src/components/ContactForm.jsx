// src/components/ContactForm.jsx
import { useState, useId, useRef, useEffect } from 'react';
import DOMPurify from 'isomorphic-dompurify';
import { withBase } from '../lib/url.js';

/**
 * Standard Gravity Forms Field IDs matching the headless WordPress backend template.
 * TODO: Verify these field IDs against Joey Matterhorn's Gravity Form on wp.joeymatterhorn.com.
 */
export const GF_FIELD_IDS = Object.freeze({
  COMPANY: 4,
  EMAIL: 5,
  PHONE: 6,
  MESSAGE: 9,
  FIRST_NAME: 12,
  LAST_NAME: 13,
});

const SUBMIT_GF_FORM_MUTATION = `
  mutation SubmitLeadForm($input: SubmitGfFormInput!) {
    submitGfForm(input: $input) {
      confirmation {
        type
        message
        url
      }
      errors {
        id
        message
      }
    }
  }
`;

const FIELD_ORDER = ['firstName', 'lastName', 'email', 'phone'];

const FIELD_LABELS = {
  firstName: 'First Name',
  lastName: 'Last Name',
  email: 'Email Address',
  phone: 'Phone Number',
};

/**
 * Resolves the WPGraphQL endpoint from environment variables.
 */
function getGraphQLEndpoint() {
  if (typeof import.meta !== 'undefined') {
    if (import.meta.env?.PUBLIC_WORDPRESS_GRAPHQL_URL) {
      return import.meta.env.PUBLIC_WORDPRESS_GRAPHQL_URL;
    }
    if (import.meta.env?.PUBLIC_WORDPRESS_API_URL) {
      const url = import.meta.env.PUBLIC_WORDPRESS_API_URL;
      if (url.endsWith('/graphql')) return url;
      return `${url.replace(/\/wp-json\/.*$/, '')}/graphql`;
    }
  }
  return 'https://wp.joeymatterhorn.com/graphql';
}

/**
 * Resolves the Gravity Forms REST API v2 submission endpoint for fallback requests.
 */
function getRestSubmissionEndpoint(id) {
  if (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_WORDPRESS_API_URL) {
    const url = import.meta.env.PUBLIC_WORDPRESS_API_URL;
    const origin = url.replace(/\/wp-json\/.*$/, '').replace(/\/graphql$/, '');
    return `${origin}/wp-json/gf/v2/forms/${id}/submissions`;
  }
  return `https://wp.joeymatterhorn.com/wp-json/gf/v2/forms/${id}/submissions`;
}

/**
 * Formats raw digits into US phone format: (XXX) XXX-XXXX
 */
export function formatPhoneNumber(value = '') {
  let digits = value.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);
  if (digits.length === 0) return '';
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

function validateField(name, value) {
  const trimmed = String(value || '').trim();
  switch (name) {
    case 'firstName':
      return trimmed ? '' : 'Please enter your first name.';
    case 'lastName':
      return trimmed ? '' : 'Please enter your last name.';
    case 'email':
      if (!trimmed) return 'Please enter your email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
        ? ''
        : 'Enter an email address in the format you@example.com.';
    case 'phone': {
      const digits = trimmed.replace(/\D/g, '');
      if (!digits) return 'Please enter your 10-digit phone number.';
      return digits.length === 10
        ? ''
        : 'Enter a 10-digit US phone number like (555) 234-5678.';
    }
    default:
      return '';
  }
}

export default function ContactForm({ formId = 1, submitLabel = 'Send Message' }) {
  const uid = useId();
  const inputRefs = useRef({});
  const touchedRef = useRef({});
  const announceTimerRef = useRef(null);
  const announcedFieldRef = useRef('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    return () => {
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    };
  }, []);

  const scheduleAnnouncement = (fieldName, message) => {
    if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    setLiveAnnouncement('');
    announcedFieldRef.current = fieldName;
    announceTimerRef.current = setTimeout(() => {
      setLiveAnnouncement(`${FIELD_LABELS[fieldName]}: ${message}`);
    }, 500);
  };

  const clearAnnouncementIfField = (fieldName) => {
    if (announcedFieldRef.current === fieldName) {
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
      setLiveAnnouncement('');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === 'phone' ? formatPhoneNumber(value) : value;
    touchedRef.current[name] = true;

    setFormData((prev) => ({
      ...prev,
      [name]: nextValue,
    }));

    if (fieldErrors[name]) {
      const err = validateField(name, nextValue);
      if (!err) {
        setFieldErrors((prev) => ({ ...prev, [name]: '' }));
        clearAnnouncementIfField(name);
      }
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!touchedRef.current[name] && !fieldErrors[name]) return;

    const err = validateField(name, value);
    setFieldErrors((prev) => ({ ...prev, [name]: err }));
    if (err) {
      scheduleAnnouncement(name, err);
    } else {
      clearAnnouncementIfField(name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const nextErrors = {};
    let firstInvalid = null;

    for (const fieldName of FIELD_ORDER) {
      const err = validateField(fieldName, formData[fieldName]);
      if (err) {
        nextErrors[fieldName] = err;
        touchedRef.current[fieldName] = true;
        if (!firstInvalid) firstInvalid = fieldName;
      }
    }

    if (firstInvalid) {
      setFieldErrors(nextErrors);
      inputRefs.current[firstInvalid]?.focus();
      return;
    }

    setFieldErrors({});
    setStatus('submitting');

    const sanitizedMessage = DOMPurify.sanitize(formData.message.trim());

    try {
      // Attempt 1: WPGraphQL submitGfForm mutation
      try {
        const response = await fetch(getGraphQLEndpoint(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: SUBMIT_GF_FORM_MUTATION,
            variables: {
              input: {
                id: String(formId),
                fieldValues: [
                  { id: GF_FIELD_IDS.FIRST_NAME, value: formData.firstName.trim() },
                  { id: GF_FIELD_IDS.LAST_NAME, value: formData.lastName.trim() },
                  { id: GF_FIELD_IDS.EMAIL, emailValues: { value: formData.email.trim() } },
                  { id: GF_FIELD_IDS.PHONE, value: formData.phone.trim() },
                  { id: GF_FIELD_IDS.COMPANY, value: formData.company.trim() },
                  { id: GF_FIELD_IDS.MESSAGE, value: sanitizedMessage },
                ],
              },
            },
          }),
        });

        const result = await response.json();
        const gfErrors = result?.data?.submitGfForm?.errors;
        if (gfErrors && gfErrors.length > 0) {
          throw new Error(gfErrors[0].message || 'Validation failed on the server.');
        }
        if (!result.errors) {
          setStatus('success');
          window.location.assign(withBase('/thankyou/'));
          return;
        }
        console.warn('[WPGraphQL] Schema error on submitGfForm; engaging Gravity Forms REST fallback.');
      } catch (gqlErr) {
        console.warn('[WPGraphQL] Submission unavailable; engaging Gravity Forms REST fallback.', gqlErr);
      }

      // Attempt 2: Gravity Forms REST API v2 fallback
      // Use redirect: 'manual' so cross-origin 302 confirmation redirects do not trigger CORS errors.
      const restRes = await fetch(getRestSubmissionEndpoint(formId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'manual',
        body: JSON.stringify({
          [`input_${GF_FIELD_IDS.FIRST_NAME}`]: formData.firstName.trim(),
          [`input_${GF_FIELD_IDS.LAST_NAME}`]: formData.lastName.trim(),
          [`input_${GF_FIELD_IDS.EMAIL}`]: formData.email.trim(),
          [`input_${GF_FIELD_IDS.PHONE}`]: formData.phone.trim(),
          [`input_${GF_FIELD_IDS.COMPANY}`]: formData.company.trim(),
          [`input_${GF_FIELD_IDS.MESSAGE}`]: sanitizedMessage,
        }),
      });

      // Gravity Forms only returns a 3xx redirect (opaqueredirect / status 0) when validation passes.
      let isSuccess =
        restRes.type === 'opaqueredirect' ||
        (restRes.status >= 300 && restRes.status < 400) ||
        restRes.status === 0;

      if (!isSuccess) {
        const restJson = await restRes.json().catch(() => null);
        if (restRes.ok && restJson?.is_valid !== false) {
          isSuccess = true;
        } else {
          const msg = restJson?.validation_messages
            ? Object.values(restJson.validation_messages).join(', ')
            : 'Validation failed on the server.';
          throw new Error(msg);
        }
      }

      setStatus('success');
      // Redirect to isolated conversion page so GA4 fires 'generate_lead'
      window.location.assign(withBase('/thankyou/'));
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err.message || 'Unable to reach the form server. Please email us directly.'
      );
    }
  };

  return (
    <form className="contact-form" method="POST" onSubmit={handleSubmit} noValidate>
      <div className="visually-hidden" aria-live="polite">
        {liveAnnouncement}
      </div>

      <div className="contact-form__row">
        <div className="contact-form__field">
          <label htmlFor={`${uid}-firstName`}>
            First Name <span aria-hidden="true">*</span>
          </label>
          <input
            ref={(el) => {
              inputRefs.current.firstName = el;
            }}
            id={`${uid}-firstName`}
            name="firstName"
            type="text"
            autoComplete="given-name"
            enterKeyHint="next"
            required
            aria-invalid={fieldErrors.firstName ? 'true' : 'false'}
            aria-describedby={fieldErrors.firstName ? `${uid}-firstName-error` : undefined}
            value={formData.firstName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Jane"
          />
          {fieldErrors.firstName && (
            <p id={`${uid}-firstName-error`} className="contact-form__field-error">
              {fieldErrors.firstName}
            </p>
          )}
        </div>

        <div className="contact-form__field">
          <label htmlFor={`${uid}-lastName`}>
            Last Name <span aria-hidden="true">*</span>
          </label>
          <input
            ref={(el) => {
              inputRefs.current.lastName = el;
            }}
            id={`${uid}-lastName`}
            name="lastName"
            type="text"
            autoComplete="family-name"
            enterKeyHint="next"
            required
            aria-invalid={fieldErrors.lastName ? 'true' : 'false'}
            aria-describedby={fieldErrors.lastName ? `${uid}-lastName-error` : undefined}
            value={formData.lastName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Doe"
          />
          {fieldErrors.lastName && (
            <p id={`${uid}-lastName-error`} className="contact-form__field-error">
              {fieldErrors.lastName}
            </p>
          )}
        </div>
      </div>

      <div className="contact-form__row">
        <div className="contact-form__field">
          <label htmlFor={`${uid}-email`}>
            Email Address <span aria-hidden="true">*</span>
          </label>
          <span id={`${uid}-email-hint`} className="contact-form__hint">
            Format: you@example.com
          </span>
          <input
            ref={(el) => {
              inputRefs.current.email = el;
            }}
            id={`${uid}-email`}
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            required
            aria-invalid={fieldErrors.email ? 'true' : 'false'}
            aria-describedby={
              fieldErrors.email ? `${uid}-email-hint ${uid}-email-error` : `${uid}-email-hint`
            }
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="jane@company.com"
          />
          {fieldErrors.email && (
            <p id={`${uid}-email-error`} className="contact-form__field-error">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="contact-form__field">
          <label htmlFor={`${uid}-phone`}>
            Phone Number <span aria-hidden="true">*</span>
          </label>
          <span id={`${uid}-phone-hint`} className="contact-form__hint">
            10-digit US number: (555) 234-5678
          </span>
          <input
            ref={(el) => {
              inputRefs.current.phone = el;
            }}
            id={`${uid}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="next"
            required
            aria-invalid={fieldErrors.phone ? 'true' : 'false'}
            aria-describedby={
              fieldErrors.phone ? `${uid}-phone-hint ${uid}-phone-error` : `${uid}-phone-hint`
            }
            value={formData.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="(555) 234-5678"
          />
          {fieldErrors.phone && (
            <p id={`${uid}-phone-error`} className="contact-form__field-error">
              {fieldErrors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="contact-form__field">
        <label htmlFor={`${uid}-company`}>Company / Brand (Optional)</label>
        <input
          id={`${uid}-company`}
          name="company"
          type="text"
          autoComplete="organization"
          enterKeyHint="next"
          aria-invalid="false"
          value={formData.company}
          onChange={handleChange}
          placeholder="Acme Media"
        />
      </div>

      <div className="contact-form__field">
        <label htmlFor={`${uid}-message`}>How can Joey Matterhorn help?</label>
        <textarea
          id={`${uid}-message`}
          name="message"
          rows={4}
          enterKeyHint="done"
          aria-invalid="false"
          value={formData.message}
          onChange={handleChange}
          placeholder="Share your goals, questions, or project details..."
        />
      </div>

      {status === 'error' && (
        <p className="contact-form__error" role="alert">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        className="btn btn--primary contact-form__submit"
        disabled={status === 'submitting'}
      >
        {status === 'submitting' ? 'Sending...' : submitLabel}
      </button>
    </form>
  );
}
