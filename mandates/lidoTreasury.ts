import { mandate } from "@zodiaceco/sdk";

// The Safes that hold Lido DAO funds outside the Aragon Agent: the DAO's
// staked ETH, and the budgets of its BORGs and committees, which the DAO tops
// up through Easy Track.
//
// Plan, in percent of all seven vaults together:
//   Staking 30 · Operations 67 · Gas 2 · Governance 1
// In December 2026 they held about 2.7M USD: 72% stablecoins (most of it
// sUSDS), 28% staked ETH, and small amounts of ETH and LDO.
export const lidoTreasury = mandate({
  workspace: "Default workspace",
  label: "Lido DAO Treasury",
  chain: 1, // Ethereum
  // Grants and budget payouts run from a few thousand USD to six figures:
  // screen from 25k USD.
  screeningThreshold: 25_000,
  // Alert when a cap reaches 90% of its limit: a 15% cap from 13.5% on.
  nearCapLimitPercent: 90,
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
      },
    },
    // Kept apart from Operations so that sleeve holds only US-dollar assets,
    // which the stablecoin caps below are measured against.
    gasReserve: {
      label: "Gas",
      classes: {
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
  // Risk limits of the Active Treasury Management mandate (TM Vault Mandate
  // v1.0, Annex: Risk Limits & Caps), and the treasury-wide limit from TMC-6:
  // https://research.lido.fi/t/active-treasury-management-mandate/12238
  // Lido products are exempt from every limit that exempts them in the
  // Annex. The Annex measures "US-dollar-denominated holdings" (stablecoins,
  // sUSDS, earnUSD); here that is the Operations sleeve.
  caps: {
    // L1: yield-bearing stablecoins together, at most 40% of the vault.
    yieldStables: {
      label: "Yield-bearing stablecoins (L1)",
      classes: ["savingsStables"],
      measuredAgainst: "vault",
      maxPercent: 40,
      exemptOwnProducts: true,
    },
    // L2 (on-chain lending, at most 25%) has no class yet: the mandate holds
    // no lending positions. Add it with Lido Lend or another lending market.

    // L3: any single major stablecoin, at most 35% of US-dollar holdings.
    // No exemption.
    perMajorStable: {
      label: "Per major stablecoin (L3)",
      classes: ["liquidStables"],
      groupBy: "asset",
      measuredAgainst: "operations",
      maxPercent: 35,
    },
    // L4: any single yield-bearing stablecoin or RWA, at most 15% of
    // US-dollar holdings.
    perYieldStable: {
      label: "Per yield-bearing stablecoin (L4)",
      classes: ["savingsStables"],
      groupBy: "asset",
      measuredAgainst: "operations",
      maxPercent: 15,
      exemptOwnProducts: true,
    },
    // L5: any single liquid staking provider, at most 20% of the vault. Lido
    // is exempt and is the only provider at launch.
    perStakingProvider: {
      label: "Per liquid staking provider (L5)",
      classes: ["lidoStakedEth"],
      groupBy: "counterparty",
      measuredAgainst: "vault",
      maxPercent: 20,
      exemptOwnProducts: true,
    },
    // L6: any single protocol or counterparty, at most 25% of the vault.
    // Holding a major stablecoin creates no issuer exposure, so liquid
    // stables and gas are left out; sUSDS counts toward Sky.
    perCounterparty: {
      label: "Per protocol or counterparty (L6)",
      classes: ["lidoStakedEth", "savingsStables", "lidoGovernance"],
      groupBy: "counterparty",
      measuredAgainst: "vault",
      maxPercent: 25,
      exemptOwnProducts: true,
    },
    // TMC-6: sUSDS and tokenised money-market funds together, at most 15% of
    // liquid treasury assets. The mandate's value includes its LDO, which
    // the limit leaves out.
    savingsAndMmf: {
      label: "sUSDS and tokenised MMFs (TMC-6)",
      classes: ["savingsStables"],
      measuredAgainst: "vault",
      maxPercent: 15,
      exemptOwnProducts: true,
    },
  },
});
