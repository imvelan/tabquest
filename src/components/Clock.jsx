import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { Clock3, Timer } from 'lucide-react';
import AnalogClock from './AnalogClock';
import { updateAppearance } from '../utils/redux/settingsSlice';

const Clock = () => {
    const [time, setTime] = useState(new Date());
    const dispatch = useDispatch();

    const hideSeconds = useSelector((state) => state.settings.hideSeconds);
    const use12Hour = useSelector((state) => state.settings.use12Hour);
    const clockStyle = useSelector((state) => state.settings.clockStyle) || 'digital';

    useEffect(() => {
        const timerInterval = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => clearInterval(timerInterval);
    }, []);

    const formatHours = (hours) => {
        if (use12Hour) {
            const period = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12 || 12;
            return { hours, period };
        }
        return { hours, period: '' };
    };

    const { hours, period } = formatHours(time.getHours());
    const isAnalog = clockStyle === 'analog';
    const nextStyle = isAnalog ? 'digital' : 'analog';

    return (
        <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
            <div className="flex items-start gap-3">
                <div>
                    {isAnalog ? (
                        <AnalogClock time={time} hideSeconds={hideSeconds} />
                    ) : (
                        <h1 className="text-4xl sm:text-6xl font-semibold relative z-0 tracking-tight flex items-baseline tabular-nums">
                            <span style={{ color: 'var(--tq-accent)' }}>
                                {String(hours).padStart(2, '0')}
                            </span>
                            <span
                                className="animate-pulse font-normal"
                                style={{ color: 'var(--tq-text-muted)' }}
                            >:</span>
                            <span style={{ color: 'var(--tq-text-primary)' }}>
                                {String(time.getMinutes()).padStart(2, '0')}
                            </span>
                            {!hideSeconds && (
                                <>
                                    <span
                                        className="animate-pulse font-normal"
                                        style={{ color: 'var(--tq-text-muted)' }}
                                    >:</span>
                                    <span style={{ color: 'var(--tq-text-secondary)' }}>
                                        {String(time.getSeconds()).padStart(2, '0')}
                                    </span>
                                </>
                            )}
                            {use12Hour && (
                                <span
                                    className="pl-3 text-lg sm:text-2xl font-light w-[3ch] inline-block"
                                    style={{ color: 'var(--tq-text-muted)' }}
                                >
                                    {period}
                                </span>
                            )}
                        </h1>
                    )}
                    <h2
                        className={`${isAnalog ? 'pt-3' : 'pt-4'} pl-2 text-base sm:text-xl`}
                        style={{ color: 'var(--tq-text-secondary)' }}
                    >
                        <span>
                            {time.toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                weekday: 'short',
                                year: 'numeric',
                            })}
                        </span>
                    </h2>
                </div>

                <motion.button
                    type="button"
                    onClick={() => dispatch(updateAppearance({ clockStyle: nextStyle }))}
                    className="mt-2 p-2 rounded-full tq-glass cursor-pointer"
                    style={{
                        background: 'var(--tq-glass-bg)',
                        color: 'var(--tq-text-secondary)',
                    }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title={`Switch to ${nextStyle} clock`}
                    aria-label={`Switch to ${nextStyle} clock`}
                >
                    {isAnalog ? <Timer size={16} /> : <Clock3 size={16} />}
                </motion.button>
            </div>
        </motion.div>
    );
};

export default Clock;
