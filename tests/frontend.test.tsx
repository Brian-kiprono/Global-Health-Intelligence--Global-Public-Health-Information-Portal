// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../src/context/AuthContext.tsx';
import { Layout } from '../src/components/Layout.tsx';
import { ProvenanceLabel } from '../src/components/ProvenanceLabel.tsx';

describe('Global Health Intelligence Frontend Components', () => {
  it('renders ProvenanceLabel with explicit source, reporting period, and provenance text', () => {
    render(
      <ProvenanceLabel
        source="World Bank"
        period="2022"
        provenance="reference_snapshot"
      />
    );
    expect(
      screen.getByText(/World Bank · Period: 2022 · Reference Snapshot \(Demo Baseline\)/i)
    ).toBeInTheDocument();
  });

  it('renders Layout with accessible skip link, 3-zone top bar, and legal/methodology footer links', () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <Layout>
            <div>Main Portal Content</div>
          </Layout>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Skip to main content')).toBeInTheDocument();
    expect(screen.getByText('Global Health Intelligence')).toBeInTheDocument();
    expect(screen.getAllByText('Observatory').length).toBeGreaterThan(0);
    expect(screen.getByText('Countries')).toBeInTheDocument();
    expect(screen.getByText('Sign In')).toBeInTheDocument();
    expect(screen.getByText('Data Sources & Methodology')).toBeInTheDocument();
  });
});
