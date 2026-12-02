import { useState } from 'react';
import * as yup from 'yup';
import { motion } from 'framer-motion';
import { FiMail, FiMapPin, FiClock, FiCheckCircle, FiSend } from 'react-icons/fi';
import { Button } from '../../components/Button/Button';
import { EASE, staggerContainer, staggerItem } from '../../animations/variants';

const contactSchema = yup.object({
  name: yup
    .string()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters'),
  email: yup
    .string()
    .email('Invalid email format')
    .required('Email is required'),
  message: yup
    .string()
    .required('Message is required')
    .min(10, 'Message must be at least 10 characters'),
});

const fields: {
  name: string;
  label: string;
  type: string;
  autoComplete: string;
  placeholder: string;
}[] = [
  {
    name: 'name',
    label: 'Name',
    type: 'text',
    autoComplete: 'name',
    placeholder: 'Jane Doe',
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'jane@example.com',
  },
];

const infoCards: {
  icon: typeof FiMail;
  title: string;
  detail: string;
}[] = [
  {
    icon: FiMail,
    title: 'Email',
    detail: 'support@shopsphere.demo',
  },
  {
    icon: FiMapPin,
    title: 'Location',
    detail: 'Remote-first — worldwide',
  },
  {
    icon: FiClock,
    title: 'Hours',
    detail: 'Mon–Fri, 9:00–17:00 (demo)',
  },
];

export function Contact() {
  const [formData, setFormData] = useState<Record<string, string>>({
    name: '',
    email: '',
    message: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormErrors({});

    try {
      await contactSchema.validate(formData, { abortEarly: false });
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        const errors: Record<string, string> = {};
        err.inner.forEach((issue) => {
          if (issue.path && !errors[issue.path]) {
            errors[issue.path] = issue.message;
          }
        });
        setFormErrors(errors);
      }
      return;
    }

    setIsSubmitting(true);
    // Simulated submission — no backend; nothing is stored or sent.
    await new Promise((resolve) => setTimeout(resolve, 900));
    setIsSubmitting(false);
    setSent(true);
  }

  function resetForm() {
    setFormData({ name: '', email: '', message: '' });
    setFormErrors({});
    setSent(false);
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer(0.07)}
      className="space-y-10"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Contact
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-950 dark:text-slate-50 sm:text-4xl">
          Get in touch
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Questions, feedback, or just want to say hello? Send us a message —
          this is a demo form, so nothing is actually stored or sent.
        </p>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left: form */}
        <motion.div variants={staggerItem} className="lg:col-span-2">
          {sent ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="flex flex-col items-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-14 text-center shadow-card"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50 dark:bg-green-500/15 text-green-600 dark:text-green-400">
                <FiCheckCircle className="h-8 w-8" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-xl font-bold tracking-tight text-ink-950 dark:text-slate-50">
                Message sent!
              </h2>
              <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-300">
                At least, it would have been — this demo doesn’t have a
                backend, so nothing left your browser.
              </p>
              <Button className="mt-6" onClick={resetForm}>
                Send another message
              </Button>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby="contact-form-heading"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card sm:p-8"
            >
              <h2
                id="contact-form-heading"
                className="text-base font-bold tracking-tight text-ink-950 dark:text-slate-50"
              >
                Send a message
              </h2>

              <div className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {fields.map((field) => (
                    <div key={field.name}>
                      <label
                        htmlFor={`contact-${field.name}`}
                        className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                      >
                        {field.label}
                      </label>
                      <input
                        id={`contact-${field.name}`}
                        name={field.name}
                        type={field.type}
                        autoComplete={field.autoComplete}
                        placeholder={field.placeholder}
                        value={formData[field.name]}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [field.name]: e.target.value,
                          })
                        }
                        aria-invalid={Boolean(formErrors[field.name])}
                        aria-describedby={
                          formErrors[field.name]
                            ? `error-${field.name}`
                            : undefined
                        }
                        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:bg-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all duration-base ease-premium focus:outline-none focus:ring-4 ${
                          formErrors[field.name]
                            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 focus:border-primary focus:ring-primary/10'
                        }`}
                      />
                      {formErrors[field.name] && (
                        <p
                          id={`error-${field.name}`}
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                        >
                          {formErrors[field.name]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    placeholder="Tell us what’s on your mind…"
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    aria-invalid={Boolean(formErrors.message)}
                    aria-describedby={
                      formErrors.message ? 'error-message' : undefined
                    }
                    className={`w-full resize-y rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:bg-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all duration-base ease-premium focus:outline-none focus:ring-4 ${
                      formErrors.message
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 focus:border-primary focus:ring-primary/10'
                    }`}
                  />
                  {formErrors.message && (
                    <p
                      id="error-message"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      {formErrors.message}
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-6 w-full sm:w-auto"
                loading={isSubmitting}
              >
                <FiSend className="h-4 w-4" aria-hidden="true" />
                {isSubmitting ? 'Sending…' : 'Send Message'}
              </Button>

              <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
                Demo form — details are never stored or transmitted.
              </p>
            </form>
          )}
        </motion.div>

        {/* Right: info cards */}
        <motion.aside
          variants={staggerItem}
          aria-label="Contact information"
          className="space-y-4"
        >
          {infoCards.map((card) => (
            <div
              key={card.title}
              className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary">
                <card.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-ink-950 dark:text-slate-50">
                  {card.title}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{card.detail}</p>
              </div>
            </div>
          ))}
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 p-5">
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              All contact details on this page are placeholders for the demo —
              don’t send anything sensitive.
            </p>
          </div>
        </motion.aside>
      </div>
    </motion.div>
  );
}
