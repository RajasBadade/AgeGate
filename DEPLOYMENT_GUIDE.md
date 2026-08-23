# AgeGate Deployment Guide

Complete guide for deploying AgeGate to Midnight Preprod testnet and hosting the frontend.

## Prerequisites

- [ ] Node.js 18+ installed
- [ ] Midnight CLI installed (`midnight-cli`)
- [ ] Lace wallet configured for Preprod
- [ ] Preprod testnet tokens (from faucet)
- [ ] Git repository set up

## Step 1: Install Dependencies

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/agegate-midnight.git
cd agegate-midnight

# Install all dependencies
npm run install:all
```

## Step 2: Generate Issuer Keypair

```bash
# Generate keypair for credential signing
npm run issuer:keygen

# Keys will be saved to keys/ directory
# - keys/issuer_public.pem
# - keys/issuer_private.pem
```

**⚠️ Security Note:** In production, store private keys securely (HSM, KMS, etc.). For demo, keys/ is gitignored.

## Step 3: Build Contract

```bash
# Compile Compact smart contract
npm run build:contract

# Output: contract/build/agegate.compact
```

## Step 4: Deploy to Midnight Preprod

```bash
# Deploy contract
npm run deploy:preprod

# This will:
# 1. Load compiled contract
# 2. Initialize with issuer public key
# 3. Deploy to Preprod network
# 4. Save deployment info to deployments/preprod.json
# 5. Create frontend/.env.local with contract address
```

**Expected Output:**
```
✅ Deployment successful!

Contract Address: midnight1abcd...xyz
Transaction Hash: 0x1234...5678
Explorer: https://explorer.preprod.midnight.network/address/midnight1abcd...xyz

Deployment info saved to: deployments/preprod.json
```

## Step 5: Verify Deployment

### Option A: Via Explorer
1. Open the explorer link from deployment output
2. Verify contract is visible
3. Check initialization transaction

### Option B: Via CLI
```bash
midnight-cli contract verify \
  --address <CONTRACT_ADDRESS> \
  --network preprod
```

## Step 6: Generate Test Credentials

```bash
# Adult credential (33 years old)
npm run issuer:generate -- \
  --dob 1990-05-15 \
  --output credentials/adult.json

# Minor credential (13 years old)
npm run issuer:generate -- \
  --dob 2010-08-20 \
  --output credentials/minor.json

# Verify signature
npm run issuer:verify -- --credential credentials/adult.json
```

## Step 7: Test Locally

```bash
# Start development server
npm run dev:frontend

# Open http://localhost:5173
```

Test flow:
1. Connect Lace wallet
2. Load adult.json credential
3. Verify with threshold 18 → should PASS ✅
4. Load minor.json credential
5. Verify with threshold 18 → should FAIL ❌

## Step 8: Deploy Frontend

### Option A: Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel

# Follow prompts:
# - Link to Git repository
# - Select framework: Vite
# - Build command: npm run build
# - Output directory: dist

# Set environment variables in Vercel dashboard:
# VITE_CONTRACT_ADDRESS=<your_contract_address>
# VITE_NETWORK=preprod
```

### Option B: Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
cd frontend
netlify deploy --prod

# Build settings:
# - Build command: npm run build
# - Publish directory: dist

# Set environment variables in Netlify dashboard
```

### Option C: GitHub Pages

```bash
# Add to frontend/package.json:
# "homepage": "https://USERNAME.github.io/agegate-midnight"

# Install gh-pages
npm i -D gh-pages

# Add deploy script to frontend/package.json:
# "deploy": "vite build && gh-pages -d dist"

# Deploy
cd frontend
npm run deploy
```

## Step 9: Update README

Update the following sections in README.md:

1. **Deployed Contract Address**
   ```markdown
   **Contract Address**: `midnight1abcd...xyz`
   ```

2. **Live Demo Link**
   ```markdown
   🔗 **Live dApp**: [https://agegate-midnight.vercel.app](https://your-url)
   ```

3. **Badge (optional)**
   ```markdown
   [![Live Demo](https://img.shields.io/badge/demo-live-green)](https://your-url)
   ```

## Step 10: Verify CI/CD

```bash
# Commit and push changes
git add .
git commit -m "deploy: deploy contract to Preprod"
git push origin main

# Check GitHub Actions:
# https://github.com/YOUR_USERNAME/agegate-midnight/actions
```

Ensure all jobs pass:
- ✅ Build and Test
- ✅ Lint Code
- ✅ Security Audit

## Troubleshooting

### Contract Deployment Fails

**Error:** "Insufficient balance"
- **Solution:** Get testnet tokens from Midnight faucet

**Error:** "Contract compilation failed"
- **Solution:** Check Compact syntax, run `npm run build:contract` separately

### Frontend Not Connecting

**Error:** "Lace wallet not found"
- **Solution:** Install Lace extension, configure for Preprod

**Error:** "Contract address not found"
- **Solution:** Check `.env.local` has correct `VITE_CONTRACT_ADDRESS`

### Verification Fails

**Error:** "Invalid signature"
- **Solution:** Regenerate credential with matching issuer keypair

**Error:** "Credential already used"
- **Solution:** Generate new credential with different ID

## Post-Deployment Checklist

- [ ] Contract deployed and verified on Preprod explorer
- [ ] Frontend deployed and accessible via public URL
- [ ] Test credentials generated and working
- [ ] README updated with contract address and live demo link
- [ ] CI/CD pipeline passing
- [ ] Demo video recorded and linked
- [ ] GitHub repository public
- [ ] All sensitive keys in .gitignore

## Monitoring

### Check Contract Status
```bash
midnight-cli contract info --address <ADDRESS> --network preprod
```

### Check Transaction History
Visit: `https://explorer.preprod.midnight.network/address/<ADDRESS>`

### Frontend Analytics (optional)
Add Google Analytics or Plausible for demo traffic tracking

## Production Considerations

For real-world deployment:

1. **Use Real Issuer**
   - Replace mock issuer with government ID API
   - Implement OAuth/OIDC for credential issuance

2. **Security Hardening**
   - Use HSM for issuer private key
   - Implement rate limiting
   - Add CAPTCHA to prevent abuse

3. **Compliance**
   - Add privacy policy
   - Implement GDPR/CCPA compliance
   - Add terms of service

4. **Monitoring**
   - Set up error tracking (Sentry)
   - Add uptime monitoring
   - Configure alerts for contract failures

5. **Mainnet Deployment**
   - Change network to `mainnet`
   - Use production Midnight tokens
   - Update all documentation

## Support

- Midnight Docs: https://docs.midnight.network
- Discord: https://discord.gg/midnight
- GitHub Issues: https://github.com/YOUR_USERNAME/agegate-midnight/issues
