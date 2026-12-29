import { useRef, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { useInViewOnce } from '../../hooks/useMedia';
import { play } from '../../lib/audio';
import { Magnetic } from '../ui/Magnetic';

type FieldErrors = { name?: string; email?: string; message?: string };
type Status = 'idle' | 'sending' | 'sent' | 'fallback' | 'error';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function buildMailto(name: string, email: string, message: string): string {
  const subject = encodeURIComponent(`Project enquiry from ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
  return `mailto:${siteConfig.email}?subject=${subject}&body=${body}`;
}

/**
 * Contact band. Email copy button, social links and a validated form that
 * posts to Formspree or Web3Forms when a key is set in siteConfig, and
 * otherwise opens a pre-filled mail draft. No backend of its own.
 */
export function Contact() {
  const c = siteConfig.contact;
  const f = c.form;
  const { ref, inView } = useInViewOnce<HTMLElement>();

  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<FieldErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const honeyRef = useRef<HTMLInputElement>(null);

  const copyEmail = async () => {
    play('copy');
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked: select the address in the link so it can be copied by hand.
      const range = document.createRange();
      const link = document.getElementById('email-link');
      if (link) {
        range.selectNodeContents(link);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const name = nameRef.current?.value.trim() ?? '';
    const email = emailRef.current?.value.trim() ?? '';
    const message = messageRef.current?.value.trim() ?? '';
    if (name.length < 2) next.name = f.validation.name;
    if (!EMAIL_RE.test(email)) next.email = f.validation.email;
    if (message.length < 12) next.message = f.validation.message;
    return next;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus('idle');
      const first = next.name ? nameRef.current : next.email ? emailRef.current : messageRef.current;
      first?.focus();
      return;
    }
    // Honeypot: real people never fill this hidden field.
    if (honeyRef.current?.value) return;

    const name = nameRef.current?.value.trim() ?? '';
    const email = emailRef.current?.value.trim() ?? '';
    const message = messageRef.current?.value.trim() ?? '';
    const { formspreeEndpoint, web3formsKey } = f;

    if (!formspreeEndpoint && !web3formsKey) {
      play('click');
      window.location.href = buildMailto(name, email, message);
      setStatus('fallback');
      return;
    }

    setStatus('sending');
    play('click');
    try {
      let ok = false;
      if (web3formsKey) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: web3formsKey,
            subject: `Portfolio enquiry from ${name}`,
            name,
            email,
            message,
            botcheck: '',
          }),
        });
        const data = (await res.json()) as { success?: boolean };
        ok = res.ok && data.success === true;
      } else {
        const res = await fetch(formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, message, _gotcha: '' }),
        });
        ok = res.ok;
      }
      if (!ok) throw new Error('send failed');
      setStatus('sent');
      formRef.current?.reset();
    } catch {
      setStatus('error');
    }
  };

  const setField = (key: keyof FieldErrors, value: string) => {
    if (errors[key] && value.trim().length > 0) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const message = status === 'sent' ? f.sent : status === 'fallback' ? f.fallback : status === 'error' ? f.error : '';

  return (
    <section id="contact" className={`contact reveal${inView ? ' is-in' : ''}`} ref={ref}>
      <div className="shell">
        <header className="sec-head">
          <span className="sec-head__idx mono-label">{c.index}</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="mono-label">{c.label}</span>
        </header>

        <div className="contact__grid">
          <div className="contact__pitch">
            <h2 className="contact__title display">
              <span className="line">
                <span className="line__inner" style={{ ['--d' as string]: '60' }}>
                  {c.heading}
                </span>
              </span>
              <span className="line">
                <span className="line__inner" style={{ ['--d' as string]: '150' }}>
                  <em className="is-italic">{c.headingItalic}</em>
                </span>
              </span>
            </h2>
            <p className="contact__body" data-reveal style={{ ['--rd' as string]: '220ms' }}>
              {c.body}
            </p>

            <div className="contact__email-row" data-reveal style={{ ['--rd' as string]: '300ms' }}>
              <button
                type="button"
                className="contact__email"
                onClick={copyEmail}
                data-cursor="COPY"
                aria-label={`Copy email address ${siteConfig.email}`}
              >
                <span id="email-link" className="contact__email-text">
                  {siteConfig.email}
                </span>
                <span className="contact__email-icon" aria-hidden="true">
                  {copied ? (
                    <svg width="18" height="18" viewBox="0 0 18 18">
                      <path d="M3 9.5 L7.2 13.5 L15 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 18 18">
                      <rect x="6" y="6" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      <path d="M12 3 H3 V12" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  )}
                </span>
              </button>
              <span className="contact__copied mono-label" data-on={copied} role="status" aria-live="polite">
                {copied ? c.copiedLabel : c.copyLabel}
              </span>
            </div>

            <ul className="contact__links" data-reveal style={{ ['--rd' as string]: '380ms' }}>
              <li>
                <a href={siteConfig.github} target="_blank" rel="noreferrer noopener" className="link-wipe" data-cursor="OPEN">
                  GitHub <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a href={siteConfig.linkedin} target="_blank" rel="noreferrer noopener" className="link-wipe" data-cursor="OPEN">
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.email}`} className="link-wipe" data-cursor="MAIL">
                  Email <span aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </div>

          <form
            ref={formRef}
            className="contact__form"
            onSubmit={onSubmit}
            noValidate
            data-reveal
            style={{ ['--rd' as string]: '260ms' }}
            aria-describedby="form-status"
          >
            <div className="field">
              <label className="mono-label" htmlFor="cf-name">
                {f.name.label}
              </label>
              <input
                ref={nameRef}
                id="cf-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder={f.name.placeholder}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'cf-name-err' : undefined}
                onChange={(e) => setField('name', e.target.value)}
              />
              {errors.name && (
                <p className="field__err mono-label" id="cf-name-err">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="field">
              <label className="mono-label" htmlFor="cf-email">
                {f.email.label}
              </label>
              <input
                ref={emailRef}
                id="cf-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={f.email.placeholder}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'cf-email-err' : undefined}
                onChange={(e) => setField('email', e.target.value)}
              />
              {errors.email && (
                <p className="field__err mono-label" id="cf-email-err">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="field">
              <label className="mono-label" htmlFor="cf-message">
                {f.message.label}
              </label>
              <textarea
                ref={messageRef}
                id="cf-message"
                name="message"
                rows={4}
                placeholder={f.message.placeholder}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'cf-message-err' : undefined}
                onChange={(e) => setField('message', e.target.value)}
              />
              {errors.message && (
                <p className="field__err mono-label" id="cf-message-err">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="field field--honey" aria-hidden="true">
              <label htmlFor="cf-company">Leave this field empty</label>
              <input ref={honeyRef} id="cf-company" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="contact__submit">
              <Magnetic pull={6}>
                <button
                  type="submit"
                  className="btn btn--bone"
                  disabled={status === 'sending'}
                  data-cursor="SEND"
                  aria-label={f.submit}
                >
                  {status === 'sending' ? f.sending : f.submit}
                  <span className="btn__arrow" aria-hidden="true">
                    →
                  </span>
                </button>
              </Magnetic>
              <p
                id="form-status"
                className="contact__status mono-label"
                data-state={status}
                role={status === 'error' ? 'alert' : 'status'}
                aria-live="polite"
              >
                {message}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
