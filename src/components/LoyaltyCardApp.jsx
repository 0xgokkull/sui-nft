import React, { useState, useEffect } from "react";
import {
  ConnectButton,
  useCurrentAccount,
  useSignAndExecuteTransaction,
  useSuiClient,
} from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";

const PACKAGE_ID =
  "0xa84f7273335768b1c32dc484b8f16fe2b94c40a72ff54400e309fb5822918368";

// Registry ID from your deployment transaction
const REGISTRY_ID =
  "0x24fbf220a336b2053fa0d0c5802cad0af6ccfba59da9e23617d7d182a7e3d7d6";

function LoyaltyCardApp() {
  const currentAccount = useCurrentAccount();
  const suiClient = useSuiClient();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const [loyaltyCards, setLoyaltyCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [transferAddresses, setTransferAddresses] = useState({});
  const [isWhitelisted, setIsWhitelisted] = useState(false);
  const [mintCount, setMintCount] = useState(0);
  const [checkingWhitelist, setCheckingWhitelist] = useState(false);
  const [registryId, setRegistryId] = useState(REGISTRY_ID);
  const [manualRegistryId, setManualRegistryId] = useState("");

  // Find the Registry object
  const findRegistry = async () => {
    if (registryId) return registryId;

    // For now, we require manual Registry ID input
    // Auto-discovery of shared objects is complex and SDK-dependent
    throw new Error(
      "Registry ID not set. Please enter it manually in the setup section above."
    );
  };

  // Check if user is whitelisted and get mint count
  const checkWhitelistStatus = async () => {
    if (!currentAccount?.address) return;

    setCheckingWhitelist(true);
    try {
      // Find Registry if not already found
      const currentRegistryId = await findRegistry();

      // Try to get mint count - if successful, user is whitelisted
      const mintResult = await suiClient.devInspectTransactionBlock({
        transactionBlock: (() => {
          const tx = new Transaction();
          tx.moveCall({
            target: `${PACKAGE_ID}::loyalty_card::get_mint_count`,
            arguments: [
              tx.object(currentRegistryId),
              tx.pure.address(currentAccount.address),
            ],
          });
          return tx;
        })(),
        sender: currentAccount.address,
      });

      console.log("Mint count result:", mintResult);

      // If we can get mint count without error, user is whitelisted
      if (mintResult.results && mintResult.results[0]) {
        const countValue = mintResult.results[0].returnValues?.[0];
        const count = parseInt(countValue?.[0] || countValue || 0);
        console.log("Parsed mint count:", count);
        setMintCount(count);
        setIsWhitelisted(true);
      } else {
        setIsWhitelisted(false);
        setMintCount(0);
      }
    } catch (err) {
      console.error("Failed to check whitelist status:", err);
      if (err.message.includes("Registry ID not set")) {
        // Don't show error for missing Registry ID, just reset state
        setIsWhitelisted(false);
        setMintCount(0);
      } else if (
        err.message.includes("notExists") ||
        err.message.includes("invalid")
      ) {
        // Registry ID doesn't exist - clear it and show helpful error
        setError(
          `Registry ID ${registryId} doesn't exist on testnet. Please enter a valid Registry ID from your actual contract deployment.`
        );
        setRegistryId(null); // Clear the invalid Registry ID
        setIsWhitelisted(false);
        setMintCount(0);
      } else {
        setError("Failed to check whitelist status: " + err.message);
        setIsWhitelisted(false);
        setMintCount(0);
      }
    } finally {
      setCheckingWhitelist(false);
    }
  };

  // Fetch user's loyalty cards
  const fetchLoyaltyCards = async () => {
    if (!currentAccount?.address) return;

    setLoading(true);
    try {
      const objects = await suiClient.getOwnedObjects({
        owner: currentAccount.address,
        filter: {
          StructType: `${PACKAGE_ID}::loyalty_card::Loyalty`,
        },
        options: {
          showContent: true,
          showType: true,
        },
      });

      console.log("Fetched objects:", objects);

      const cards = objects.data.map((obj) => ({
        id: obj.data.objectId,
        version: obj.data.version,
        digest: obj.data.digest,
        customer_id: obj.data.content.fields.customer_id,
        image_url: obj.data.content.fields.image_url,
      }));

      console.log("Parsed cards:", cards);
      setLoyaltyCards(cards);
    } catch (err) {
      setError("Failed to fetch loyalty cards: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Connect wallet to get whitelisted
  const connectWallet = async () => {
    if (!currentAccount) {
      setError("Please connect your wallet first");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Find Registry if not already found
      const currentRegistryId = await findRegistry();

      const tx = new Transaction();

      // Set gas budget
      tx.setGasBudget(10000000); // 0.01 SUI

      tx.moveCall({
        target: `${PACKAGE_ID}::loyalty_card::connect_wallet`,
        arguments: [tx.object(currentRegistryId)],
      });

      signAndExecuteTransaction(
        {
          transaction: tx,
          options: {
            showEffects: true,
            showEvents: true,
            showObjectChanges: true,
          },
        },
        {
          onSuccess: (result) => {
            console.log("Connect wallet result:", result);
            if (result.digest) {
              setSuccess(
                `Successfully joined whitelist! Tx: ${result.digest.slice(
                  0,
                  20
                )}...`
              );
              checkWhitelistStatus();
            } else {
              setError("Connect completed but no digest received");
            }
            setLoading(false);
          },
          onError: (err) => {
            setError("Failed to connect wallet: " + err.message);
            setLoading(false);
          },
        }
      );
    } catch (err) {
      setError("Failed to connect wallet: " + err.message);
      setLoading(false);
    }
  };

  // Mint new loyalty card
  const mintLoyaltyCard = async () => {
    if (!currentAccount || !imageUrl.trim()) {
      setError("Please connect wallet and enter an image URL");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Find Registry if not already found
      const currentRegistryId = await findRegistry();

      const tx = new Transaction();

      // Set gas budget
      tx.setGasBudget(10000000); // 0.01 SUI

      tx.moveCall({
        target: `${PACKAGE_ID}::loyalty_card::mint_loyalty`,
        arguments: [
          tx.object(currentRegistryId),
          tx.pure.string(imageUrl.trim()),
        ],
      });

      signAndExecuteTransaction(
        {
          transaction: tx,
          options: {
            showEffects: true,
            showEvents: true,
            showObjectChanges: true,
          },
        },
        {
          onSuccess: (result) => {
            console.log("Transaction result:", result);
            // If we get to onSuccess, the transaction was successful
            if (result.digest) {
              setSuccess(
                `Loyalty card minted successfully! Tx: ${result.digest.slice(
                  0,
                  20
                )}...`
              );
              setImageUrl("");
              fetchLoyaltyCards();
              checkWhitelistStatus();
            } else {
              setError("Transaction completed but no digest received");
            }
            setLoading(false);
          },
          onError: (err) => {
            setError("Failed to mint loyalty card: " + err.message);
            setLoading(false);
          },
        }
      );
    } catch (err) {
      setError("Failed to mint loyalty card: " + err.message);
      setLoading(false);
    }
  };

  // Transfer loyalty card
  const transferLoyaltyCard = async (cardId) => {
    const recipientAddress = transferAddresses[cardId];
    if (!recipientAddress?.trim()) {
      setError("Please enter a recipient address");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const tx = new Transaction();

      // Set gas budget
      tx.setGasBudget(10000000); // 0.01 SUI

      tx.moveCall({
        target: `${PACKAGE_ID}::loyalty_card::transfer_loyalty`,
        arguments: [
          tx.object(cardId),
          tx.pure.address(recipientAddress.trim()),
        ],
      });

      signAndExecuteTransaction(
        {
          transaction: tx,
          options: {
            showEffects: true,
            showEvents: true,
            showObjectChanges: true,
          },
        },
        {
          onSuccess: (result) => {
            console.log("Transfer result:", result);
            // If we get to onSuccess, the transaction was successful
            if (result.digest) {
              setSuccess(
                `Loyalty card transferred successfully! Tx: ${result.digest.slice(
                  0,
                  20
                )}...`
              );
              setTransferAddresses((prev) => ({ ...prev, [cardId]: "" }));
              fetchLoyaltyCards();
            } else {
              setError("Transfer completed but no digest received");
            }
            setLoading(false);
          },
          onError: (err) => {
            setError("Failed to transfer loyalty card: " + err.message);
            setLoading(false);
          },
        }
      );
    } catch (err) {
      setError("Failed to transfer loyalty card: " + err.message);
      setLoading(false);
    }
  };

  // Burn loyalty card
  const burnLoyaltyCard = async (cardId) => {
    if (
      !window.confirm(
        "Are you sure you want to burn this loyalty card? This action cannot be undone."
      )
    ) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const tx = new Transaction();

      // Set gas budget
      tx.setGasBudget(10000000); // 0.01 SUI

      tx.moveCall({
        target: `${PACKAGE_ID}::loyalty_card::burn_loyalty`,
        arguments: [tx.object(cardId)],
      });

      signAndExecuteTransaction(
        {
          transaction: tx,
          options: {
            showEffects: true,
            showEvents: true,
            showObjectChanges: true,
          },
        },
        {
          onSuccess: (result) => {
            console.log("Burn result:", result);
            // If we get to onSuccess, the transaction was successful
            if (result.digest) {
              setSuccess(
                `Loyalty card burned successfully! Tx: ${result.digest.slice(
                  0,
                  20
                )}...`
              );
              fetchLoyaltyCards();
            } else {
              setError("Burn completed but no digest received");
            }
            setLoading(false);
          },
          onError: (err) => {
            setError("Failed to burn loyalty card: " + err.message);
            setLoading(false);
          },
        }
      );
    } catch (err) {
      setError("Failed to burn loyalty card: " + err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentAccount) {
      fetchLoyaltyCards();
      if (registryId) {
        checkWhitelistStatus();
      }
    } else {
      setLoyaltyCards([]);
      setIsWhitelisted(false);
      setMintCount(0);
    }
  }, [currentAccount, registryId]);

  const handleTransferAddressChange = (cardId, address) => {
    setTransferAddresses((prev) => ({
      ...prev,
      [cardId]: address,
    }));
  };

  return (
    <div className="container">
      <div className="header">
        <h1>🎫 Loyalty Card DApp</h1>
        <p>Mint and manage your loyalty cards on Sui blockchain</p>
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {/* Wallet Connection */}
      <div className="wallet-section">
        <h2>Wallet Connection</h2>
        {!currentAccount ? (
          <ConnectButton />
        ) : (
          <div className="wallet-info">
            <div>
              <strong>Connected:</strong>
              <div className="address">{currentAccount.address}</div>
            </div>
            <div style={{ marginTop: "10px", fontSize: "14px", color: "#666" }}>
              <strong>Network:</strong> Testnet
              <br />
              <strong>Package ID:</strong> {PACKAGE_ID}
              <br />
              {registryId && (
                <>
                  <strong>Registry ID:</strong> {registryId.slice(0, 20)}...{" "}
                  <button
                    onClick={() => {
                      setRegistryId(null);
                      setIsWhitelisted(false);
                      setMintCount(0);
                      setError("");
                      setSuccess(
                        "Registry ID cleared. Please enter a valid one."
                      );
                    }}
                    style={{
                      background: "#dc3545",
                      color: "white",
                      border: "none",
                      padding: "2px 8px",
                      borderRadius: "4px",
                      fontSize: "12px",
                      cursor: "pointer",
                      marginLeft: "8px",
                    }}
                  >
                    Clear
                  </button>
                  <br />
                </>
              )}
              <strong>Whitelist Status:</strong>{" "}
              {checkingWhitelist
                ? "Checking..."
                : isWhitelisted
                ? "✅ Whitelisted"
                : "❌ Not Whitelisted"}{" "}
              <button
                onClick={() => checkWhitelistStatus()}
                style={{
                  background: "#17a2b8",
                  color: "white",
                  border: "none",
                  padding: "2px 8px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  cursor: "pointer",
                  marginLeft: "8px",
                }}
                disabled={checkingWhitelist}
              >
                {checkingWhitelist ? "..." : "Refresh"}
              </button>
              <br />
              {isWhitelisted && (
                <>
                  <strong>Minted:</strong> {mintCount}/3 cards
                  <br />
                </>
              )}
              <em>Make sure you have testnet SUI tokens for gas fees</em>
            </div>
            <ConnectButton />
          </div>
        )}
      </div>

      {/* Registry Setup Section */}
      {currentAccount && !registryId && (
        <div className="registry-section">
          <h2>⚠️ Registry Setup Required</h2>
          <p>
            To use this app, you need to provide your Registry object ID from
            your smart contract deployment.
          </p>
          <div className="registry-help">
            <h4>How to find your Registry ID:</h4>
            <ol>
              <li>Check your contract deployment transaction output</li>
              <li>Look for a shared object of type "Registry"</li>
              <li>Copy the object ID (starts with 0x...)</li>
            </ol>
            <div className="command-help">
              <strong>Or use this command to find it:</strong>
              <code>sui client objects --json | grep -A 5 -B 5 "Registry"</code>
            </div>
            <p>
              <strong>Example:</strong>{" "}
              0x1234567890abcdef1234567890abcdef12345678
            </p>
            <div className="registry-warning">
              <strong>⚠️ Important:</strong> Make sure you're using the Registry
              ID from YOUR actual contract deployment on testnet, not an example
              or placeholder ID.
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="registryId">Registry Object ID:</label>
            <input
              id="registryId"
              type="text"
              value={manualRegistryId}
              onChange={(e) => setManualRegistryId(e.target.value)}
              placeholder="0x..."
              disabled={loading}
            />
          </div>
          <button
            className="set-registry-button"
            onClick={() => {
              if (manualRegistryId.trim()) {
                const newRegistryId = manualRegistryId.trim();

                // Basic validation for Sui object ID format
                if (
                  !newRegistryId.startsWith("0x") ||
                  newRegistryId.length < 10
                ) {
                  setError(
                    "Invalid Registry ID format. Must start with 0x and be a valid Sui object ID."
                  );
                  return;
                }

                setError(""); // Clear any previous errors
                setRegistryId(newRegistryId);
                setManualRegistryId("");
                setSuccess(
                  `Registry ID set successfully: ${newRegistryId.slice(
                    0,
                    20
                  )}...`
                );
                // useEffect will automatically call checkWhitelistStatus when registryId changes
              }
            }}
            disabled={loading || !manualRegistryId.trim()}
          >
            Set Registry ID
          </button>
        </div>
      )}

      {/* Whitelist Section - Show prominently when needed */}
      {currentAccount && registryId && !isWhitelisted && !checkingWhitelist && (
        <div className="whitelist-section">
          <h2>🎫 Join Whitelist to Mint NFTs</h2>
          <p>
            You need to be whitelisted to mint loyalty cards. This is a one-time
            step.
          </p>
          <button
            className="connect-wallet-button"
            onClick={connectWallet}
            disabled={loading}
          >
            {loading ? "Joining Whitelist..." : "Join Whitelist Now"}
          </button>
        </div>
      )}

      {/* Mint Section - Always show if wallet connected and registry set */}
      {currentAccount && registryId && (
        <div className="mint-section">
          <h2>Mint New Loyalty Card</h2>
          {!isWhitelisted && !checkingWhitelist && (
            <div className="whitelist-warning">
              <p>
                ⚠️ You need to be whitelisted first. Click "Join Whitelist"
                below.
              </p>
            </div>
          )}
          <div className="form-group">
            <label htmlFor="imageUrl">Image URL:</label>
            <input
              id="imageUrl"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              disabled={loading || !isWhitelisted}
            />
          </div>
          <button
            className="mint-button"
            onClick={mintLoyaltyCard}
            disabled={
              loading || !imageUrl.trim() || mintCount >= 3 || !isWhitelisted
            }
          >
            {loading
              ? "Minting..."
              : !isWhitelisted
              ? "Join Whitelist First"
              : mintCount >= 3
              ? "Mint Limit Reached (3/3)"
              : `Mint Loyalty Card (${mintCount}/3)`}
          </button>
        </div>
      )}

      {/* Cards Display - Always show when wallet connected */}
      {currentAccount && (
        <div className="cards-section">
          <div className="cards-header">
            <h2>Your Loyalty Cards ({loyaltyCards.length})</h2>
            <button
              className="refresh-cards-button"
              onClick={fetchLoyaltyCards}
              disabled={loading}
            >
              {loading ? "Loading..." : "🔄 Refresh"}
            </button>
          </div>

          {loading && loyaltyCards.length === 0 && (
            <div className="loading">Loading your loyalty cards...</div>
          )}

          {loyaltyCards.length === 0 && !loading && (
            <p>No loyalty cards found. Mint your first one above!</p>
          )}

          <div className="cards-grid">
            {loyaltyCards.map((card) => (
              <div key={card.id} className="loyalty-card">
                <img
                  src={card.image_url}
                  alt="Loyalty Card"
                  className="card-image"
                  onError={(e) => {
                    e.target.src =
                      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlIG5vdCBmb3VuZDwvdGV4dD48L3N2Zz4=";
                  }}
                />

                <div className="card-info">
                  <p>
                    <strong>Card ID:</strong> {card.id.slice(0, 20)}...
                  </p>
                  <p>
                    <strong>Owner:</strong> {card.customer_id.slice(0, 20)}...
                  </p>
                  <p>
                    <strong>Version:</strong> {card.version}
                  </p>
                </div>

                <div className="transfer-section">
                  <h4>Transfer Card</h4>
                  <input
                    type="text"
                    className="transfer-input"
                    placeholder="Recipient address (0x...)"
                    value={transferAddresses[card.id] || ""}
                    onChange={(e) =>
                      handleTransferAddressChange(card.id, e.target.value)
                    }
                    disabled={loading}
                  />
                  <button
                    className="transfer-button"
                    onClick={() => transferLoyaltyCard(card.id)}
                    disabled={loading || !transferAddresses[card.id]?.trim()}
                  >
                    {loading ? "Transferring..." : "Transfer Card"}
                  </button>
                </div>

                <div className="burn-section">
                  <button
                    className="burn-button"
                    onClick={() => burnLoyaltyCard(card.id)}
                    disabled={loading}
                  >
                    {loading ? "Burning..." : "🔥 Burn Card"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default LoyaltyCardApp;
