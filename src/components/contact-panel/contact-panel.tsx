'use client';

import { FormEvent, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, X } from 'lucide-react';
import { useTinaSettings } from '../../hooks/useTinaVisualEditing';
import { Button } from '../ui/button/button';
import { FormField } from '../form-field/form-field';
import { FestiveLights, useFestiveSeason } from '../hero-festive/hero-festive';

export const CONTACT_HREF = '#contact';

interface ContactPanelProps {
  isOpen: boolean;
  onClose: () => void;
  /** Fills the message box each time the form opens. */
  initialMessage?: string;
  /** Green glass holiday styling, used when the form is opened from the promo offer. */
  festive?: boolean;
}

// The promo banner's green glass, with fields and small text lifted so they stay readable on it.
const festiveClassName =
  'border-white/15 bg-[radial-gradient(120%_90%_at_100%_0%,#2a7a52_0%,#10452e_40%,#07281b_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_18px_60px_-20px_rgba(42,122,82,0.7)] [&_input]:border-white/20 [&_input]:bg-white/[0.08] [&_textarea]:border-white/20 [&_textarea]:bg-white/[0.08] [&_p:not([role=alert]):not([data-eyebrow])]:text-white/75';

const getErrorMessage = (error: unknown, fallback: string) => {
  const message = error instanceof Error ? error.message : '';
  if (message.includes('permission-denied') || message.includes('Missing or insufficient permissions')) {
    return 'Message storage permissions are not live yet. Please deploy the latest Firestore rules, then try again.';
  }

  return message || fallback;
};

/**
 * "Contact us" form. A centred dialog from the md breakpoint up, a right-hand
 * sidebar below it. Messages are stored in the Firestore `messages` collection.
 */
export const ContactPanel = ({ isOpen, onClose, initialMessage, festive = false }: ContactPanelProps) => {
  const isFestiveSeason = useFestiveSeason();
  const { data: settings } = useTinaSettings();
  const copy = settings.contactForm;
  const titleId = useId();
  const nameId = useId();
  const surnameId = useId();
  const emailId = useId();
  const messageId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (isOpen && initialMessage) setMessage(initialMessage);
  }, [isOpen, initialMessage]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>('input')?.focus(), 80);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  const handleClose = () => {
    onClose();
    // Reset after the exit animation so a sent form does not flash back.
    window.setTimeout(() => {
      setStatus((current) => (current === 'submitting' ? current : 'idle'));
      setErrorMessage('');
    }, 400);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    setStatus('submitting');
    setErrorMessage('');

    try {
      const { createContactMessage } = await import('@/src/lib/firebase');
      await createContactMessage({ name, surname, email, message });
      setName('');
      setSurname('');
      setEmail('');
      setMessage('');
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(getErrorMessage(error, copy.errorMessage));
    }
  };

  const panelMotion = isDesktop
    ? {
      initial: { opacity: 0, y: 28, scale: 0.98 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: 20, scale: 0.98 },
    }
    : {
      initial: { x: '100%' },
      animate: { x: 0 },
      exit: { x: '100%' },
    };

  return (
    <AnimatePresence onExitComplete={() => setStatus('idle')}>
      {isOpen && (
        <motion.div
          key="contact-backdrop"
          className="fixed inset-0 z-[100] flex justify-end bg-black/75 backdrop-blur-sm md:items-center md:justify-center md:px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={handleClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={`relative flex h-full w-full max-w-[26rem] flex-col overflow-y-auto border-l p-6 md:h-auto md:max-h-[calc(100svh-3rem)] md:max-w-xl md:rounded-3xl md:border md:p-8 ${festive ? `${festiveClassName} pt-12 md:pt-12` : 'border-white/10 bg-vish-bg shadow-2xl shadow-black/70'}`}
            {...panelMotion}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            {festive && isFestiveSeason ? (
              // Its own box, so the lights keep their height inside the flex column.
              <div className="absolute inset-x-0 top-0 h-9">
                <FestiveLights />
              </div>
            ) : (
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-vish-accent/60 to-transparent" />
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleClose}
              ariaLabel="Close contact form"
              className={`absolute right-5 ${festive ? 'top-11' : 'top-5'} border border-white/10 bg-white/[0.04] text-white/60 hover:border-white/25`}
            >
              <X className="size-4" />
            </Button>

            {status === 'success' ? (
              <div className="my-auto py-10" aria-live="polite">
                <span className="flex size-10 items-center justify-center rounded-full bg-vish-accent text-black">
                  <Check className="size-5" aria-hidden="true" />
                </span>
                <h2 id={titleId} className="mt-5 font-display text-3xl text-white">
                  {copy.successHeading}<span className="text-vish-accent">.</span>
                </h2>
                <p className="mt-3 font-sans text-sm leading-relaxed text-gray-400 md:text-base">
                  {copy.successMessage}
                </p>
                <Button type="button" variant="secondary" size="md" onClick={handleClose} className="mt-6">
                  {copy.closeLabel}
                </Button>
              </div>
            ) : (
              <>
                <p data-eyebrow className="pr-12 font-mono text-xs uppercase tracking-[0.18em] text-vish-accent">{copy.eyebrow}</p>
                <h2 id={titleId} className="mt-4 pr-12 font-display text-4xl leading-[0.98] text-white">
                  {copy.heading}<span className="text-vish-accent">.</span>
                </h2>
                <p className="mt-4 font-sans text-sm leading-relaxed text-gray-400 md:text-base">
                  {copy.intro}
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField id={nameId} label={copy.nameLabel} value={name} onChange={setName} autoComplete="given-name" required />
                    <FormField id={surnameId} label={copy.surnameLabel} value={surname} onChange={setSurname} autoComplete="family-name" required />
                  </div>
                  <FormField id={emailId} label={copy.emailLabel} type="email" value={email} onChange={setEmail} autoComplete="email" />
                  <FormField id={messageId} label={copy.messageLabel} value={message} onChange={setMessage} multiline required />
                  {status === 'error' && (
                    <p className="font-sans text-sm leading-relaxed text-red-300" role="alert">
                      {errorMessage}
                    </p>
                  )}
                  <Button
                    type="submit"
                    variant={festive ? 'cta' : 'navigation'}
                    size="md"
                    disabled={status === 'submitting'}
                    className="w-full"
                    icon={<ArrowRight className="size-4" />}
                  >
                    {status === 'submitting' ? copy.sendingLabel : copy.submitLabel}
                  </Button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
