import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Cloud, WifiOff, MapPin, AlertCircle, Droplets, RefreshCw } from 'lucide-react';
import { OPENWEATHER_API_URL, WEATHER_CACHE_DURATION } from '../utils/constants';
import { useSelector } from 'react-redux';

const Weather = () => {
  const city = useSelector((state) => state.settings.weatherLocation);
  // Keep the city alongside the report so a location change can never render
  // weather fetched for the previous city.
  const [weatherReport, setWeatherReport] = useState(null);
  const weatherReportRef = useRef(null);
  const requestIdRef = useRef(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const applyWeatherData = (data, reportCity = city) => {
    const report = data ? { city: reportCity, data } : null;
    weatherReportRef.current = report;
    setWeatherReport(report);
  };

  const getCacheKey = (forCity = city) => {
    return `weather_cache_v2_${forCity}`;
  };

  const cleanupOldCache = () => {
    const keysToDelete = [];
    const now = new Date().getTime();

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith('weather_cache_')) continue;

      // Cleanup old date-based cache keys (v1)
      if (!key.startsWith('weather_cache_v2_')) {
        keysToDelete.push(key);
      } else {
        // Cleanup expired or corrupt v2 entries for all cities
        try {
          const { timestamp } = JSON.parse(localStorage.getItem(key)) || {};
          const age = now - new Date(timestamp).getTime();
          if (!timestamp || age >= WEATHER_CACHE_DURATION) {
            keysToDelete.push(key);
          }
        } catch {
          keysToDelete.push(key);
        }
      }
    }

    keysToDelete.forEach(key => localStorage.removeItem(key));
  };

  const getCache = (forCity = city) => {
    const cacheData = localStorage.getItem(getCacheKey(forCity));
    if (!cacheData) return null;
    try {
      const { data, timestamp } = JSON.parse(cacheData);
      const isFresh = new Date().getTime() - new Date(timestamp).getTime() < WEATHER_CACHE_DURATION;
      return isFresh ? data : null;
    } catch {
      return null;
    }
  };

  const setCache = (data, forCity = city) => {
    try {
      const cacheData = {
        data,
        timestamp: new Date().toISOString(),
      };
      localStorage.setItem(getCacheKey(forCity), JSON.stringify(cacheData));
    } catch {
      // A full localStorage should not prevent live weather from rendering.
    }
  };

  const fetchWeatherInfo = async (force = false) => {
    const requestedCity = city;
    const requestId = ++requestIdRef.current;
    try {
      setIsLoading(true);
      setError(null);

      if (!force) {
        const cachedData = getCache(requestedCity);
        if (cachedData) {
          applyWeatherData(cachedData, requestedCity);
          return;
        }
      }

      const result = await fetch(`${OPENWEATHER_API_URL}${requestedCity}`);
      if (!result.ok) throw new Error(`City not found`);

      const data = await result.json();
      if (requestId !== requestIdRef.current) return;
      applyWeatherData(data, requestedCity);
      setCache(data, requestedCity);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      const message = err?.message === 'City not found' ? 'City not found' : 'Weather unavailable';
      // Keep showing the last known weather only when it belongs to this city.
      if (force && weatherReportRef.current?.city === requestedCity) return;
      setError(message);
      applyWeatherData(null, requestedCity);
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  };

  const refreshWeather = () => {
    fetchWeatherInfo(true);
  };

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    cleanupOldCache();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!isOnline) return undefined;
    fetchWeatherInfo();
    // Keep the widget live — refresh every 30 minutes while the tab is open
    const refreshTimer = setInterval(() => fetchWeatherInfo(true), 30 * 60 * 1000);
    return () => clearInterval(refreshTimer);
  }, [city, isOnline]);

  const kelvinToCelsius = (kelvin) => {
    if (kelvin === undefined || kelvin === null) return null;
    return Math.round(kelvin - 273.15);
  };

  const currentWeatherData =
    weatherReport?.city === city ? weatherReport.data : null;

  const renderWeatherContent = () => {
    if (!isOnline) {
      // Prefer the cache for the currently selected city. Fall back only to an
      // in-memory report that was fetched for that same city.
      const offlineWeather = getCache() || currentWeatherData;
      const temp = kelvinToCelsius(offlineWeather?.main?.temp);

      if (temp === null) {
        return (
          <div className="flex items-center gap-2">
            <WifiOff
              className="w-4 h-4"
              style={{ color: 'var(--tq-text-secondary)' }}
              data-testid="wifi-off-icon"
            />
            <span className="text-sm" style={{ color: 'var(--tq-text-secondary)' }}>
              Weather info unavailable
            </span>
          </div>
        );
      }

      return (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Cloud className="w-6 h-6" style={{ color: 'var(--tq-text-primary)' }} />
            <span className="text-sm font-semibold" style={{ color: 'var(--tq-text-primary)' }}>
              {temp}°
            </span>
          </div>
          <WifiOff
            className="w-4 h-4"
            style={{ color: 'var(--tq-text-secondary)' }}
            data-testid="wifi-off-icon"
          />
        </div>
      );
    }

    if (error) {
      return (
        <div
          className="flex w-fit m-auto items-center gap-2 text-sm px-3 py-1.5 rounded-full"
          style={{
            background: 'rgba(239,68,68,0.10)',
            border: '1px solid rgba(239,68,68,0.28)',
            color: 'var(--tq-text-secondary)',
          }}
          role="status"
        >
          <AlertCircle size={15} style={{ color: 'var(--tq-danger)' }} />
          <span>{error}</span>
          <button
            type="button"
            onClick={refreshWeather}
            className="flex items-center justify-center rounded-full p-1 transition-colors cursor-pointer"
            style={{ color: 'var(--tq-text-muted)' }}
            title="Retry weather"
            aria-label="Retry weather"
          >
            <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      );
    }

    if (isLoading && !currentWeatherData) {
      return (
        <div className="text-center" style={{ color: 'var(--tq-text-secondary)' }}>
          Loading weather...
        </div>
      );
    }

    if (!currentWeatherData) {
      return null;
    }

    const condition =
      currentWeatherData?.weather?.[0]?.description || currentWeatherData?.weather?.[0]?.main || '';
    const humidity = currentWeatherData?.main?.humidity;

    return (
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-2 min-w-0">
          <Cloud className="w-6 h-6 shrink-0" style={{ color: 'var(--tq-text-primary)' }} />
          <span className="text-lg font-semibold" style={{ color: 'var(--tq-text-primary)' }}>
            {kelvinToCelsius(currentWeatherData?.main?.temp)}°
          </span>
          {condition && (
            <span
              className="text-sm capitalize truncate"
              style={{ color: 'var(--tq-text-secondary)' }}
              title={condition}
            >
              {condition}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {humidity !== undefined && humidity !== null && (
            <span
              className="flex items-center gap-1 text-sm font-medium"
              style={{ color: 'var(--tq-text-secondary)' }}
              title="Humidity"
            >
              <Droplets size={15} style={{ color: 'var(--tq-accent)' }} />
              {humidity}%
            </span>
          )}
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4" style={{ color: 'var(--tq-text-primary)' }} />
            <span className="text-sm font-semibold" style={{ color: 'var(--tq-text-primary)' }}>
              {currentWeatherData?.name}, {currentWeatherData?.sys?.country}
            </span>
          </div>
          <motion.button
            type="button"
            onClick={refreshWeather}
            className="flex items-center justify-center rounded-full p-1.5 transition-colors cursor-pointer"
            style={{ color: 'var(--tq-text-muted)' }}
            whileHover={{ scale: 1.12, color: 'var(--tq-accent)' }}
            whileTap={{ scale: 0.9 }}
            title="Refresh weather"
            aria-label="Refresh weather"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </motion.button>
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto px-6">
      {renderWeatherContent()}
    </div>
  );
};

export default Weather;