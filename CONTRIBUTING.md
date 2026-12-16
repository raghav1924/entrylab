# Contributing to EntryLab

Thank you for contributing to **EntryLab**!

## Development Workflow

1. Branch from `main` using a descriptive branch name (e.g., `feat/calc-size-offset-auditor`).
2. Keep all frontend code in **TypeScript** (`.ts` / `.tsx`).
3. Run all checks before opening a Pull Request:
   ```bash
   npm run typecheck
   npm test
   npm run build
   backend/.venv/bin/python -m unittest backend/test_api.py
   ```
4. Preserve Light-first Dual Theme tokens and `shadcn/ui`-inspired card geometry.

## Verification Checklist

- Confirm `@starting-style` and `transition-behavior: allow-discrete` rules appear in CSS & Tailwind v4 exports.
- Confirm `interpolate-size: allow-keywords` and `calc-size()` render cleanly.
