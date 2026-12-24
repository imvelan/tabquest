import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { SiGooglelens } from 'react-icons/si';
import { useDispatch, useSelector } from 'react-redux';
import { updateSearchPreferences } from '../utils/redux/settingsSlice';
import Weather from './Weather';
import SearchEngineIcon from './SearchEngineIcon';
import {
    SEARCH_ENGINES,
    buildSearchUrl,
    resolveSearchEngine,
} from '../utils/search';

const ChromeSearchBar = ({ onFocusChange }) => {
    const dispatch = useDispatch();
    const configuredEngine = useSelector((state) => state.settings.searchEngine);
    const [searchTerm, setSearchTerm] = useState('');
    const [engine, setEngine] = useState(() => resolveSearchEngine(configuredEngine));
    const [isTyping, setIsTyping] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        setEngine(resolveSearchEngine(configuredEngine));
    }, [configuredEngine]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        onFocusChange?.(isTyping);
    }, [isTyping, onFocusChange]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) return;
        window.location.href = buildSearchUrl(engine, searchTerm);
    };

    const handleGoogleLensClick = () => {
        window.location.href = 'https://lens.google.com';
    };

    return (
        <motion.div
            className="relative w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <AnimatePresence>
                {isTyping && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50"
                        style={{
                            backgroundColor: 'rgba(0,0,0,.20)',
                            backdropFilter: 'blur(12px)',
                            WebkitBackdropFilter: 'blur(12px)',
                        }}
                    />
                )}
            </AnimatePresence>

            <div className="tq-search-wrap tq-search-offset z-50 space-y-4">
                <motion.div
                    className="tq-search-pill tq-glass relative w-full"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                >
                    {/* Subtle inner glow */}
                    <div
                        className="tq-search-sheen absolute inset-0 pointer-events-none"
                        style={{ background: 'var(--tq-gradient-glass)' }}
                    />

                    <form
                        onSubmit={handleSearch}
                        className="relative flex items-center gap-1 sm:gap-1.5 p-1.5 sm:p-2"
                        onFocus={() => setIsTyping(true)}
                        onBlur={() => {
                            setTimeout(() => setIsTyping(false), 200);
                        }}
                    >
                        <div className="relative shrink-0" ref={dropdownRef}>
                            <motion.button
                                type="button"
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="h-10 sm:h-11 pl-3 pr-2.5 sm:pl-4 sm:pr-3 flex items-center gap-1.5 sm:gap-2 rounded-full transition-all duration-200 cursor-pointer"
                                style={{
                                    background: 'var(--tq-surface-3)',
                                    border: '1px solid var(--tq-border-1)',
                                    color: 'var(--tq-text-primary)',
                                }}
                                whileHover={{ scale: 1.03, backgroundColor: 'var(--tq-hover-bg)' }}
                                whileTap={{ scale: 0.97 }}
                                title="Choose search engine"
                                aria-label="Choose search engine"
                                aria-expanded={isDropdownOpen}
                            >
                                <SearchEngineIcon engine={engine} size={17} />
                                <span className="text-sm sm:text-[15px] font-medium hidden sm:inline">
                                    {engine}
                                </span>
                                <motion.span
                                    className="flex items-center"
                                    animate={{ rotate: isDropdownOpen ? 180 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ChevronDown size={15} />
                                </motion.span>
                            </motion.button>

                            <AnimatePresence>
                                {isDropdownOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="absolute top-full left-0 mt-3 w-52 rounded-2xl overflow-hidden shadow-2xl z-50 tq-glass tq-surface-overlay"
                                        style={{
                                            border: '1px solid var(--tq-border-2)',
                                            backdropFilter: 'blur(32px)',
                                        }}
                                    >
                                        {SEARCH_ENGINES.map((option) => (
                                            <motion.button
                                                key={option}
                                                type="button"
                                                whileHover={{ backgroundColor: 'var(--tq-hover-bg)' }}
                                                onClick={() => {
                                                    setEngine(option);
                                                    setIsDropdownOpen(false);
                                                    dispatch(updateSearchPreferences({ searchEngine: option }));
                                                }}
                                                className="flex text-[15px] items-center gap-3 w-full px-4 py-3 transition-all duration-200 cursor-pointer"
                                                style={{
                                                    color:
                                                        option === engine
                                                            ? 'var(--tq-accent)'
                                                            : 'var(--tq-text-primary)',
                                                }}
                                            >
                                                <span
                                                    className="p-1.5 rounded-full"
                                                    style={{ background: 'var(--tq-surface-3)' }}
                                                >
                                                    <SearchEngineIcon engine={option} size={16} />
                                                </span>
                                                <span className="font-medium">{option}</span>
                                            </motion.button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search..."
                            aria-label="Search"
                            className="tq-search-input flex-1 min-w-0 h-10 sm:h-11 px-2 sm:px-4 text-[16px] sm:text-[17px] bg-transparent border-0 focus:outline-none focus:ring-0"
                            style={{ color: 'var(--tq-text-primary)' }}
                            data-no-theme-transition="true"
                        />

                        <motion.button
                            type="button"
                            onClick={handleGoogleLensClick}
                            className="shrink-0 h-10 w-10 sm:h-11 sm:w-11 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer"
                            style={{
                                background: 'var(--tq-surface-3)',
                                border: '1px solid var(--tq-border-1)',
                                color: 'var(--tq-text-primary)',
                            }}
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.94 }}
                            title="Search with Google Lens"
                            aria-label="Search with Google Lens"
                        >
                            <SiGooglelens size={18} />
                        </motion.button>

                        <motion.button
                            type="submit"
                            className="tq-search-submit shrink-0 h-10 w-10 sm:h-11 sm:w-11 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200"
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.94 }}
                            title="Perform Search"
                            aria-label="Perform Search"
                        >
                            <Search size={19} />
                        </motion.button>
                    </form>
                </motion.div>

                <Weather />
            </div>
        </motion.div>
    );
};

export default ChromeSearchBar;
