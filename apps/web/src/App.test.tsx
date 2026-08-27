import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import React from 'react';

describe('App', () => {
  it('should render Football Card Strategy game header or session restoration state', () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    );

    expect(
      screen.getByText(/Restoring Session/i) || screen.getByText(/Football Card Strategy/i)
    ).toBeInTheDocument();
  });
});
