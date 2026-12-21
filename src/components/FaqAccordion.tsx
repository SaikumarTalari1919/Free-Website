import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, type FaqItem } from '../data/faq';

export const FaqAccordion: React.FC<{ items?: FaqItem[]; showCategories?: boolean }> = ({
  items = FAQ_ITEMS,
  showCategories = true,
}) => {
  const [category, setCategory] = useState<'All' | FaqItem['category']>('All');
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const categories: ('All' | FaqItem['category'])[] = [
    'All',
    'General',
    'Setup & Hardware',
    'Voices & Features',
    'Privacy & Legal',
  ];

  const visible = category === 'All' ? items : items.filter((i) => i.category === category);

  return (
    <div>
      {showCategories && (
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? 'border-accent-purple bg-accent-purple/20 text-ink-primary'
                  : 'border-line-subtle bg-bg-secondary text-ink-secondary hover:border-line-strong hover:text-ink-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="divide-y divide-line-subtle overflow-hidden rounded-2xl border border-line-subtle bg-bg-secondary/85">
        {visible.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.02] sm:px-6 sm:py-5"
              >
                <span className="font-display text-base font-semibold text-ink-primary sm:text-[17px]">
                  {item.question}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-accent-cyan' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-panel-${item.id}`}
                    role="region"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm leading-relaxed text-ink-secondary sm:px-6 sm:pb-6">
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
