import { useEffect, useState } from 'react';
import { getViewportProfile, VIEWPORT_PROFILES } from '../designStyles';

const readProfile = () => getViewportProfile(window.innerWidth, window.innerHeight);

/**
 * Keeps the adaptive desktop profile in sync with viewport changes.
 * Returns the "standard" profile when adaptive layout is disabled.
 */
const useAdaptiveLayout = (enabled = true) => {
  const [profile, setProfile] = useState(() =>
    typeof window === 'undefined' ? VIEWPORT_PROFILES.standard : readProfile()
  );

  useEffect(() => {
    if (!enabled) {
      setProfile(VIEWPORT_PROFILES.standard);
      return undefined;
    }

    const updateProfile = () => {
      const next = readProfile();
      setProfile((prev) =>
        prev.name === next.name && prev.scale === next.scale ? prev : next
      );
    };

    updateProfile();
    window.addEventListener('resize', updateProfile);
    window.addEventListener('orientationchange', updateProfile);

    return () => {
      window.removeEventListener('resize', updateProfile);
      window.removeEventListener('orientationchange', updateProfile);
    };
  }, [enabled]);

  return enabled ? profile : VIEWPORT_PROFILES.standard;
};

export default useAdaptiveLayout;
