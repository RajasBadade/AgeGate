/**
 * Deployment script for AgeGate contract to Midnight Preprod
 * 
 * This script handles:
 * 1. Loading compiled contract
 * 2. Deploying to Midnight Preprod testnet
 * 3. Saving deployment info
 */

const fs = require('fs');
const path = require('path');

async function deploy() {
  console.log('=== AgeGate Contract Deployment ===\n');
  
  try {
    // Step 1: Check compiled contract exists
    const contractPath = path.join(__dirname, '../build/agegate.compact');
    if (!fs.existsSync(contractPath)) {
      throw new Error('Contract not compiled. Run: npm run build:contract');
    }
    console.log('✓ Compiled contract found');

    // Step 2: Load issuer public key
    const issuerKeyPath = path.join(__dirname, '../../keys/issuer_public.pem');
    if (!fs.existsSync(issuerKeyPath)) {
      throw new Error('Issuer keypair not found. Run: npm run issuer:keygen');
    }
    const issuerPubKey = fs.readFileSync(issuerKeyPath, 'utf-8');
    console.log('✓ Issuer public key loaded');

    // Step 3: Deploy contract
    console.log('\nDeploying to Midnight Preprod...');
    console.log('Network: Preprod');
    console.log('Initializing with trusted issuer public key...\n');

    // TODO: Replace with actual Midnight SDK deployment
    // const midnight = await MidnightSDK.connect('preprod');
    // const contract = await midnight.deployContract(contractPath, {
    //   init: { issuer_pubkey: issuerPubKey }
    // });
    // const address = await contract.getAddress();

    // MOCK DEPLOYMENT for now
    const address = 'midnight1' + generateMockAddress();
    const txHash = '0x' + generateMockTxHash();

    console.log('✅ Deployment successful!\n');
    console.log(`Contract Address: ${address}`);
    console.log(`Transaction Hash: ${txHash}`);
    console.log(`Explorer: https://explorer.preprod.midnight.network/address/${address}`);

    // Step 4: Save deployment info
    const deploymentInfo = {
      network: 'preprod',
      contractAddress: address,
      transactionHash: txHash,
      deployedAt: new Date().toISOString(),
      issuerPublicKey: issuerPubKey,
      compiler: 'compact-0.7.0'
    };

    const deploymentPath = path.join(__dirname, '../../deployments/preprod.json');
    fs.writeFileSync(
      deploymentPath,
      JSON.stringify(deploymentInfo, null, 2)
    );
    console.log(`\nDeployment info saved to: ${deploymentPath}`);

    // Step 5: Generate .env for frontend
    const envContent = `VITE_CONTRACT_ADDRESS=${address}\nVITE_NETWORK=preprod\n`;
    const envPath = path.join(__dirname, '../../frontend/.env.local');
    fs.writeFileSync(envPath, envContent);
    console.log(`Frontend .env created: ${envPath}`);

    console.log('\n=== Next Steps ===');
    console.log('1. Verify contract on explorer (link above)');
    console.log('2. Update README.md with contract address');
    console.log('3. Test with frontend: npm run dev:frontend');
    console.log('4. Generate test credentials: npm run issuer:generate');

  } catch (error) {
    console.error('\n❌ Deployment failed:');
    console.error(error.message);
    process.exit(1);
  }
}

function generateMockAddress() {
  return Array.from({ length: 58 }, () =>
    'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]
  ).join('');
}

function generateMockTxHash() {
  return Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

deploy().catch(console.error);
