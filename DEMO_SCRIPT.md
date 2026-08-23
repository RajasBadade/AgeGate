# AgeGate Demo Script

## 1-Minute Demo Video Script

### Setup (Pre-recording)
1. Generate two test credentials:
   ```bash
   npm run issuer:generate -- --dob 1990-05-15 --output credentials/adult.json
   npm run issuer:generate -- --dob 2010-08-20 --output credentials/minor.json
   ```
2. Start frontend: `npm run dev:frontend`
3. Open browser with Lace wallet installed and configured for Preprod

### Script (60 seconds)

**[0:00-0:10] Introduction**
> "AgeGate is a privacy-preserving age verification system built on Midnight blockchain. Let me show you how it works."

**[0:10-0:20] Wallet Connection**
- Click "Connect Lace Wallet"
- Approve connection in Lace popup
- Show connected wallet address
> "I've connected my Lace wallet to the Midnight Preprod testnet."

**[0:20-0:35] PASS Scenario**
- Click "Load Signed Credential"
- Select `adult.json` file
- Show credential preview (ID, issued date)
- Select threshold "18+"
- Click "Verify Age (Private)"
- Wait for result
- Show ✅ PASS result
> "I'm loading a credential for someone born in 1990. Submitting for 18+ verification... and it passes."

**[0:35-0:50] FAIL Scenario**
- Click "Load Signed Credential" again
- Select `minor.json` file
- Keep threshold at "18+"
- Click "Verify Age (Private)"
- Show ❌ FAIL result
> "Now I'll try with a credential for someone born in 2010... and it fails the 18+ check."

**[0:50-1:00] Privacy Highlight**
- Scroll to Privacy Panel
- Point to "What Stays Private" section
- Highlight "Date of birth (never transmitted)"
- Point to "What Is Public" section
- Highlight "Pass/Fail result (boolean only)"
> "The key privacy feature: my date of birth never leaves my device. Only the pass/fail result goes on-chain. Zero-knowledge proofs make this possible."

### Screenshots to Capture

1. **Wallet Connected State**
   - Show connected address and network

2. **Credential Loaded**
   - Show credential preview with ID

3. **PASS Result**
   - Show green checkmark and "PASS" text
   - Show threshold checked

4. **FAIL Result**
   - Show red X and "FAIL" text

5. **Privacy Panel**
   - Highlight "What Stays Private" section
   - Show date of birth never transmitted

6. **Transaction Hash**
   - Show on-chain transaction hash (if available)

### B-Roll Footage Ideas

- Code editor showing Compact contract
- Issuer tool generating credentials in terminal
- CI/CD pipeline passing tests in GitHub Actions
- Network inspector showing no DOB in requests

### Voiceover Notes

- Emphasize "private" and "zero-knowledge"
- Mention "Midnight blockchain" at least once
- State "no date of birth revealed" explicitly
- Keep tone confident and educational
- Speak clearly and at moderate pace

### Technical Setup

**Recording Settings:**
- Screen resolution: 1920x1080
- Frame rate: 30fps
- Include cursor in recording
- Record browser audio (for confirmation sounds)

**Browser Setup:**
- Clear console before recording
- Have Network tab open (optional - to show no sensitive data)
- Zoom to 125% for better visibility
- Use browser window, not full-screen (more professional)

**Post-Production:**
- Add captions for key points
- Highlight mouse clicks with circles
- Add zoom-ins for important UI elements
- Background music (optional, low volume)
- Export as MP4, H.264 codec

### Alternative 3-Minute Extended Demo

If you have more time, add:

**[1:00-1:30] Technical Explanation**
- Open browser DevTools Network tab
- Show no `dateOfBirth` field in request payload
- Inspect transaction data
- Point out only boolean result visible

**[1:30-2:00] Issuer Tool Demo**
- Open terminal
- Run issuer tool to generate new credential
- Show signature verification

**[2:00-2:30] Test Results**
- Show passing CI/CD pipeline
- Highlight 3+ test cases
- Show code coverage

**[2:30-3:00] Real-World Use Cases**
- Age-gated content (adult websites, alcohol sales)
- Event access (21+ venues)
- Service restrictions (rental cars 25+)
- Compliance (COPPA, GDPR consent age)

### Common Issues During Recording

**Issue: Lace wallet not connecting**
- Solution: Restart browser, ensure Preprod selected

**Issue: Credential file won't load**
- Solution: Check JSON format, regenerate if needed

**Issue: Verification takes too long**
- Solution: This is expected (2-3 seconds), mention "blockchain transaction"

**Issue: Page layout breaks**
- Solution: Refresh page, check browser zoom level

### After Recording

1. Upload to YouTube/Vimeo
2. Add video link to README.md
3. Include in project submission
4. Share on social media with #MidnightBlockchain
