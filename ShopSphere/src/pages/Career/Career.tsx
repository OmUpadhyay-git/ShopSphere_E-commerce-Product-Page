import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  FiGlobe,
  FiCpu,
  FiTrendingUp,
  FiUsers,
  FiBriefcase,
  FiArrowRight,
} from 'react-icons/fi';
import { Button } from '../../components/Button/Button';
import { staggerContainer, staggerItem } from '../../animations/variants';

const perks: {
  icon: typeof FiGlobe;
  title: string;
  description: string;
}[] = [
  {
    icon: FiGlobe,
    title: 'Remote-first',
    description: 'Work from anywhere — the whole team is distributed.',
  },
  {
    icon: FiCpu,
    title: 'Modern stack',
    description:
      'React, TypeScript, Vite, and Tailwind — no legacy drag to fight.',
  },
  {
    icon: FiTrendingUp,
    title: 'Grow fast',
    description: 'Small team, wide scope — your work ships and gets seen.',
  },
  {
    icon: FiUsers,
    title: 'Kind culture',
    description: 'Direct feedback, no politics, and genuine work-life balance.',
  },
];

const positions: {
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
}[] = [
  {
    title: 'Senior Frontend Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    description:
      'Own large slices of the storefront experience — from design system to performance budgets.',
  },
  {
    title: 'Product Designer',
    department: 'Design',
    location: 'Remote',
    type: 'Contract',
    description:
      'Shape flows, prototypes, and visual polish for a minimalist, motion-driven UI.',
  },
  {
    title: 'Frontend Intern',
    department: 'Engineering',
    location: 'Hybrid',
    type: 'Internship',
    description:
      'Learn by shipping — pair with mentors on real features in a modern React codebase.',
  },
];

export function Career() {
  function handleApply(title: string) {
    toast(`“${title}” is a demo listing — no application is collected.`, {
      icon: 'ℹ️',
      duration: 4000,
    });
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer(0.07)}
      className="space-y-12"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Careers
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-950 dark:text-slate-50 sm:text-4xl">
          Build the store people love to browse
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          ShopSphere is a demo project, but these are the kinds of roles a
          team like this would hire for. Listings below are illustrative —
          applications aren’t actually collected.
        </p>
      </motion.div>

      {/* Perks */}
      <motion.section variants={staggerItem} aria-labelledby="perks-heading">
        <h2
          id="perks-heading"
          className="text-xl font-bold tracking-tight text-ink-950 dark:text-slate-50 sm:text-2xl"
        >
          Why join us
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {perks.map((perk) => (
            <div
              key={perk.title}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card transition-all duration-base ease-premium hover:-translate-y-1 hover:shadow-card-hover"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary">
                <perk.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-ink-950 dark:text-slate-50">
                {perk.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {perk.description}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Open positions */}
      <motion.section
        variants={staggerItem}
        aria-labelledby="positions-heading"
      >
        <div className="flex items-center gap-2.5">
          <FiBriefcase
            className="h-5 w-5 text-primary"
            aria-hidden="true"
          />
          <h2
            id="positions-heading"
            className="text-xl font-bold tracking-tight text-ink-950 dark:text-slate-50 sm:text-2xl"
          >
            Open positions
          </h2>
        </div>

        <ul className="mt-6 space-y-4">
          {positions.map((position) => (
            <li
              key={position.title}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card transition-all duration-base ease-premium hover:border-primary/30 hover:shadow-card-hover sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-ink-950 dark:text-slate-50">
                  {position.title}
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-full bg-primary-50 dark:bg-primary-500/15 px-2.5 py-1 text-xs font-semibold text-primary-700 dark:text-primary-300">
                    {position.department}
                  </span>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {position.location}
                  </span>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {position.type}
                  </span>
                </div>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {position.description}
                </p>
              </div>

              <Button
                variant="secondary"
                onClick={() => handleApply(position.title)}
                className="shrink-0 self-start sm:self-auto"
              >
                Apply
                <FiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
          Demo listings — clicking “Apply” only shows a notification.
        </p>
      </motion.section>

      {/* CTA */}
      <motion.section
        variants={staggerItem}
        className="flex flex-col items-start gap-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div>
          <h2 className="text-lg font-bold tracking-tight text-ink-950 dark:text-slate-50">
            Don’t see your role?
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Tell us what you’d bring to the team — we’d love to hear from you.
          </p>
        </div>
        <Link to="/contact" className="shrink-0">
          <Button>
            Contact us
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </motion.section>
    </motion.div>
  );
}
