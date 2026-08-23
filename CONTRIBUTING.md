# Contributing to AgeGate

Thank you for your interest in contributing to AgeGate!

## Development Setup

1. Clone the repository
2. Install dependencies: `npm run install:all`
3. Generate issuer keypair: `npm run issuer:keygen`
4. Generate test credentials: `npm run issuer:generate -- --dob 1990-05-15 --output credentials/adult.json`

## Project Structure

```
agegate-midnight-dapp/
├── contract/          # Compact smart contract
├── issuer-tool/       # Credential issuer CLI
├── frontend/          # React frontend
├── tests/             # Integration tests
└── .github/workflows/ # CI/CD
```

## Running Tests

```bash
# All tests
npm test

# Contract tests only
npm run test:contract

# Frontend tests only
npm run test:frontend
```

## Development Workflow

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes
3. Run tests: `npm test`
4. Commit with descriptive message: `git commit -m "feat: add new feature"`
5. Push and create PR: `git push origin feature/my-feature`

## Commit Convention

We use conventional commits:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `test:` Test additions/changes
- `refactor:` Code refactoring
- `chore:` Build/tooling changes

## Code Style

- TypeScript for all code
- ESLint for linting: `npm run lint`
- Functional components for React
- Descriptive variable names

## Testing Requirements

All PRs must include tests for:
- New features
- Bug fixes
- Circuit logic changes

Aim for >80% code coverage.

## Privacy Considerations

When contributing, ensure:
- Private data (DOB, credentials) never appears in logs
- Zero-knowledge proofs are properly validated
- No unintended data leakage in UI or network calls

## Questions?

Open an issue or discussion on GitHub.
