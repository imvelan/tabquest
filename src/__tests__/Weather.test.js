import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Weather from '../components/Weather';
import settingsReducer, {
  updateSearchPreferences,
} from '../utils/redux/settingsSlice';

const originalFetch = global.fetch;

const weatherPayload = (name, tempKelvin) => ({
  name,
  sys: { country: 'IN' },
  main: { temp: tempKelvin, humidity: 50 },
  weather: [{ main: 'Clouds', description: 'clouds' }],
});

function seedCache(city, tempKelvin) {
  localStorage.setItem(
    `weather_cache_v2_${city}`,
    JSON.stringify({
      data: weatherPayload(city, tempKelvin),
      timestamp: new Date().toISOString(),
    })
  );
}

function setNavigatorOnline(isOnline) {
  Object.defineProperty(navigator, 'onLine', {
    value: isOnline,
    configurable: true,
  });
}

function renderWeather(initialCity = 'Chennai') {
  const store = configureStore({
    reducer: { settings: settingsReducer },
    preloadedState: { settings: { weatherLocation: initialCity } },
  });

  render(
    <Provider store={store}>
      <Weather />
    </Provider>
  );

  return store;
}

beforeEach(() => {
  localStorage.clear();
  setNavigatorOnline(true);
  global.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => weatherPayload('Chennai', 302.15),
  }));
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  setNavigatorOnline(true);
  global.fetch = originalFetch;
});

describe('Weather offline city handling', () => {
  test("shows the newly selected city's cache instead of the previous city's weather", async () => {
    seedCache('Chennai', 302.15); // 29°
    seedCache('London', 283.15); // 10°
    const store = renderWeather('Chennai');

    expect(await screen.findByText('29°')).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    act(() => {
      store.dispatch(updateSearchPreferences({ weatherLocation: 'London' }));
    });

    expect(screen.getByText('10°')).toBeInTheDocument();
    expect(screen.queryByText('29°')).not.toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('reports weather unavailable when the new city has no cache', async () => {
    seedCache('Chennai', 302.15); // 29°
    const store = renderWeather('Chennai');

    expect(await screen.findByText('29°')).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    act(() => {
      store.dispatch(updateSearchPreferences({ weatherLocation: 'London' }));
    });

    expect(screen.getByText('Weather info unavailable')).toBeInTheDocument();
    expect(screen.queryByText('29°')).not.toBeInTheDocument();
  });
});
