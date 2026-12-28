import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface ContactSectionProps {
  onDownloadResume: () => void;
  onOpenResume: () => void;
  compact?: boolean;
}

export function ContactSection({
  onDownloadResume,
  onOpenResume,
  compact = false,
}: ContactSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = PROFILE.email;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    }
  };

  const handleComposeSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const mailSubject = subject.trim() || `Portfolio Inquiry from ${senderName.trim() || 'a visitor'}`;
    const mailBody = [
      senderName.trim() ? `Hi Cheska,\n\nI'm ${senderName.trim()}.` : 'Hi Cheska,',
      '',
      message.trim() || 'I came across your portfolio and would love to connect.',
    ].join('\n');

    const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      mailSubject
    )}&body=${encodeURIComponent(mailBody)}`;
    window.location.href = mailtoHref;
  };

  return (
    <section
      id={compact ? undefined : 'contact'}
      className={compact ? 'bg-transparent' : 'scroll-mt-20 py-16 sm:py-24 bg-[#FFFAF0]'}
      aria-labelledby={compact ? undefined : 'contact-heading'}
    >
      <div className={compact ? '' : 'mx-auto max-w-6xl px-5 sm:px-8'}>
        <div
          className={
            compact
              ? 'flex flex-col gap-8'
              : 'grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start'
          }
        >
          {/* Contact details */}
          <div className={compact ? 'w-full min-w-0' : 'lg:col-span-5'}>
            {!compact && (
              <>
                <p className="font-pixel text-[10px] text-[#536B4D] tracking-wide mb-3">
                  05 · Contact Me
                </p>
                <h2
                  id="contact-heading"
                  className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-[#554638]"
                >
                  The Next Portal
                </h2>
              </>
            )}
            <p className={`${compact ? '' : 'mt-4 '}text-[15px] leading-[1.75] text-[#705F50]`}>
              Whether you are hiring for technical support, customer experience, or web development—or simply want to say hello—I would be glad to hear from you.
            </p>

            <div className={compact ? 'mt-6 space-y-4' : 'mt-8 space-y-5'}>
              {/* Email row */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#FAE1D8]/80 text-[#554638] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#705F50]">Email</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="text-[15px] font-medium text-[#554638] hover:text-[#536B4D] underline-offset-4 hover:underline break-all"
                    >
                      {PROFILE.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#536B4D] bg-[#DCE6D4]/60 hover:bg-[#DCE6D4] transition-colors"
                      aria-label="Copy email address"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Phone row */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#DCE6D4]/75 text-[#536B4D] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-[#705F50]">Phone</p>
                  <a
                    href={`tel:${PROFILE.phoneHref}`}
                    className="mt-0.5 inline-block text-[15px] font-medium text-[#554638] hover:text-[#536B4D] tabular-nums underline-offset-4 hover:underline"
                  >
                    {PROFILE.phoneDisplay}
                  </a>
                </div>
              </div>

              {/* Location row */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#C6E9EE]/60 text-[#536B4D] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-[#705F50]">Location</p>
                  <p className="mt-0.5 text-[15px] font-medium text-[#554638]">
                    {PROFILE.location}
                  </p>
                </div>
              </div>
            </div>

            {/* External links & Resume actions */}
            <div className="mt-8 pt-6 border-t border-[#554638]/12 space-y-4">
              <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#554638] hover:text-[#536B4D] underline underline-offset-4 decoration-[#8DA77B]/60 hover:decoration-[#536B4D] transition-colors"
                >
                  LinkedIn
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#554638] hover:text-[#536B4D] underline underline-offset-4 decoration-[#8DA77B]/60 hover:decoration-[#536B4D] transition-colors"
                >
                  GitHub
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onDownloadResume}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#536B4D] px-4 py-2 text-sm font-medium text-[#FFFAF0] hover:bg-[#42573D] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Download Resume
                </button>
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#F7F1E3] px-4 py-2 text-sm font-medium text-[#554638] hover:bg-[#DCE6D4]/70 transition-colors whitespace-nowrap shrink-0"
                >
                  Preview Resume
                </button>
              </div>
            </div>
          </div>

          {/* Email draft composer card */}
          <div className={compact ? 'w-full min-w-0' : 'lg:col-span-7'}>
            <form
              onSubmit={handleComposeSubmit}
              className="card-paper rounded-2xl border border-[#554638]/10 p-5 sm:p-7 space-y-5"
            >
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#554638]">
                  Send a friendly note
                </h3>
                <p className="mt-1.5 text-sm text-[#705F50]">
                  Draft a message below to open it directly in your email app addressed to {PROFILE.email}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[#554638] mb-1.5"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full min-h-[44px] rounded-lg bg-[#FFFAF0] border border-[#554638]/18 px-3.5 py-2.5 text-sm text-[#554638] placeholder:text-[#705F50]/60 focus:border-[#536B4D] focus:outline-none focus:ring-2 focus:ring-[#536B4D]/20 transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-[#554638] mb-1.5"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Technical Support Role / Hello"
                    className="w-full min-h-[44px] rounded-lg bg-[#FFFAF0] border border-[#554638]/18 px-3.5 py-2.5 text-sm text-[#554638] placeholder:text-[#705F50]/60 focus:border-[#536B4D] focus:outline-none focus:ring-2 focus:ring-[#536B4D]/20 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[#554638] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a quick note about an opportunity, project, or question..."
                  className="w-full rounded-lg bg-[#FFFAF0] border border-[#554638]/18 px-3.5 py-2.5 text-sm text-[#554638] placeholder:text-[#705F50]/60 focus:border-[#536B4D] focus:outline-none focus:ring-2 focus:ring-[#536B4D]/20 transition-colors resize-y"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => { window.location.href = 'https://gmail.com'; }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#536B4D] px-6 py-2.5 text-sm font-medium text-[#FFFAF0] hover:bg-[#42573D] transition-colors whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  Open Email Draft
                </button>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="text-xs text-[#705F50] hover:text-[#536B4D] underline underline-offset-4 transition-colors text-center sm:text-right"
                >
                  Or email directly via default app
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
