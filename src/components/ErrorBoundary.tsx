"use client";

import React from "react";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches unexpected client rendering failures and offers a clean recovery button.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-2xl border border-danger-border bg-danger-soft p-6 text-danger-text"
        >
          <h2 className="text-lg font-bold">Something went wrong</h2>
          <p className="mt-1 text-sm">
            An unexpected display error occurred. Your content was never stored.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-danger-border bg-surface-elevated px-4 py-2 text-sm font-semibold text-text-primary hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            Reset view
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
