"use client";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted">Your saved data is untouched. {error.message}</p>
      <button type="button" onClick={reset} className="mt-3 rounded-lg border border-line px-4 py-2 text-sm">
        Try again
      </button>
    </div>
  );
}
