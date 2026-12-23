import React from 'react';

const TICKS = Array.from({ length: 12 }, (_, i) => i * 30);
const MINUTE_TICKS = Array.from({ length: 60 }, (_, i) => i * 6).filter(
  (deg) => deg % 30 !== 0
);

const Hand = ({ angle, length, width, color, opacity = 1, testId }) => (
  <line
    data-testid={testId}
    x1="50"
    y1="50"
    x2="50"
    y2={50 - length}
    stroke={color}
    strokeWidth={width}
    strokeLinecap="round"
    opacity={opacity}
    transform={`rotate(${angle} 50 50)`}
  />
);

/**
 * Minimal analog clock driven by the time supplied from <Clock />.
 */
const AnalogClock = ({ time, hideSeconds = false }) => {
  const seconds = hideSeconds ? 0 : time.getSeconds() + time.getMilliseconds() / 1000;
  const minutes = time.getMinutes() + seconds / 60;
  const hours = (time.getHours() % 12) + minutes / 60;

  return (
    <div
      className="tq-analog-clock relative"
      style={{
        width: 'var(--tq-clock-size, clamp(7rem, 11vw, 9.5rem))',
        aspectRatio: '1 / 1',
      }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" role="img" aria-label="Analog clock">
        <circle
          cx="50"
          cy="50"
          r="47"
          fill="var(--tq-glass-bg)"
          stroke="var(--tq-glass-border)"
          strokeWidth="1.5"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="var(--tq-border-1)"
          strokeWidth="0.6"
        />
        {MINUTE_TICKS.map((deg) => (
          <line
            key={`m-${deg}`}
            x1="50"
            y1="8"
            x2="50"
            y2="10"
            stroke="var(--tq-text-muted)"
            strokeWidth="0.5"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        {TICKS.map((deg) => (
          <line
            key={`h-${deg}`}
            x1="50"
            y1="7"
            x2="50"
            y2="12"
            stroke="var(--tq-text-secondary)"
            strokeWidth="1.2"
            strokeLinecap="round"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        <Hand angle={hours * 30} length={22} width={3.2} color="var(--tq-text-primary)" />
        <Hand angle={minutes * 6} length={32} width={2.4} color="var(--tq-text-secondary)" />
        {!hideSeconds && (
          <Hand angle={seconds * 6} length={36} width={1.1} color="var(--tq-accent)" testId="analog-seconds-hand" />
        )}
        <circle cx="50" cy="50" r="2.8" fill="var(--tq-accent)" />
        <circle cx="50" cy="50" r="1.1" fill="var(--tq-text-primary)" />
      </svg>
    </div>
  );
};

export default AnalogClock;
