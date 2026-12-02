import { motion } from 'framer-motion';
import { FiBox, FiShield, FiZap, FiHeart } from 'react-icons/fi';
import { staggerContainer, staggerItem } from '../../animations/variants';

const values: {
  icon: typeof FiBox;
  title: string;
  description: string;
}[] = [
  {
    icon: FiBox,
    title: 'Real product data',
    description:
      'Every product is fetched live from the public Fake Store API — nothing is hardcoded.',
  },
  {
    icon: FiShield,
    title: 'Privacy first',
    description:
      'Your cart lives only in this browser’s localStorage. Nothing leaves your device.',
  },
  {
    icon: FiZap,
    title: 'Fast by default',
    description:
      'Code-split routes, request de-duplication, and memoized rendering keep interactions snappy.',
  },
  {
    icon: FiHeart,
    title: 'Built with care',
    description:
      'Thoughtful spacing, subtle motion, and accessible patterns throughout the interface.',
  },
];

const stats: { value: string; label: string }[] = [
  { value: '20+', label: 'live products' },
  { value: '4', label: 'API categories' },
  { value: '100%', label: 'client-side' },
  { value: '0', label: 'trackers' },
];

export function About() {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer(0.07)}
      className="space-y-12 sm:space-y-16"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          About
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-950 dark:text-slate-50 sm:text-4xl">
          Real products, real state, zero backend.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          ShopSphere is a demo e-commerce frontend that showcases modern
          React development: component architecture, global state, API
          integration, and polished UI — without a backend or real payments.
        </p>
      </motion.div>

      {/* Stats */}
      <motion.dl
        variants={staggerItem}
        className="grid grid-cols-2 gap-4 sm:grid-cols-4"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-center shadow-card"
          >
            <dt className="sr-only">{stat.label}</dt>
            <dd>
              <span className="block text-2xl font-bold tracking-tight text-ink-950 dark:text-slate-50">
                {stat.value}
              </span>
              <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                {stat.label}
              </span>
            </dd>
          </div>
        ))}
      </motion.dl>

      {/* Values */}
      <motion.section
        variants={staggerItem}
        aria-labelledby="values-heading"
      >
        <h2
          id="values-heading"
          className="text-xl font-bold tracking-tight text-ink-950 dark:text-slate-50 sm:text-2xl"
        >
          What we care about
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:gap-5">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card transition-all duration-base ease-premium hover:-translate-y-1 hover:shadow-card-hover"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary">
                <value.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-ink-950 dark:text-slate-50">
                {value.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
}
