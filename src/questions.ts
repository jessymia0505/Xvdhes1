import { Question } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "Who is the pseudonymous creator of Bitcoin?",
    options: ["Vitalik Buterin", "Satoshi Nakamoto", "Charlie Lee", "Craig Wright"],
    correctAnswer: 1,
    difficulty: 'normal',
    explanation: "Satoshi Nakamoto published the Bitcoin whitepaper in 2008."
  },
  {
    id: 2,
    text: "What is the maximum supply of Bitcoin?",
    options: ["18 Million", "21 Million", "100 Million", "Unlimited"],
    correctAnswer: 1,
    difficulty: 'normal',
    explanation: "Bitcoin has a hard cap of 21 million coins."
  },
  {
    id: 3,
    text: "Which consensus mechanism does Ethereum currently use?",
    options: ["Proof of Work", "Proof of Stake", "Proof of History", "Proof of Authority"],
    correctAnswer: 1,
    difficulty: 'normal',
    explanation: "Ethereum transitioned to Proof of Stake in September 2022 (The Merge)."
  },
  {
    id: 4,
    text: "What does HODL stand for in the crypto community?",
    options: ["Hold On for Dear Life", "High On Digital Luck", "Hold Only Digital Ledger", "It's a typo of 'HOLD'"],
    correctAnswer: 3,
    difficulty: 'normal',
    explanation: "It originated as a typo of 'HOLD' in a 2013 Bitcoin forum post."
  },
  {
    id: 5,
    text: "Which of these is a 'Stablecoin'?",
    options: ["Solana", "Dogecoin", "USDC", "Cardano"],
    correctAnswer: 2,
    difficulty: 'normal',
    explanation: "USDC is pegged 1:1 to the US Dollar."
  },
  // Boss Mode Questions
  {
    id: 6,
    text: "What was the first commercial transaction using Bitcoin?",
    options: ["Buying a Tesla", "2 Pizzas for 10,000 BTC", "A cup of coffee", "A software license"],
    correctAnswer: 1,
    difficulty: 'boss',
    explanation: "Laszlo Hanyecz paid 10,000 BTC for two pizzas in 2010."
  },
  {
    id: 7,
    text: "What is the smallest unit of a Bitcoin called?",
    options: ["Bit", "Satoshi", "Wei", "Gwei"],
    correctAnswer: 1,
    difficulty: 'boss',
    explanation: "One Satoshi is 0.00000001 BTC."
  },
  {
    id: 8,
    text: "In crypto, what is a 'Flash Loan'?",
    options: ["A loan that lasts 24 hours", "An uncollateralized loan repaid in the same block", "A high-interest payday loan", "A loan from a centralized exchange"],
    correctAnswer: 1,
    difficulty: 'boss',
    explanation: "Flash loans allow users to borrow assets without collateral as long as they are returned within the same transaction."
  },
  {
    id: 9,
    text: "What is the 'Genesis Block'?",
    options: ["The block before a halving", "The first block of a blockchain", "A block containing a bug", "The last block of a cycle"],
    correctAnswer: 1,
    difficulty: 'boss',
    explanation: "The Genesis Block is the very first block (Block 0) of a blockchain."
  },
  {
    id: 10,
    text: "What does 'TVL' stand for in DeFi?",
    options: ["Total Volume Liquidated", "Total Value Locked", "Transaction Value Limit", "Token Velocity Level"],
    correctAnswer: 1,
    difficulty: 'boss',
    explanation: "Total Value Locked represents the sum of all assets deposited in a DeFi protocol."
  }
];
