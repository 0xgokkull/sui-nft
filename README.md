# 🎫 Loyalty Card DApp on Sui Blockchain

A stunning dark-themed decentralized application for minting, managing, and trading loyalty card NFTs on the Sui blockchain. Built with React and featuring a modern glassmorphism UI design.

![Loyalty Card DApp](https://img.shields.io/badge/Sui-Blockchain-blue?style=for-the-badge&logo=sui)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-5.0.0-646CFF?style=for-the-badge&logo=vite)

## ✨ Features

- 🎨 **Modern Dark Theme UI** - Glassmorphism design with neon gradients
- 🔗 **Sui Wallet Integration** - Connect with Sui wallets seamlessly
- 🎫 **NFT Minting** - Create unique loyalty card NFTs with custom images
- 📊 **Whitelist System** - Exclusive access control with mint limits (3 per wallet)
- 🔄 **Transfer & Burn** - Full NFT management capabilities
- 📱 **Responsive Design** - Works perfectly on all devices
- ⚡ **Real-time Updates** - Live blockchain data synchronization

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Sui wallet (Sui Wallet, Ethos, etc.)
- Testnet SUI tokens for gas fees

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd loyalty-card-dapp
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

4. **Open your browser**
   ```
   http://localhost:5000
   ```

## 📋 User Flow

```mermaid
flowchart TD
    A[🌐 Open DApp] --> B{💼 Wallet Connected?}
    B -->|No| C[🔗 Connect Wallet]
    B -->|Yes| D{📋 Registry ID Set?}

    C --> D
    D -->|No| E[⚙️ Enter Registry ID]
    D -->|Yes| F{✅ Whitelisted?}

    E --> F
    F -->|No| G[🎫 Join Whitelist]
    F -->|Yes| H[🎨 Mint NFT]

    G --> I[💰 Pay Gas Fee]
    I --> J[✅ Whitelisted Successfully]
    J --> H

    H --> K[📝 Enter Image URL]
    K --> L[🔨 Mint Loyalty Card]
    L --> M[💰 Pay Gas Fee]
    M --> N[🎉 NFT Minted Successfully]

    N --> O[📱 View Your NFTs]
    O --> P{🎯 Choose Action}

    P -->|Transfer| Q[📤 Enter Recipient Address]
    P -->|Burn| R[🔥 Confirm Burn Action]
    P -->|View| S[👀 Display NFT Details]

    Q --> T[💰 Pay Gas Fee]
    T --> U[✅ Transfer Complete]

    R --> V[💰 Pay Gas Fee]
    V --> W[🗑️ NFT Burned]

    U --> O
    W --> O
    S --> O

    style A fill:#667eea
    style H fill:#f093fb
    style O fill:#22c55e
    style N fill:#fbbf24
```

## 🎯 How to Use

### Step 1: Connect Your Wallet

- Click the **Connect Wallet** button
- Choose your preferred Sui wallet
- Approve the connection

### Step 2: Set Registry ID

- If prompted, enter your deployed contract's Registry ID
- This is a one-time setup per deployment

### Step 3: Join Whitelist

- Click **"Join Whitelist"** button
- Confirm the transaction in your wallet
- Wait for blockchain confirmation

### Step 4: Mint Your NFT

- Enter an image URL for your loyalty card
- Click **"Mint Loyalty Card"**
- Pay the gas fee
- Your NFT will appear in the cards section

### Step 5: Manage Your NFTs

- **View**: See all your minted loyalty cards
- **Transfer**: Send NFTs to other addresses
- **Burn**: Permanently destroy NFTs

## 🏗️ Smart Contract Architecture

### Contract Functions

| Function                           | Description                  | Access           |
| ---------------------------------- | ---------------------------- | ---------------- |
| `connect_wallet()`                 | Join the whitelist           | Public           |
| `mint_loyalty(image_url)`          | Mint a new loyalty card NFT  | Whitelisted only |
| `transfer_loyalty(nft, recipient)` | Transfer NFT to another user | Owner only       |
| `burn_loyalty(nft)`                | Permanently destroy NFT      | Owner only       |
| `is_whitelisted(address)`          | Check whitelist status       | Public view      |
| `get_mint_count(address)`          | Get user's mint count        | Public view      |

### Key Features

- **Whitelist System**: Only whitelisted addresses can mint
- **Mint Limits**: Maximum 3 NFTs per wallet
- **Registry Pattern**: Centralized state management
- **Gas Optimization**: Efficient Move code implementation

## 🛠️ Technical Stack

- **Frontend**: React 18, Vite, CSS3
- **Blockchain**: Sui Move smart contracts
- **Wallet**: Sui dApp Kit integration
- **Styling**: Custom CSS with glassmorphism effects
- **State Management**: React hooks

## 📁 Project Structure

```
loyalty-card-dapp/
├── src/
│   ├── components/
│   │   └── LoyaltyCardApp.jsx    # Main app component
│   ├── App.jsx                   # App wrapper with providers
│   ├── index.jsx                 # React entry point
│   └── index.css                 # Dark theme styles
├── public/
│   └── index.html               # HTML template
├── vite.config.js               # Vite configuration
└── package.json                 # Dependencies
```

## 🎨 UI Components

### Design System

- **Colors**: Dark theme with neon accents
- **Typography**: Inter font family
- **Effects**: Glassmorphism, gradients, animations
- **Layout**: Responsive grid system

### Key Components

- **Wallet Connection**: Sui wallet integration
- **NFT Cards**: Interactive card display
- **Form Elements**: Styled inputs and buttons
- **Status Indicators**: Real-time feedback

## 🔧 Configuration

### Environment Setup

1. **Package ID**: Update in `LoyaltyCardApp.jsx`

   ```javascript
   const PACKAGE_ID =
     "0xa84f7273335768b1c32dc484b8f16fe2b94c40a72ff54400e309fb5822918368";
   ```

2. **Registry ID**: Set after contract deployment

   ```javascript
   const REGISTRY_ID =
     "0x24fbf220a336b2053fa0d0c5802cad0af6ccfba59da9e23617d7d182a7e3d7d6";
   ```

3. **Network**: Currently configured for Sui testnet

### Smart Contract Deployment

1. **Deploy the contract**

   ```bash
   sui client publish --gas-budget 100000000
   ```

2. **Find Registry ID** in deployment output
   ```json
   {
     "objectType": "0x...::loyalty_card::Registry",
     "objectId": "0x24fbf220a336b2053fa0d0c5802cad0af6ccfba59da9e23617d7d182a7e3d7d6"
   }
   ```

## 🚨 Troubleshooting

### Common Issues

**❌ "Registry ID not found"**

- Ensure you're using the correct Registry ID from your deployment
- Check that the contract is deployed on the correct network

**❌ "Transaction failed"**

- Verify you have sufficient SUI for gas fees
- Confirm you're whitelisted before minting
- Check that you haven't exceeded the 3 NFT limit

**❌ "Wallet connection failed"**

- Install a compatible Sui wallet
- Ensure wallet is connected to testnet
- Refresh the page and try again

### Getting Help

1. Check browser console for detailed error messages
2. Verify all transaction parameters
3. Ensure sufficient gas balance
4. Confirm network settings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Sui Foundation** for the blockchain infrastructure
- **React Team** for the frontend framework
- **Vite** for the build tooling
- **Community** for feedback and contributions

---

<div align="center">

**Built with ❤️ for the Sui ecosystem**

[🌐 Live Demo](your-demo-url) • [📖 Documentation](your-docs-url) • [🐛 Report Bug](your-issues-url)

</div>
