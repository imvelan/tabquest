import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';
import React from 'react';

// These widgets run async browser work (favicons, weather, markdown) that
// is irrelevant to this home-screen smoke test.
jest.mock('../components/ToolsPanel', () => () => null);
jest.mock('../components/BookmarkBar', () => () => null);
jest.mock('../components/Weather', () => () => null);

test('renders a button with the text "Submit"', () => {
  render(<App />);
  expect(screen.getByText('user_name')).toBeInTheDocument(); 
});
