import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';

const GREETING_BOUNDARIES = [5, 12, 17, 21, 24];

const getTimeOfDayGreeting = (hour) => {
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
};

const getMsUntilNextGreetingBoundary = (now = new Date()) => {
  const nextBoundary = GREETING_BOUNDARIES
    .map((hour) => new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour))
    .find((candidate) => candidate > now);

  // The 24:00 boundary normalizes to midnight tomorrow, so this always exists.
  return Math.max(50, nextBoundary - now + 50);
};

/**
 * Personalized greeting shown on every new tab.
 * Falls back to a time-of-day greeting when no custom message is set.
 */
const Greeting = () => {
  const greetingEnabled = useSelector((state) => state.settings.greetingEnabled);
  const greetingMessage = useSelector((state) => state.settings.greetingMessage);
  const greetingName = useSelector((state) => state.settings.greetingName);
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const usesTimeOfDayGreeting = !(greetingMessage || '').trim();

  // Keep an idle tab current: wake at the next greeting boundary (and resync
  // on focus/visibility changes in case timers were throttled while hidden).
  useEffect(() => {
    if (greetingEnabled === false || !usesTimeOfDayGreeting) return undefined;

    let timeoutId;
    const syncTime = () => setCurrentTime(new Date());
    const scheduleNextBoundary = () => {
      const now = new Date();
      setCurrentTime(now);
      timeoutId = setTimeout(scheduleNextBoundary, getMsUntilNextGreetingBoundary(now));
    };

    scheduleNextBoundary();
    window.addEventListener('focus', syncTime);
    document.addEventListener('visibilitychange', syncTime);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('focus', syncTime);
      document.removeEventListener('visibilitychange', syncTime);
    };
  }, [greetingEnabled, usesTimeOfDayGreeting]);

  if (greetingEnabled === false) return null;

  const message =
    (greetingMessage || '').trim() || getTimeOfDayGreeting(currentTime.getHours());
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
