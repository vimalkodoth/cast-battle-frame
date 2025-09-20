const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("🔧 Setting up BattleToken distribution...");
  
  // Load deployment info
  const deploymentFile = `deployments/${hre.network.name}.json`;
  if (!fs.existsSync(deploymentFile)) {
    throw new Error(`Deployment file not found: ${deploymentFile}`);
  }
  
  const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));
  const contractAddress = deployment.address;
  
  console.log("📋 Using contract:", contractAddress);
  
  // Get contract instance
  const BattleToken = await hre.ethers.getContractFactory("BattleToken");
  const battleToken = await BattleToken.attach(contractAddress);
  
  // Get signer
  const [owner] = await hre.ethers.getSigners();
  console.log("👤 Owner:", owner.address);
  
  // Check current balance
  const ownerBalance = await battleToken.balanceOf(owner.address);
  console.log("💰 Owner balance:", hre.ethers.formatEther(ownerBalance), "BATTLE");
  
  // Set up distribution wallets (you can change these addresses)
  const distributionWallets = {
    rewards: "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6", // Example address
    community: "0x8ba1f109551bD432803012645Hac136c", // Example address
    team: "0x1234567890123456789012345678901234567890", // Example address
    treasury: "0x0987654321098765432109876543210987654321", // Example address
  };
  
  console.log("📦 Distribution wallets:");
  console.log("  - Rewards:", distributionWallets.rewards);
  console.log("  - Community:", distributionWallets.community);
  console.log("  - Team:", distributionWallets.team);
  console.log("  - Treasury:", distributionWallets.treasury);
  
  // Calculate distribution amounts
  const totalSupply = await battleToken.totalSupply();
  const rewardsAmount = totalSupply * 40n / 100n; // 40%
  const communityAmount = totalSupply * 30n / 100n; // 30%
  const teamAmount = totalSupply * 20n / 100n; // 20%
  const treasuryAmount = totalSupply * 10n / 100n; // 10%
  
  console.log("💸 Distribution amounts:");
  console.log("  - Rewards:", hre.ethers.formatEther(rewardsAmount), "BATTLE");
  console.log("  - Community:", hre.ethers.formatEther(communityAmount), "BATTLE");
  console.log("  - Team:", hre.ethers.formatEther(teamAmount), "BATTLE");
  console.log("  - Treasury:", hre.ethers.formatEther(treasuryAmount), "BATTLE");
  
  // Execute transfers
  console.log("🔄 Executing transfers...");
  
  try {
    // Transfer to rewards wallet
    console.log("📤 Transferring to rewards wallet...");
    await battleToken.transfer(distributionWallets.rewards, rewardsAmount);
    
    // Transfer to community wallet
    console.log("📤 Transferring to community wallet...");
    await battleToken.transfer(distributionWallets.community, communityAmount);
    
    // Transfer to team wallet
    console.log("📤 Transferring to team wallet...");
    await battleToken.transfer(distributionWallets.team, teamAmount);
    
    // Transfer to treasury wallet
    console.log("📤 Transferring to treasury wallet...");
    await battleToken.transfer(distributionWallets.treasury, treasuryAmount);
    
    console.log("✅ All transfers completed successfully!");
    
    // Update wallet addresses in contract
    console.log("🔧 Updating wallet addresses in contract...");
    await battleToken.setRewardsWallet(distributionWallets.rewards);
    await battleToken.setCommunityWallet(distributionWallets.community);
    await battleToken.setTeamWallet(distributionWallets.team);
    await battleToken.setTreasuryWallet(distributionWallets.treasury);
    
    console.log("✅ Wallet addresses updated in contract!");
    
    // Verify final balances
    console.log("🔍 Verifying final balances:");
    const rewardsBalance = await battleToken.balanceOf(distributionWallets.rewards);
    const communityBalance = await battleToken.balanceOf(distributionWallets.community);
    const teamBalance = await battleToken.balanceOf(distributionWallets.team);
    const treasuryBalance = await battleToken.balanceOf(distributionWallets.treasury);
    
    console.log("  - Rewards:", hre.ethers.formatEther(rewardsBalance), "BATTLE");
    console.log("  - Community:", hre.ethers.formatEther(communityBalance), "BATTLE");
    console.log("  - Team:", hre.ethers.formatEther(teamBalance), "BATTLE");
    console.log("  - Treasury:", hre.ethers.formatEther(treasuryBalance), "BATTLE");
    
    // Save distribution info
    const distributionInfo = {
      contractAddress: contractAddress,
      network: hre.network.name,
      distributionTime: new Date().toISOString(),
      wallets: distributionWallets,
      amounts: {
        rewards: hre.ethers.formatEther(rewardsAmount),
        community: hre.ethers.formatEther(communityAmount),
        team: hre.ethers.formatEther(teamAmount),
        treasury: hre.ethers.formatEther(treasuryAmount),
      },
    };
    
    fs.writeFileSync(
      `deployments/${hre.network.name}-distribution.json`,
      JSON.stringify(distributionInfo, null, 2)
    );
    
    console.log("💾 Distribution info saved!");
    
  } catch (error) {
    console.error("❌ Distribution failed:", error.message);
    throw error;
  }
}

main()
  .then(() => {
    console.log("🎉 Distribution setup completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Distribution setup failed:", error);
    process.exit(1);
  });
