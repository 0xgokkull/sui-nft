# Loyalty Card DApp Frontend

A React frontend for the Sui blockchain loyalty card smart contract. This application allows users to mint NFT-like loyalty cards and transfer them to other users.

## Features

- **Wallet Integration**: Connect with Sui wallets
- **Mint Loyalty Cards**: Create new loyalty cards with custom images
- **View Cards**: Display all owned loyalty cards
- **Transfer Cards**: Send loyalty cards to other addresses
- **Responsive Design**: Works on desktop and mobile devices

## Smart Contract Details

- **Package ID**: `0x38ef84499f2528795423cfc1fe213e68e877be30a68e9f02c004eb41f9aef6c3`
- **Module**: `loyalty_card::loyalty_card`
- **Network**: Sui Mainnet

## Contract Functions

1. `mint_loyalty(image_url: String)` - Mint a new loyalty card
2. `transfer_loyalty(loyalty: Loyalty, recipient: address)` - Transfer a card to another user

## Setup Instructions

1. **Install Dependencies**:

   ```bash
   npm install
   ```

2. **Start Development Server**:

   ```bash
   npm start
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

## Usage

1. **Connect Wallet**: Click "Connect Wallet" and select your Sui wallet
2. **Mint Card**: Enter an image URL and click "Mint Loyalty Card"
3. **View Cards**: Your loyalty cards will appear in the grid below
4. **Transfer Card**: Enter a recipient address and click "Transfer Card"

## Dependencies

- `@mysten/sui.js` - Sui JavaScript SDK
- `@mysten/wallet-adapter-react` - Wallet integration
- `react` - Frontend framework

## Network Configuration

The app is configured to use Sui Mainnet. To change networks, update the `SUI_CLIENT` configuration in `src/components/LoyaltyCardApp.js`:

```javascript
// For Testnet
const SUI_CLIENT = new SuiClient({
  url: "https://fullnode.testnet.sui.io:443",
});

// For Devnet
const SUI_CLIENT = new SuiClient({ url: "https://fullnode.devnet.sui.io:443" });
```

## Wallet Support

This DApp supports all Sui wallets that implement the Wallet Standard, including:

- Sui Wallet
- Ethos Wallet
- Suiet Wallet
- And more...

## Error Handling

The app includes comprehensive error handling for:

- Wallet connection issues
- Transaction failures
- Network errors
- Invalid inputs

## Security Notes

- Always verify recipient addresses before transferring
- Keep your wallet secure and never share private keys
- Test with small amounts first on testnet
