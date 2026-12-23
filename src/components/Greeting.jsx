import React from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';

const getTimeOfDayGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
};

/**
 * Personalized greeting shown on every new tab.
 * Falls back to a time-of-day greeting when no custom message is set.
 */
const Greeting = () => {
  const greetingEnabled = useSelector((state) => state.settings.greetingEnabled);
  const greetingMessage = useSelector((state) => state.settings.greetingMessage);
  const greetingName = useSelector((state) => state.settings.greetingName);

  if (greetingEnabled === false) return null;

  const message = (greetingMessage || '').trim() || getTimeOfDayGreeting();
  const name = (greetingName || '').trim();

  return (
    <motion.div
      className="tq-greeting text-center px-4"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <p className="tq-greeting-text">
        <span style={{ color: 'var(--tq-accent)' }}>{message}</span>
        {name && <span style={{ color: 'var(--tq-text-primary)' }}>, {name}</span>}
      </p>
    </motion.div>
  );
};

export default Greeting;
