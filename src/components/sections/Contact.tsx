import { useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { contact, identity } from '../../data/profile';
import { MonoLabel } from '../ui/MonoLabel';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { revealUp, revealDisplay, staggerGroup, inView } from '../../design/motion';

type Status = 'idle' | 'sending' | 'sent' | 'error';
type FieldName = 'name' | 'email' | 'subject' | 'message';
type FieldErrors = Partial<Record<FieldName, string>>;

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'subject', label: 'Subject', type: 'text', autoComplete: 'off' },
] as const;

function validate(data: FormData): FieldErrors {
  const errors: FieldErrors = {};
  const name = String(data.get('name') ?? '').trim();
  const email = String(data.get('email') ?? '').trim();
  const subject = String(data.get('subject') ?? '').trim();
  const message = String(data.get('message') ?? '').trim();

  if (!name) errors.name = 'Enter your name.';
  if (!email) errors.email = 'Enter your email.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!subject) errors.subject = 'Enter a subject.';
  if (!message) errors.message = 'Enter a message.';
  return errors;
}

/**
 * Fixes carried in from the audit:
 *  - Labels are real <label htmlFor> bound to input ids. The old floating labels
 *    were visual only, so screen readers announced unlabelled fields.
 *  - Status messages live in an aria-live region (SC 4.1.3).
 *  - The submit control is a single <button>. The old markup nested a <button>
 *    inside MagneticButton's own button, letting Enter bypass the disabled guard
 *    and double-POST to Formspree.
 *  - Grid children carry min-w-0 so the form cannot force a track wider than the
 *    viewport; at 375px the old layout demanded 386px and clipped off-screen.
 *  - Honeypot field for spam, since the endpoint is public by design.
 */
export function Contact() {
  const reduce = useReducedMotion();
  const uid = useId();
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const submittingRef = useRef(false);

  function clearFieldError(name: FieldName) {
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    const form = event.currentTarget;
    const data = new FormData(form);

    if (data.get('_gotcha')) return; // bot

    const nextErrors = validate(data);
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0] as FieldName | undefined;
    if (firstError) {
      const field = form.elements.namedItem(firstError);
      if (field instanceof HTMLElement) field.focus();
      setStatus('idle');
      setMessage('');
      return;
    }

    submittingRef.current = true;
    setStatus('sending');
    setMessage('');

    try {
      const response = await fetch(contact.formspree, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          subject: data.get('subject'),
          message: data.get('message'),
          _replyto: data.get('email'),
        }),
      });

      if (!response.ok) throw new Error(`Formspree responded ${response.status}`);

      setStatus('sent');
      setMessage('Message sent. I’ll reply from ' + contact.email + '.');
      form.reset();
      setErrors({});
    } catch {
      setStatus('error');
      setMessage(
        'Message could not be sent. Try again or email me directly at ' + contact.email + '.'
      );
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <section id="contact" className="border-t border-line py-section">
      <div className="shell">
        <motion.div
          variants={staggerGroup(reduce)}
          initial="hidden"
          whileInView="visible"
          viewport={inView}
        >
          <motion.div variants={revealUp(reduce, 12)}>
            <MonoLabel className="text-amber">06 · Contact</MonoLabel>
          </motion.div>

          <motion.h2
            variants={revealDisplay(reduce)}
            className="mt-8 max-w-[42rem] text-display-l font-medium text-bone"
          >
            Open to SDE and AI engineering roles.
          </motion.h2>

          <div className="mt-20 grid gap-x-16 gap-y-16 lg:grid-cols-12">
            {/* Form */}
            <motion.div variants={revealUp(reduce)} className="readable min-w-0 lg:col-span-7">
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                {FIELDS.map((field) => {
                  const fieldId = `${uid}-${field.name}`;
                  const errorId = `${fieldId}-error`;
                  const error = errors[field.name];
                  return (
                  <div key={field.name} className="min-w-0">
                    <label
                      htmlFor={fieldId}
                      className="block font-mono text-label uppercase text-ash"
                    >
                      {field.label}
                    </label>
                    <input
                      id={fieldId}
                      name={field.name}
                      type={field.type}
                      autoComplete={field.autoComplete}
                      required
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                      onChange={() => clearFieldError(field.name)}
                      className="mt-3 block w-full min-w-0 border-b border-line-strong bg-transparent pb-3 text-bone transition-colors duration-micro placeholder:text-ash/50 focus:border-amber"
                    />
                    {error && (
                      <p
                        id={errorId}
                        data-field-error={field.name}
                        className="mt-2 text-sm text-amber"
                      >
                        {error}
                      </p>
                    )}
                  </div>
                  );
                })}

                <div className="min-w-0">
                  <label
                    htmlFor={`${uid}-message`}
                    className="block font-mono text-label uppercase text-ash"
                  >
                    Message
                  </label>
                  <textarea
                    id={`${uid}-message`}
                    name="message"
                    rows={5}
                    required
                    aria-invalid={errors.message ? true : undefined}
                    aria-describedby={errors.message ? `${uid}-message-error` : undefined}
                    onChange={() => clearFieldError('message')}
                    className="mt-3 block w-full min-w-0 resize-y border-b border-line-strong bg-transparent pb-3 text-bone transition-colors duration-micro focus:border-amber"
                  />
                  {errors.message && (
                    <p
                      id={`${uid}-message-error`}
                      data-field-error="message"
                      className="mt-2 text-sm text-amber"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Honeypot — hidden from users and assistive tech alike. */}
                <input
                  type="text"
                  name="_gotcha"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="pointer-events-none absolute h-0 w-0 opacity-0"
                />

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="group inline-flex items-center gap-3 bg-bone px-7 py-4 font-mono text-label uppercase text-ink transition-colors duration-micro ease-quad-out hover:bg-amber disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {status === 'sending' ? 'Sending…' : 'Send message'}
                  <span className="transition-transform duration-micro ease-quad-out group-hover:translate-x-1">
                    →
                  </span>
                </button>

                {/* Announced to screen readers when it changes. */}
                <p
                  role="status"
                  aria-live="polite"
                  data-contact-status={status}
                  className={`min-h-6 font-mono text-label uppercase ${
                    status === 'error' ? 'text-amber' : 'text-ash'
                  }`}
                >
                  {message}
                </p>
              </form>
            </motion.div>

            {/* Direct channels */}
            <motion.div variants={revealUp(reduce)} className="readable min-w-0 lg:col-span-5">
              <MonoLabel>Direct</MonoLabel>
              <ul className="mt-8 space-y-5">
                <li className="border-t border-line pt-4">
                  <a
                    href={`mailto:${contact.email}`}
                    className="link-underline break-all text-bone transition-colors duration-micro hover:text-amber"
                  >
                    {contact.email}
                  </a>
                </li>
                <li className="border-t border-line pt-4">
                  <a
                    href={contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-bone transition-colors duration-micro hover:text-amber"
                  >
                    github.com/Rahul21sai
                  </a>
                </li>
                <li className="border-t border-line pt-4">
                  <a
                    href={contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-bone transition-colors duration-micro hover:text-amber"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>

              {/* Renders only once public/resume.pdf exists. */}
              {contact.resume && (
                <a
                  href={contact.resume}
                  download
                  className="mt-10 inline-flex items-center gap-3 border border-line-strong px-6 py-3.5 font-mono text-label uppercase text-bone transition-colors duration-micro hover:border-amber hover:text-amber"
                >
                  Download résumé
                  <span aria-hidden="true">↓</span>
                </a>
              )}

              <p className="mt-10 font-mono text-label uppercase text-ash">
                {identity.location}
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
