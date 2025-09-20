import { ethers } from 'ethers';

// BattleToken contract ABI (simplified)
const BATTLE_TOKEN_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function distributeBattleReward(address winner, string memory battleId)",
  "function distributeParticipationReward(address participant, string memory battleId)",
  "function distributeVotingReward(address voter, string memory battleId)",
  "function batchDistributeRewards(address[] memory winners, address[] memory participants, address[] memory voters, string memory battleId)",
  "event BattleRewardDistributed(address indexed winner, uint256 amount, string battleId)",
  "event ParticipationRewardDistributed(address indexed participant, uint256 amount, string battleId)",
  "event VotingRewardDistributed(address indexed voter, uint256 amount, string battleId)"
];

class BattleTokenService {
  constructor(contractAddress, provider, signer) {
    this.contractAddress = contractAddress;
    this.provider = provider;
    this.signer = signer;
    this.contract = new ethers.Contract(contractAddress, BATTLE_TOKEN_ABI, signer || provider);
  }

  // Get user's BATTLE token balance
  async getBalance(address) {
    try {
      const balance = await this.contract.balanceOf(address);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Error getting balance:', error);
      throw error;
    }
  }

  // Transfer tokens (requires signer)
  async transfer(to, amount) {
    try {
      if (!this.signer) {
        throw new Error('Signer required for transfers');
      }
      
      const tx = await this.contract.transfer(to, ethers.parseEther(amount.toString()));
      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Error transferring tokens:', error);
      throw error;
    }
  }

  // Distribute battle rewards
  async distributeBattleReward(winnerAddress, battleId) {
    try {
      if (!this.signer) {
        throw new Error('Signer required for reward distribution');
      }
      
      const tx = await this.contract.distributeBattleReward(winnerAddress, battleId);
      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Error distributing battle reward:', error);
      throw error;
    }
  }

  // Distribute participation reward
  async distributeParticipationReward(participantAddress, battleId) {
    try {
      if (!this.signer) {
        throw new Error('Signer required for reward distribution');
      }
      
      const tx = await this.contract.distributeParticipationReward(participantAddress, battleId);
      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Error distributing participation reward:', error);
      throw error;
    }
  }

  // Distribute voting reward
  async distributeVotingReward(voterAddress, battleId) {
    try {
      if (!this.signer) {
        throw new Error('Signer required for reward distribution');
      }
      
      const tx = await this.contract.distributeVotingReward(voterAddress, battleId);
      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Error distributing voting reward:', error);
      throw error;
    }
  }

  // Batch distribute rewards
  async batchDistributeRewards(winners, participants, voters, battleId) {
    try {
      if (!this.signer) {
        throw new Error('Signer required for reward distribution');
      }
      
      const tx = await this.contract.batchDistributeRewards(winners, participants, voters, battleId);
      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Error batch distributing rewards:', error);
      throw error;
    }
  }

  // Listen for reward events
  async listenForRewards(callback) {
    try {
      this.contract.on('BattleRewardDistributed', callback);
      this.contract.on('ParticipationRewardDistributed', callback);
      this.contract.on('VotingRewardDistributed', callback);
    } catch (error) {
      console.error('Error setting up event listeners:', error);
      throw error;
    }
  }

  // Stop listening for events
  async stopListening() {
    try {
      this.contract.removeAllListeners();
    } catch (error) {
      console.error('Error stopping event listeners:', error);
      throw error;
    }
  }
}

// Helper function to get user's wallet address from FID
async function getWalletAddressFromFid(fid) {
  // This is a placeholder - you'll need to implement actual FID to wallet mapping
  // You might use Farcaster's API or your own database
  try {
    // Example: Query Farcaster API or your database
    // const response = await fetch(`https://api.farcaster.xyz/v2/user-by-fid?fid=${fid}`);
    // const user = await response.json();
    // return user.verified_addresses[0]; // or however you map FID to wallet
    
    // For now, return a placeholder
    return `0x${fid.toString().padStart(40, '0')}`;
  } catch (error) {
    console.error('Error getting wallet address from FID:', error);
    throw error;
  }
}

// Helper function to validate wallet address
function isValidAddress(address) {
  try {
    return ethers.isAddress(address);
  } catch (error) {
    return false;
  }
}

export { BattleTokenService, getWalletAddressFromFid, isValidAddress };
