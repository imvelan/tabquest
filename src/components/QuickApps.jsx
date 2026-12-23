import React from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { FaGoogle, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import {
  SiGmail,
  SiGoogledocs,
  SiGoogledrive,
  SiGooglecalendar,
  SiGooglemaps,
} from 'react-icons/si';

export const QUICK_APPS = [
  { name: 'Gmail', url: 'https://mail.google.com', color: '#ea4335', Icon: SiGmail },
  { name: 'Docs', url: 'https://docs.google.com', color: '#4285f4', Icon: SiGoogledocs },
  { name: 'Drive', url: 'https://drive.google.com', color: '#fbbc04', Icon: SiGoogledrive },
  { name: 'Calendar', url: 'https://calendar.google.com', color: '#4285f4', Icon: SiGooglecalendar },
  { name: 'YouTube', url: 'https://www.youtube.com', color: '#ff0033', Icon: FaYoutube },
  { name: 'Maps', url: 'https://maps.google.com', color: '#34a853', Icon: SiGooglemaps },
  { name: 'WhatsApp', url: 'https://web.whatsapp.com', color: '#25d366', Icon: FaWhatsapp },
  { name: 'Google', url: 'https://www.google.com', color: '#4285f4', Icon: FaGoogle },
];

/**
 * Quick-launch dock for everyday Google apps and popular shortcuts.
 */
const QuickApps = () => {
  const showQuickApps = useSelector((state) => state.settings.showQuickApps);

  if (showQuickApps === false) return null;

  return (
    <motion.div
      className="tq-quick-apps flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 px-2"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.5 }}
    >
      {QUICK_APPS.map(({ name, url, color, Icon }, index) => (
        <motion.a
          key={name}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          title={`Open ${name}`}
          className="tq-quick-app group flex items-center gap-2 rounded-full px-3 py-1.5 sm:px-3.5 sm:py-2 tq-glass"
          style={{ background: 'var(--tq-glass-bg)' }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * index, duration: 0.35 }}
          whileHover={{ y: -2, scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          <Icon
            size={17}
            style={{ color }}
            className="transition-transform duration-200 group-hover:scale-110"
          />
          <span
            className="text-xs sm:text-[13px] font-medium whitespace-nowrap"
            style={{ color: 'var(--tq-text-secondary)' }}
          >
            {name}
          </span>
        </motion.a>
      ))}
    </motion.div>
  );
};

export default QuickApps;
