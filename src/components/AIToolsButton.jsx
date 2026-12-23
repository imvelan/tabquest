import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { FaRobot } from 'react-icons/fa6';
import {
  SiClaude,
  SiDeepseek,
  SiGooglegemini,
  SiPerplexity,
} from 'react-icons/si';

export const AI_TOOLS = [
  { name: 'Claude', url: 'https://claude.ai/new', color: '#d97757', Icon: SiClaude, hint: 'Anthropic' },
  { name: 'ChatGPT', url: 'https://chatgpt.com', color: '#10a37f', Icon: FaRobot, hint: 'OpenAI' },
  { name: 'Gemini', url: 'https://gemini.google.com/app', color: '#8ab4f8', Icon: SiGooglegemini, hint: 'Google' },
  { name: 'Perplexity', url: 'https://www.perplexity.ai', color: '#22b8cd', Icon: SiPerplexity, hint: 'Search' },
  { name: 'DeepSeek', url: 'https://chat.deepseek.com', color: '#6b8afd', Icon: SiDeepseek, hint: 'Reasoning' },
  { name: 'Grok', url: 'https://grok.com', color: 'var(--tq-text-primary)', Icon: Sparkles, hint: 'xAI' },
];

/**
 * Header button + popover that launches popular AI assistants in one click.
 */
const AIToolsButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <motion.button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="tq-ai-trigger flex items-center gap-2 rounded-full px-3.5 py-2.5 tq-glass cursor-pointer"
        style={{ background: 'var(--tq-glass-bg)' }}
        title="Open AI Tools"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <Sparkles size={17} style={{ color: 'var(--tq-accent)' }} />
        <span
          className="text-sm font-medium hidden sm:inline"
          style={{ color: 'var(--tq-text-primary)' }}
        >
          AI Tools
        </span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="absolute right-0 top-full mt-2 w-64 rounded-2xl p-2 z-50 tq-glass shadow-2xl"
            style={{ background: 'var(--tq-glass-bg)' }}
            role="menu"
          >
            <p
              className="px-2.5 pt-1.5 pb-2 text-[10px] font-bold uppercase tracking-[0.2em]"
              style={{ color: 'var(--tq-text-muted)' }}
            >
              Launch an AI assistant
            </p>
            <div className="space-y-0.5">
              {AI_TOOLS.map(({ name, url, color, Icon, hint }) => (
                <motion.a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  whileHover={{ x: 3, backgroundColor: 'var(--tq-hover-bg)' }}
                  className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors cursor-pointer group"
                  title={`Open ${name}`}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: 'var(--tq-surface-3)',
                      border: '1px solid var(--tq-border-1)',
                    }}
                  >
                    <Icon size={16} style={{ color }} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span
                      className="block text-sm font-semibold leading-tight"
                      style={{ color: 'var(--tq-text-primary)' }}
                    >
                      {name}
                    </span>
                    <span className="block text-[11px]" style={{ color: 'var(--tq-text-muted)' }}>
                      {hint}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={14}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: 'var(--tq-text-muted)' }}
                  />
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIToolsButton;
