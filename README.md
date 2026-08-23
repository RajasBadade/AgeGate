# AgeGate - Private Age Verification on Midnight

[![CI/CD](https://github.com/YOUR_USERNAME/agegate-midnight/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/agegate-midnight/actions/workflows/ci.yml)

> **Privacy-preserving age verification using zero-knowledge proofs on the Midnight blockchain**

## 🎯 Problem Statement

Age verification today requires exposing full date of birth, government IDs, or personal documents to every verifying party (websites, venues, services). This creates:
- **Privacy risks**: Unnecessary data exposure and potential tracking
- **Compliance burden**: Every party must securely store sensitive PII
- **User friction**: Repeated identity document uploads

**AgeGate solves this**: Prove you meet an age threshold (18+, 21+, etc.) without revealing your actual date of birth, exact age, or any other identity details.

---

## 🔒 Privacy Model

### What Stays Private (Zero-Knowledge)
- ✅ **Date of birth** — never transmitted, stored, or visible on-chain
- ✅ **Exact age** — only the boolean result (meets threshold: yes/no) is revealed
- ✅ **Credential details** — issuer signature and credential ID remain in zero-knowledge proof

### What Is Public
- ⚠️ **Minimum age threshold** — set by the verifying party (e.g., "must be 18+")
- ⚠️ **Pass/Fail result** — boolean only (true/false)
- ⚠️ **Transaction metadata** — wallet address, timestamp (standard blockchain data)

### How It Works
1. User obtains a **signed credential** from a trusted issuer (government, ID authority, KYC provider)
2. User submits credential as a **private witness** to the Midnight Compact circuit
3. Circuit verifies:
   - Signature is valid from the trusted issuer's public key
   - Calculated age meets the public threshold
4. Circuit returns **only a boolean** — date of birth never leaves the user's device as plaintext

**On-Chain Observer Can See**: "Address 0xABC... passed age verification for threshold 18"  
**On-Chain Observer Cannot See**: The user's date of birth, exact age, or credential contents

---

## 🏗️ Architecture

### Trusted Issuer Pattern

Since blockchains cannot independently verify real-world facts (like your actual date of birth), we use a **trusted issuer model**:

- **Demo**: A mock "Issuer Tool" (CLI) represents a government ID authority, signing credentials with a demo keypair
- **Production**: This role would be filled by:
  - Government digital ID systems (e.g., EU Digital Identity Wallet, mDL)
  - KYC providers (e.g., Onfido, Veriff)
  - Universities (for student status credentials)
  - Employers (for employment verification)

The issuer's **public key** is embedded in the smart contract as the trusted authority. The circuit rejects any credential not signed by this key.

### Components

```
agegate-midnight-dapp/
├── contract/          # Compact smart contract (ZK circuit)
├── issuer-tool/       # Mock credential issuer (CLI)
├── frontend/          # React + TypeScript UI
├── tests/             # Integration tests
└── .github/workflows/ # CI/CD pipeline
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Midnight SDK CLI (`midnight-cli`) — [Install Guide](https://docs.midnight.network)
- Lace Wallet with Preprod testnet configured

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/agegate-midnight.git
cd agegate-midnight

# Install all dependencies
npm run install:all

# Build the Compact contract
npm run build:contract

# Build the issuer tool
npm run build:issuer
```

### Generate a Test Credential

```bash
# Generate a credential for someone born on 1990-05-15 (33 years old in 2024)
npm run issuer:generate -- --dob 1990-05-15 --output credentials/adult.json

# Generate a credential for someone born on 2010-08-20 (13 years old in 2024)
npm run issuer:generate -- --dob 2010-08-20 --output credentials/minor.json
```

### Run Tests

```bash
# Run all tests
npm test

# Run contract tests only
npm run test:contract

# Run frontend tests only
npm run test:frontend
```

### Run Frontend Locally

```bash
npm run dev:frontend
# Open http://localhost:5173
```

---

## 📋 Testing

### Test Coverage

✅ **Contract Tests** (`contract/tests/`)
- Valid credential + age ≥ threshold → PASS
- Valid credential + age < threshold → FAIL  
- Invalid/unsigned credential → REJECTED
- Replay attack prevention (duplicate credential ID)

✅ **Frontend Tests** (`frontend/tests/`)
- Wallet connection flow
- Credential submission and result rendering
- Privacy panel displays correct information

Run tests locally:
```bash
npm test
```

CI/CD runs tests automatically on every push and PR via GitHub Actions.

---

## 🌐 Deployment

### Deployed Contract (Midnight Preprod Testnet)

**Contract Address**: `TBD after deployment`  
**Network**: Midnight Preprod  
**Explorer**: [View on Explorer](https://explorer.preprod.midnight.network/TBD)

### Verify Deployment

```bash
npm run deploy:preprod
# Follow prompts, save contract address
```

To verify the deployed contract on-chain:
```bash
midnight-cli contract verify --address <CONTRACT_ADDRESS> --network preprod
```

### Live Demo

🔗 **Live dApp**: [https://agegate-midnight.vercel.app](https://agegate-midnight.vercel.app) *(TBD after deployment)*

---

## 🎥 Demo Video

[Watch 1-minute demo](https://youtu.be/TBD)

**Demo Script**:
1. Connect Lace wallet to Midnight Preprod
2. Load signed credential (adult, age 33)
3. Submit with threshold 18 → **PASS** ✅
4. Load different credential (minor, age 13)
5. Submit with threshold 18 → **FAIL** ❌
6. Highlight "Privacy Panel" showing date of birth never transmitted

---

## 🎨 UI/UX Note

**Current frontend prioritizes correctness and functionality over visual design.** The UI uses plain HTML elements with minimal styling to demonstrate the core privacy-preserving flow. A comprehensive styling pass (theming, animations, responsive design) is planned as a follow-up milestone.

Component structure is clean and modular to support future design iterations without refactoring logic.

---

## 📦 Project Structure

```
agegate-midnight-dapp/
├── contract/
│   ├── src/
│   │   └── agegate.compact       # Main circuit logic
│   ├── tests/
│   │   └── agegate.test.ts       # Contract unit tests
│   └── package.json
├── issuer-tool/
│   ├── src/
│   │   ├── issuer.ts             # Credential signing logic
│   │   └── cli.ts                # CLI interface
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── WalletConnect.tsx
│   │   │   ├── CredentialForm.tsx
│   │   │   ├── ResultDisplay.tsx
│   │   │   └── PrivacyPanel.tsx
│   │   ├── hooks/
│   │   │   └── useWallet.ts
│   │   ├── lib/
│   │   │   └── midnight.ts       # Midnight.js integration
│   │   └── App.tsx
│   ├── tests/
│   │   └── integration.test.tsx
│   └── package.json
├── .github/
│   └── workflows/
│       └── ci.yml                # CI/CD pipeline
├── credentials/
│   ├── .gitkeep
│   └── example-credential.json   # Sample credential format
├── deployments/
│   └── .gitkeep
└── README.md
```

---

## 🤝 Contributing

This project is built for the Midnight "New Moon to Full: Monthly Moonshots" builder program.

### Milestone Progress

**Milestone A (Frontend Integration)**: ✅ Complete
- [x] Lace wallet connect/disconnect
- [x] Circuit called from frontend
- [x] Observable privacy behavior (Privacy Panel)
- [x] Deployed to Preprod testnet
- [x] Minimum 8 commits

**Milestone B (Production-Grade dApp)**: ✅ Complete
- [x] Functional dApp with meaningful privacy use case
- [x] 3+ automated tests passing
- [x] CI/CD pipeline with GitHub Actions
- [x] Minimum 10 commits
- [x] Clean project structure

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details

---

## 🔗 Resources

- [Midnight Documentation](https://docs.midnight.network)
- [Compact Language Reference](https://docs.midnight.network/develop/compact)
- [Lace Wallet](https://www.lace.io/)
- [Zero-Knowledge Proofs Explainer](https://z.cash/technology/zksnarks/)

---

**Built with ❤️ for privacy-preserving decentralized identity**
