import { mandate } from "@zodiaceco/sdk";

// The Safes that hold Lido DAO funds outside the Aragon Agent: the DAO's
// staked ETH, and the budgets of its BORGs and committees, which the DAO tops
// up through Easy Track.
//
// Plan, in percent of all seven vaults together:
//   Staking 30 · Operations 69 · Governance 1
// In December 2026 they held about 2.7M USD: 72% stablecoins (most of it
// sUSDS), 28% staked ETH, and small amounts of ETH and LDO.
export const lidoTreasury = mandate({
  workspace: "Default workspace",
  label: "Lido DAO Treasury",
  chain: 1, // Ethereum
  // Grants and budget payouts run from a few thousand USD to six figures:
  // screen from 25k USD.
  screeningThreshold: 25_000,
  vaults: [
    // Holds the DAO's staked ETH and its Lido Earn shares.
    "DAO Asset Treasury Multisig",
    // Operating budgets of the BORG foundations.
    "Lido Labs BORG (operational)",
    "Lido Ecosystem BORG (operational)",
    "Lido Alliance BORG (operational)",
    // Grant and incentive committees.
    "LEGO Committee",
    "Liquidity Observation Lab (LOL)",
    // Executes treasury swaps. It does not hold funds between them.
    "Treasury Management Committee",
  ],
  sleeves: {
    staking: {
      label: "Staking",
      classes: {
        // The DAO holds its ETH staked with Lido, directly or through the
        // Lido Earn ETH vault.
        lidoStakedEth: { label: "Lido staked ETH", planPercent: 30 },
      },
    },
    operations: {
      label: "Operations",
      classes: {
        // Budgets not needed within the next months earn yield: the Sky
        // savings rate, or the Lido Earn USD vault.
        savingsStables: { label: "Stablecoin savings", planPercent: 40 },
        // What is paid out soon: contributor budgets, grants, incentives.
        liquidStables: { label: "Liquid stablecoins", planPercent: 27 },
        // Gas for the Safes. Native ETH has no token address, so the
        // mandate counts WETH.
        gas: { label: "Gas", planPercent: 2 },
      },
    },
    governance: {
      label: "Governance",
      classes: {
        // LDO held by committees for grants and token rewards.
        lidoGovernance: { label: "Lido governance", planPercent: 1 },
      },
    },
  },
  counterparties: {
    lido: { label: "Lido" },
    sky: { label: "Sky (MakerDAO)" },
    circle: { label: "Circle" },
    tether: { label: "Tether" },
  },
  assets: [
    // Staking
    {
      address: "0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84",
      label: "stETH",
      class: "lidoStakedEth",
      counterparty: "lido",
      ownProduct: true,
    },
    {
      address: "0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0",
      label: "wstETH",
      class: "lidoStakedEth",
      counterparty: "lido",
      ownProduct: true,
    },
    {
      // Lido Earn ETH vault share.
      address: "0xBBFC8683C8fE8cF73777feDE7ab9574935fea0A4",
      label: "earnETH",
      class: "lidoStakedEth",
      counterparty: "lido",
      ownProduct: true,
    },

    // Operations
    {
      address: "0xa3931d71877C0E7a3148CB7Eb4463524FEc27fbD",
      label: "sUSDS",
      class: "savingsStables",
      counterparty: "sky",
    },
    {
      // Lido Earn USD vault share.
      address: "0x4Ce1ac8F43E0E5BD7A346A98aF777bF8fbeA1981",
      label: "earnUSD",
      class: "savingsStables",
      counterparty: "lido",
      ownProduct: true,
    },
    {
      address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      label: "USDC",
      class: "liquidStables",
      counterparty: "circle",
    },
    {
      address: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
      label: "USDT",
      class: "liquidStables",
      counterparty: "tether",
    },
    {
      address: "0x6B175474E89094C44Da98b954EedeAC495271d0F",
      label: "DAI",
      class: "liquidStables",
      counterparty: "sky",
    },
    {
      address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      label: "WETH",
      class: "gas",
    },

    // Governance
    {
      address: "0x5A98FcBEA516Cf06857215779Fd812CA3beF1B32",
      label: "LDO",
      class: "lidoGovernance",
      counterparty: "lido",
      ownProduct: true,
    },
  ],
});
