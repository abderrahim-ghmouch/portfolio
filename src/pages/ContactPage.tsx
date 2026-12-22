import { useEffect, useState, type FormEvent } from 'react';
import { Github, Linkedin, Send } from 'lucide-react';
import { EntranceItem, getEntranceDelay } from '../components/Entrance';
import { RichText } from '../components/Mark';
import { profile } from '../data/profile';

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const inputClasses =
  'w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-fg placeholder:text-fg-muted focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/25 sm:text-[15px]';

export function ContactPage() {
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.contact}`;
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      company: String(formData.get('company') ?? ''),
      message: String(formData.get('message') ?? ''),
    };

    try {
      const response = await fetch(profile.contact.formspreeEndpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(data?.error || 'Something went wrong. Please try again.');
      }

      form.reset();
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not send your message. Please try again.',
      );
    }
  };

  const totalItems = 7;

  return (
    <section aria-labelledby="contact-heading" className="space-y-6">
      <div className="space-y-2">
        <EntranceItem
          as="h2"
          id="contact-heading"
          index={0}
          total={totalItems}
          className="text-xl font-bold text-fg"
        >
          {profile.sections.contact}
        </EntranceItem>
        <EntranceItem
          as="p"
          index={1}
          total={totalItems}
          className="text-[15px] leading-relaxed text-fg/85 sm:text-base"
        >
          <RichText
            text={profile.contact.intro}
            appearDelay={getEntranceDelay(1, totalItems) + 0.52}
          />
        </EntranceItem>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <EntranceItem
          index={2}
          total={totalItems}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="space-y-1.5">
            <label htmlFor="name" className="block text-sm text-fg/90">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Your name"
              className={inputClasses}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm text-fg/90">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className={inputClasses}
            />
          </div>
        </EntranceItem>

        <EntranceItem index={3} total={totalItems} className="space-y-1.5">
          <label htmlFor="company" className="block text-sm text-fg/90">
            Company
          </label>
          <input
            id="company"
            name="company"
            type="text"
            autoComplete="organization"
            placeholder="Your company (optional)"
            className={inputClasses}
          />
        </EntranceItem>

        <EntranceItem index={4} total={totalItems} className="space-y-1.5">
          <label htmlFor="message" className="block text-sm text-fg/90">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            required
            placeholder="Write your message..."
            className={`${inputClasses} resize-y`}
          />
        </EntranceItem>

        <EntranceItem index={5} total={totalItems}>
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-bold text-bg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-4 w-4" strokeWidth={2} />
            {status === 'submitting' ? 'Sending...' : 'Send Message'}
          </button>
        </EntranceItem>

        {status === 'success' && (
          <p role="status" className="text-sm text-accent">
            Thanks! Your message has been sent.
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="text-sm text-fg/80">
            {errorMessage}
          </p>
        )}
      </form>

      <EntranceItem
        index={6}
        total={totalItems}
        className="flex items-center justify-center gap-4 pt-2"
      >
        <a
          href={profile.contact.socials.linkedin}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-fg/80 transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <Linkedin className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </a>
        <a
          href={profile.contact.socials.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          title="GitHub"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-fg/80 transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <Github className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </a>
      </EntranceItem>
    </section>
  );
}
