import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Greeting from '../components/Greeting';
import settingsReducer from '../utils/redux/settingsSlice';

function renderGreeting(settings = {}) {
  const store = configureStore({
    reducer: { settings: settingsReducer },
    preloadedState: {
      settings: {
        greetingEnabled: true,
        greetingMessage: '',
        greetingName: '',
        ...settings,
      },
    },
  });

  render(
    <Provider store={store}>
      <Greeting />
    </Provider>
  );
}

afterEach(() => {
  cleanup();
  jest.useRealTimers();
});

describe('time-of-day greeting', () => {
  test('updates when an idle tab crosses a greeting boundary', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 0, 1, 11, 59, 59, 900));

    renderGreeting();

    expect(screen.getByText('Good morning')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(screen.getByText('Good afternoon')).toBeInTheDocument();
  });

  test('keeps a custom greeting instead of the time-based message', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 0, 1, 23, 30, 0));

    renderGreeting({ greetingMessage: 'Stay focused', greetingName: 'Alex' });

    expect(screen.getByText('Stay focused')).toBeInTheDocument();
    expect(screen.getByText(', Alex')).toBeInTheDocument();
    expect(screen.queryByText('Good night')).not.toBeInTheDocument();
  });
});
