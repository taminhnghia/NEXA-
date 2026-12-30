// server.ts
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express2 from "express";
import { createServer as createViteServer } from "vite";

// server/app.ts
import "dotenv/config";
import express from "express";
import crypto3 from "node:crypto";
import { z } from "zod";

// server/store.ts
import crypto2 from "node:crypto";

// src/shared/seed.ts
var DEFAULT_FEATURE_FLAGS = {
  commercialActivated: false,
  realPaymentsEnabled: false,
  indexingEnabled: false,
  f1RewardEnabled: false,
  f2RewardEnabled: false,
  milestoneRewardEnabled: false,
  superVolumeEnabled: false,
  partnerSpecialSettlementEnabled: false,
  coinConversionEnabled: false,
  cashWithdrawalEnabled: false,
  tokenEnabled: false,
  publicIncomeClaimsEnabled: false,
  paidAIEnabled: false,
  externalAutomationsEnabled: false,
  publicMarketplaceActivated: false,
  localServicesActivated: false,
  serviceBookingsEnabled: false,
  selectedFoodOrdersEnabled: false,
  lpgDeliveryEnabled: false,
  mapLocationSharingEnabled: false,
  nexoIntegrationEnabled: false,
  crossEcosystemRewardsEnabled: false,
  tokenIssuanceEnabled: false,
  tokenTransferEnabled: false,
  tokenRedemptionEnabled: false,
  tokenExchangeEnabled: false,
  externalGrowthCampaignsEnabled: false,
  paidAcquisitionEnabled: false,
  communityFundAccrualEnabled: false,
  communityDisbursementEnabled: false,
  realCommunityEventPublishingEnabled: false,
  lifecycleOutboundEnabled: false
};
var SEED_CATEGORIES = [
  { id: "cat-rice", slug: "gao-ngu-coc", nameVi: "G\u1EA1o & Ng\u0169 c\u1ED1c", nameEn: "Rice & Grains", iconKey: "Wheat", accentColor: "#168744", descriptionVi: "G\u1EA1o th\u01A1m, g\u1EA1o l\u1EE9t, ng\u0169 c\u1ED1c gia \u0111\xECnh \u0111\xF3ng t\xFAi chu\u1EA9n quy c\xE1ch.", descriptionEn: "Fragrant rice, brown rice, and staple grains." },
  { id: "cat-coffee", slug: "ca-phe-do-uong", nameVi: "C\xE0 ph\xEA & \u0110\u1ED3 u\u1ED1ng", nameEn: "Coffee & Drinks", iconKey: "Coffee", accentColor: "#7C4A27", descriptionVi: "C\xE0 ph\xEA phin, rang xay, h\xF2a tan v\xE0 th\u1EE9c u\u1ED1ng h\xE0ng ng\xE0y.", descriptionEn: "Phin coffee, roasted blends, and daily beverages." },
  { id: "cat-milk", slug: "sua-dinh-duong", nameVi: "S\u1EEFa & Dinh d\u01B0\u1EE1ng", nameEn: "Milk & Nutrition", iconKey: "Milk", accentColor: "#174A91", descriptionVi: "S\u1EEFa t\u01B0\u01A1i, s\u1EEFa h\u1EA1t v\xE0 th\u1EF1c ph\u1EA9m b\u1ED5 sung b\u1EEFa s\xE1ng.", descriptionEn: "Fresh milk, plant milk, and breakfast nutrition." },
  { id: "cat-sugar", slug: "gia-vi-duong", nameVi: "\u0110\u01B0\u1EDDng & Gia v\u1ECB", nameEn: "Sugar & Pantry", iconKey: "Utensils", accentColor: "#B87A14", descriptionVi: "\u0110\u01B0\u1EDDng m\xEDa, n\u01B0\u1EDBc m\u1EAFm, d\u1EA7u \u0103n v\xE0 gia v\u1ECB b\u1EBFp Vi\u1EC7t.", descriptionEn: "Cane sugar, sauces, cooking oil, and pantry staples." },
  { id: "cat-home", slug: "cham-soc-gia-dinh", nameVi: "Ch\u0103m s\xF3c gia \u0111\xECnh", nameEn: "Home Care", iconKey: "Sparkles", accentColor: "#0E7490", descriptionVi: "N\u01B0\u1EDBc gi\u1EB7t, n\u01B0\u1EDBc r\u1EEDa ch\xE9n, lau s\xE0n v\xE0 v\u1EC7 sinh nh\xE0 c\u1EEDa.", descriptionEn: "Laundry, dishwashing, and surface care." },
  { id: "cat-personal", slug: "cham-soc-ca-nhan", nameVi: "Ch\u0103m s\xF3c c\xE1 nh\xE2n", nameEn: "Personal Care", iconKey: "Heart", accentColor: "#ED2532", descriptionVi: "Ch\u0103m s\xF3c r\u0103ng mi\u1EC7ng, d\u1EA7u g\u1ED9i, s\u1EEFa t\u1EAFm thi\u1EBFt y\u1EBFu.", descriptionEn: "Oral care, shampoo, and everyday personal care." },
  { id: "cat-combo", slug: "combo-thiet-yeu", nameVi: "Combo thi\u1EBFt y\u1EBFu", nameEn: "Essential Bundles", iconKey: "Package", accentColor: "#0A1D4F", descriptionVi: "G\xF3i ti\xEAu d\xF9ng \u0111\u1ECBnh k\u1EF3 cho gia \u0111\xECnh, v\u0103n ph\xF2ng v\xE0 khu tr\u1ECD.", descriptionEn: "Ready bundles for families, offices, and shared rooms." },
  { id: "cat-ocop", slug: "ocop-vung-trong", nameVi: "OCOP & V\xF9ng tr\u1ED3ng", nameEn: "OCOP & Origin", iconKey: "Leaf", accentColor: "#166534", descriptionVi: "S\u1EA3n ph\u1EA9m \u0111\u1ECBa ph\u01B0\u01A1ng c\xF3 truy xu\u1EA5t ngu\u1ED3n g\u1ED1c ch\u1EDD x\xE1c minh.", descriptionEn: "Regional specialties pending origin verification." }
];
var SEED_BRANDS = [
  { id: "br-orya", slug: "orya-rice", name: "ORYA Rice", type: "own_brand_draft", originLabel: "\u0110\u1ED3ng b\u1EB1ng s\xF4ng C\u1EEDu Long (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "Th\u01B0\u01A1ng hi\u1EC7u g\u1EA1o trong h\u1ED3 s\u01A1 d\u1EF1 \xE1n \u2014 \u0111ang ch\u1EDD x\xE1c minh ph\xE1p l\xFD & quy c\xE1ch.", summaryEn: "Historical rice brand draft pending verification.", accentColor: "#168744" },
  { id: "br-roar", slug: "roar-coffee", name: "ROAR Coffee", type: "own_brand_draft", originLabel: "T\xE2y Nguy\xEAn (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "C\xE0 ph\xEA rang xay & phin gi\u1EA5y \u2014 d\u1EEF li\u1EC7u h\u1ED3 s\u01A1 minh h\u1ECDa.", summaryEn: "Roasted and phin coffee brand draft.", accentColor: "#7C4A27" },
  { id: "br-830", slug: "830-cafe", name: "830 Cafe", type: "own_brand_draft", originLabel: "L\xE2m \u0110\u1ED3ng (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "D\xF2ng c\xE0 ph\xEA ti\u1EC7n l\u1EE3i v\u0103n ph\xF2ng v\xE0 qu\xE1n nh\u1ECF \u2014 m\u1EABu DEMO.", summaryEn: "Convenient coffee line for offices and kiosks.", accentColor: "#5C3A21" },
  { id: "br-cora", slug: "cora-milk", name: "CORA Milk", type: "own_brand_draft", originLabel: "M\u1ED9c Ch\xE2u (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "S\u1EEFa dinh d\u01B0\u1EE1ng gia \u0111\xECnh trong h\u1ED3 s\u01A1 NEXA \u2014 ch\u1EDD ph\xEA duy\u1EC7t.", summaryEn: "Family dairy line pending commercial approval.", accentColor: "#174A91" },
  { id: "br-suvi", slug: "suvi-sugar", name: "SUVI Sugar", type: "own_brand_draft", originLabel: "T\xE2y Ninh (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "\u0110\u01B0\u1EDDng m\xEDa tinh luy\u1EC7n & \u0111\u01B0\u1EDDng ph\xE8n \u2014 d\u1EEF li\u1EC7u DEMO.", summaryEn: "Refined cane sugar brand draft.", accentColor: "#D6A532" },
  { id: "br-onlin", slug: "onlin", name: "ONLIN", type: "plus_brand_demo", originLabel: "Vi\u1EC7t Nam (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "Nh\xF3m h\xE0ng ch\u0103m s\xF3c nh\xE0 c\u1EEDa v\xE0 v\u1EC7 sinh gia \u0111\xECnh m\u1EABu.", summaryEn: "Home care product line (demo).", accentColor: "#0E7490" },
  { id: "br-neno", slug: "neno", name: "NENO", type: "plus_brand_demo", originLabel: "Vi\u1EC7t Nam (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "Nh\xF3m s\u1EA3n ph\u1EA9m ti\xEAu d\xF9ng h\xE0ng ng\xE0y cho c\u1EEDa h\xE0ng ti\u1EC7n l\u1EE3i.", summaryEn: "Everyday household essentials (demo).", accentColor: "#0A1D4F" },
  { id: "br-yoro", slug: "yoro", name: "YORO", type: "plus_brand_demo", originLabel: "Vi\u1EC7t Nam (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "Ch\u0103m s\xF3c c\xE1 nh\xE2n d\u1ECBu nh\u1EB9 cho c\u1EA3 gia \u0111\xECnh \u2014 m\u1EABu DEMO.", summaryEn: "Gentle personal care essentials (demo).", accentColor: "#ED2532" },
  { id: "br-dento", slug: "dento", name: "DENTO", type: "plus_brand_demo", originLabel: "Vi\u1EC7t Nam (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "Ch\u0103m s\xF3c r\u0103ng mi\u1EC7ng thi\u1EBFt y\u1EBFu \u2014 d\u1EEF li\u1EC7u h\u1ED3 s\u01A1.", summaryEn: "Daily oral care products (demo).", accentColor: "#1D4ED8" },
  { id: "br-ocop", slug: "ocop-local-demo", name: "HTX V\xF9ng Tr\u1ED3ng (DEMO)", type: "ocop_demo", originLabel: "Mi\u1EC1n Trung & Mekong (DEMO)", verificationStatus: "DEMO_PENDING_VERIFICATION", summaryVi: "T\u1EADp h\u1EE3p \u0111\u1EB7c s\u1EA3n v\xF9ng tr\u1ED3ng gi\u1EA3 l\u1EADp \u0111\u1EC3 ki\u1EC3m th\u1EED truy xu\u1EA5t Product Passport.", summaryEn: "Synthetic regional cooperative items for traceability testing.", accentColor: "#166534" }
];
var SEED_SUPPLIERS = [
  { id: "sup-01", name: "Nh\xE0 m\xE1y L\xFAa G\u1EA1o Mekong (DEMO)", type: "own_brand_oem", region: "C\u1EA7n Th\u01A1", status: "DEMO_ACTIVE", contractStatus: "DRAFT", skuCount: 12 },
  { id: "sup-02", name: "X\u01B0\u1EDFng Rang C\xE0 Ph\xEA \u0110\u1EAFk L\u1EAFk (DEMO)", type: "own_brand_oem", region: "\u0110\u1EAFk L\u1EAFk", status: "DEMO_ACTIVE", contractStatus: "DRAFT", skuCount: 10 },
  { id: "sup-03", name: "\u0110\u1ED1i t\xE1c Dinh D\u01B0\u1EE1ng S\u1EEFa B\u1EAFc (DEMO)", type: "own_brand_oem", region: "S\u01A1n La", status: "DEMO_ACTIVE", contractStatus: "DRAFT", skuCount: 8 },
  { id: "sup-04", name: "Nh\xE0 m\xE1y \u0110\u01B0\u1EDDng M\xEDa \u0110\xF4ng Nam (DEMO)", type: "plus_brand", region: "T\xE2y Ninh", status: "DEMO_ACTIVE", contractStatus: "DRAFT", skuCount: 8 },
  { id: "sup-05", name: "H\xF3a M\u1EF9 Ph\u1EA9m Gia D\u1EE5ng Nam (DEMO)", type: "plus_brand", region: "B\xECnh D\u01B0\u01A1ng", status: "DEMO_ACTIVE", contractStatus: "DRAFT", skuCount: 18 },
  { id: "sup-06", name: "HTX N\xF4ng S\u1EA3n OCOP M\u1EABu (DEMO)", type: "ocop_coop", region: "L\xE2m \u0110\u1ED3ng", status: "PENDING_REVIEW", contractStatus: "DRAFT", skuCount: 8 }
];
var SEED_WAREHOUSES = [
  { id: "wh-hcm", code: "HUB-HCM-01", name: "Kho trung t\xE2m TP.HCM (DEMO)", city: "TP.HCM", region: "Mi\u1EC1n Nam", type: "central_hub", capacityPct: 68 },
  { id: "wh-hn", code: "HUB-HN-01", name: "Kho v\xF9ng H\xE0 N\u1ED9i (DEMO)", city: "H\xE0 N\u1ED9i", region: "Mi\u1EC1n B\u1EAFc", type: "regional_hub", capacityPct: 54 },
  { id: "wh-dn", code: "HUB-DN-01", name: "Tr\u1EA1m trung chuy\u1EC3n \u0110\xE0 N\u1EB5ng (DEMO)", city: "\u0110\xE0 N\u1EB5ng", region: "Mi\u1EC1n Trung", type: "micro_hub", capacityPct: 41 }
];
var RAW_PRODUCTS = [
  { id: "p-orya-st25", nameVi: "G\u1EA1o th\u01A1m ST25 ORYA (DEMO)", nameEn: "ORYA ST25 Fragrant Rice (DEMO)", cat: "gao-ngu-coc", brand: "br-orya", sup: "sup-01", glyph: "rice", accent: "#168744", spec: "H\u1EA1t d\xE0i, d\u1EBBo th\u01A1m t\u1EF1 nhi\xEAn", unit: "kg", v1: { label: "T\xFAi 5kg", qty: 5, price: 145e3, stock: 86 }, v2: { label: "T\xFAi 10kg", qty: 10, price: 279e3, stock: 42 }, featured: true, passportStatus: "verified_demo", origin: "S\xF3c Tr\u0103ng (DEMO)" },
  { id: "p-orya-jasmine", nameVi: "G\u1EA1o Jasmine d\u1EBBo nh\u1EB9 ORYA (DEMO)", nameEn: "ORYA Jasmine Rice (DEMO)", cat: "gao-ngu-coc", brand: "br-orya", sup: "sup-01", glyph: "rice", accent: "#1B7F4B", spec: "Ph\xF9 h\u1EE3p b\u1EEFa c\u01A1m h\xE0ng ng\xE0y", unit: "kg", v1: { label: "T\xFAi 5kg", qty: 5, price: 112e3, stock: 120 }, v2: { label: "Bao 25kg", qty: 25, price: 525e3, stock: 19 }, passportStatus: "supplied_unverified", origin: "An Giang (DEMO)" },
  { id: "p-orya-brown", nameVi: "G\u1EA1o l\u1EE9t huy\u1EBFt r\u1ED3ng ORYA (DEMO)", nameEn: "ORYA Red Brown Rice (DEMO)", cat: "gao-ngu-coc", brand: "br-orya", sup: "sup-01", glyph: "rice", accent: "#8B3E2F", spec: "\u0110\xF3ng t\xFAi h\xFAt ch\xE2n kh\xF4ng", unit: "kg", v1: { label: "T\xFAi 2kg", qty: 2, price: 68e3, stock: 64 }, v2: { label: "T\xFAi 5kg", qty: 5, price: 16e4, stock: 28 }, passportStatus: "supplied_unverified", origin: "\u0110\u1ED3ng Th\xE1p (DEMO)" },
  { id: "p-orya-oats", nameVi: "Y\u1EBFn m\u1EA1ch c\xE1n d\u1EB9t dinh d\u01B0\u1EE1ng (DEMO)", nameEn: "Rolled Oats Pantry Pack (DEMO)", cat: "gao-ngu-coc", brand: "br-orya", sup: "sup-01", glyph: "rice", accent: "#6B7280", spec: "B\u1EEFa s\xE1ng nhanh trong 3 ph\xFAt", unit: "kg", v1: { label: "H\u1ED9p 500g", qty: 0.5, price: 48e3, stock: 75 }, v2: { label: "T\xFAi 1kg", qty: 1, price: 89e3, stock: 40 }, passportStatus: "unavailable", origin: "Ch\u1EDD c\u1EADp nh\u1EADt" },
  { id: "p-roar-phin", nameVi: "C\xE0 ph\xEA phin truy\u1EC1n th\u1ED1ng ROAR (DEMO)", nameEn: "ROAR Traditional Phin Coffee (DEMO)", cat: "ca-phe-do-uong", brand: "br-roar", sup: "sup-02", glyph: "coffee", accent: "#6B3E26", spec: "Rang m\u1ED9c v\u1EEBa, \u0111\u1EADm v\u1ECB bu\u1ED5i s\xE1ng", unit: "kg", v1: { label: "G\xF3i 250g", qty: 0.25, price: 69e3, stock: 95 }, v2: { label: "G\xF3i 500g", qty: 0.5, price: 129e3, stock: 58 }, featured: true, passportStatus: "verified_demo", origin: "Bu\xF4n Ma Thu\u1ED9t (DEMO)" },
  { id: "p-roar-bean", nameVi: "C\xE0 ph\xEA h\u1EA1t rang nguy\xEAn ch\u1EA5t ROAR (DEMO)", nameEn: "ROAR Whole Bean Coffee (DEMO)", cat: "ca-phe-do-uong", brand: "br-roar", sup: "sup-02", glyph: "coffee", accent: "#4A2C1D", spec: "D\xF9ng cho m\xE1y pha & v\u0103n ph\xF2ng", unit: "kg", v1: { label: "T\xFAi 500g", qty: 0.5, price: 155e3, stock: 44 }, v2: { label: "T\xFAi 1kg", qty: 1, price: 295e3, stock: 26 }, passportStatus: "supplied_unverified", origin: "\u0110\u1EAFk L\u1EAFk (DEMO)" },
  { id: "p-830-instant", nameVi: "C\xE0 ph\xEA s\u1EEFa h\xF2a tan 830 Cafe (DEMO)", nameEn: "830 Cafe 3-in-1 Instant (DEMO)", cat: "ca-phe-do-uong", brand: "br-830", sup: "sup-02", glyph: "coffee", accent: "#8C5A32", spec: "Pha nhanh 30 gi\xE2y, v\u1ECB c\xE2n b\u1EB1ng", unit: "goi", v1: { label: "H\u1ED9p 20 g\xF3i", qty: 20, price: 58e3, stock: 130 }, v2: { label: "T\xFAi 50 g\xF3i", qty: 50, price: 135e3, stock: 62 }, featured: true, passportStatus: "verified_demo", origin: "L\xE2m \u0110\u1ED3ng (DEMO)" },
  { id: "p-830-black", nameVi: "C\xE0 ph\xEA \u0111en \u0111\xE1 kh\xF4ng \u0111\u01B0\u1EDDng 830 (DEMO)", nameEn: "830 Black Iced Coffee (DEMO)", cat: "ca-phe-do-uong", brand: "br-830", sup: "sup-02", glyph: "coffee", accent: "#2D1B12", spec: "Ti\u1EC7n mang theo \u0111i l\xE0m", unit: "goi", v1: { label: "H\u1ED9p 15 g\xF3i", qty: 15, price: 52e3, stock: 88 }, v2: { label: "Combo 2 h\u1ED9p", qty: 30, price: 99e3, stock: 41 }, passportStatus: "supplied_unverified", origin: "L\xE2m \u0110\u1ED3ng (DEMO)" },
  { id: "p-cora-uht", nameVi: "S\u1EEFa t\u01B0\u01A1i ti\u1EC7t tr\xF9ng CORA Milk (DEMO)", nameEn: "CORA Fresh UHT Milk (DEMO)", cat: "sua-dinh-duong", brand: "br-cora", sup: "sup-03", glyph: "milk", accent: "#174A91", spec: "\xCDt \u0111\u01B0\u1EDDng, h\u1ED9p ti\u1EC7n d\u1EE5ng gia \u0111\xECnh", unit: "l", v1: { label: "L\u1ED1c 4 h\u1ED9p 1L", qty: 4, price: 142e3, stock: 74 }, v2: { label: "Th\xF9ng 12 h\u1ED9p 1L", qty: 12, price: 412e3, stock: 31 }, featured: true, passportStatus: "verified_demo", origin: "M\u1ED9c Ch\xE2u (DEMO)" },
  { id: "p-cora-kids", nameVi: "S\u1EEFa h\u1ED9p nh\u1ECF CORA 180ml (DEMO)", nameEn: "CORA 180ml Milk Pack (DEMO)", cat: "sua-dinh-duong", brand: "br-cora", sup: "sup-03", glyph: "milk", accent: "#2563EB", spec: "Mang \u0111i h\u1ECDc & b\u1EEFa ph\u1EE5 v\u0103n ph\xF2ng", unit: "hop", v1: { label: "L\u1ED1c 4 h\u1ED9p", qty: 4, price: 32e3, stock: 210 }, v2: { label: "Th\xF9ng 48 h\u1ED9p", qty: 48, price: 365e3, stock: 24 }, passportStatus: "supplied_unverified", origin: "M\u1ED9c Ch\xE2u (DEMO)" },
  { id: "p-cora-nut", nameVi: "S\u1EEFa h\u1EA1t h\u1EA1nh nh\xE2n \xF3c ch\xF3 CORA (DEMO)", nameEn: "CORA Almond Walnut Milk (DEMO)", cat: "sua-dinh-duong", brand: "br-cora", sup: "sup-03", glyph: "milk", accent: "#0F766E", spec: "\xCDt ng\u1ECDt, ph\xF9 h\u1EE3p \u0103n l\xE0nh m\u1EA1nh", unit: "l", v1: { label: "H\u1ED9p 1L", qty: 1, price: 49e3, stock: 68 }, v2: { label: "L\u1ED1c 4 h\u1ED9p 1L", qty: 4, price: 186e3, stock: 22 }, passportStatus: "supplied_unverified", origin: "TP.HCM (DEMO)" },
  { id: "p-cora-yogurt", nameVi: "S\u1EEFa chua u\u1ED1ng l\xEAn men t\u1EF1 nhi\xEAn (DEMO)", nameEn: "Drinking Yogurt Pack (DEMO)", cat: "sua-dinh-duong", brand: "br-cora", sup: "sup-03", glyph: "milk", accent: "#0284C7", spec: "V\u1ECB d\xE2u & nguy\xEAn b\u1EA3n", unit: "chai", v1: { label: "L\u1ED1c 5 chai", qty: 5, price: 29e3, stock: 95 }, v2: { label: "2 L\u1ED1c 10 chai", qty: 10, price: 56e3, stock: 45 }, passportStatus: "unavailable", origin: "Ch\u1EDD c\u1EADp nh\u1EADt" },
  { id: "p-suvi-white", nameVi: "\u0110\u01B0\u1EDDng m\xEDa tinh luy\u1EC7n SUVI (DEMO)", nameEn: "SUVI Refined Cane Sugar (DEMO)", cat: "gia-vi-duong", brand: "br-suvi", sup: "sup-04", glyph: "sugar", accent: "#D6A532", spec: "H\u1EA1t m\u1ECBn d\u1EC5 tan, n\u1EA5u \u0103n & pha ch\u1EBF", unit: "kg", v1: { label: "G\xF3i 1kg", qty: 1, price: 32e3, stock: 165 }, v2: { label: "Combo 2kg", qty: 2, price: 61e3, stock: 79 }, featured: true, passportStatus: "verified_demo", origin: "T\xE2y Ninh (DEMO)" },
  { id: "p-suvi-rock", nameVi: "\u0110\u01B0\u1EDDng ph\xE8n v\xE0ng t\u1EF1 nhi\xEAn SUVI (DEMO)", nameEn: "SUVI Golden Rock Sugar (DEMO)", cat: "gia-vi-duong", brand: "br-suvi", sup: "sup-04", glyph: "sugar", accent: "#B45309", spec: "Ng\u1ECDt thanh cho n\u1EA5u ch\xE8, tr\xE0", unit: "kg", v1: { label: "G\xF3i 500g", qty: 0.5, price: 26e3, stock: 92 }, v2: { label: "G\xF3i 1kg", qty: 1, price: 49e3, stock: 54 }, passportStatus: "supplied_unverified", origin: "T\xE2y Ninh (DEMO)" },
  { id: "p-suvi-oil", nameVi: "D\u1EA7u \u0103n th\u1EF1c v\u1EADt b\u1EBFp Vi\u1EC7t (DEMO)", nameEn: "Vegetable Cooking Oil (DEMO)", cat: "gia-vi-duong", brand: "br-neno", sup: "sup-04", glyph: "sugar", accent: "#CA8A04", spec: "Chi\xEAn x\xE0o nh\u1EB9 m\xF9i, \xEDt kh\xF3i", unit: "l", v1: { label: "Chai 1L", qty: 1, price: 46e3, stock: 112 }, v2: { label: "Chai 2L", qty: 2, price: 89e3, stock: 63 }, passportStatus: "supplied_unverified", origin: "B\xECnh D\u01B0\u01A1ng (DEMO)" },
  { id: "p-suvi-sauce", nameVi: "N\u01B0\u1EDBc m\u1EAFm truy\u1EC1n th\u1ED1ng 30\xB0N (DEMO)", nameEn: "Traditional Fish Sauce (DEMO)", cat: "gia-vi-duong", brand: "br-ocop", sup: "sup-06", glyph: "ocop", accent: "#9A3412", spec: "Chai th\u1EE7y tinh gi\u1EEF h\u01B0\u01A1ng", unit: "l", v1: { label: "Chai 500ml", qty: 0.5, price: 54e3, stock: 77 }, v2: { label: "C\u1EB7p 2 chai", qty: 1, price: 102e3, stock: 34 }, passportStatus: "verified_demo", origin: "Phan Thi\u1EBFt (DEMO)" },
  { id: "p-onlin-laundry", nameVi: "N\u01B0\u1EDBc gi\u1EB7t x\u1EA3 l\u01B0u h\u01B0\u01A1ng ONLIN (DEMO)", nameEn: "ONLIN Laundry Detergent (DEMO)", cat: "cham-soc-gia-dinh", brand: "br-onlin", sup: "sup-05", glyph: "homecare", accent: "#0E7490", spec: "D\xF9ng cho c\u1EA3 gi\u1EB7t m\xE1y c\u1EEDa tr\u01B0\u1EDBc/tr\xEAn", unit: "l", v1: { label: "T\xFAi 2L", qty: 2, price: 98e3, stock: 84 }, v2: { label: "Can 3.6L", qty: 3.6, price: 162e3, stock: 46 }, featured: true, passportStatus: "verified_demo", origin: "B\xECnh D\u01B0\u01A1ng (DEMO)" },
  { id: "p-onlin-dish", nameVi: "N\u01B0\u1EDBc r\u1EEDa ch\xE9n s\u1EA3 chanh ONLIN (DEMO)", nameEn: "ONLIN Lemongrass Dishwash (DEMO)", cat: "cham-soc-gia-dinh", brand: "br-onlin", sup: "sup-05", glyph: "homecare", accent: "#15803D", spec: "D\u1ECBu tay, s\u1EA1ch d\u1EA7u m\u1EE1 nhanh", unit: "l", v1: { label: "Chai 750ml", qty: 0.75, price: 34e3, stock: 140 }, v2: { label: "Can 3.2L", qty: 3.2, price: 118e3, stock: 51 }, passportStatus: "supplied_unverified", origin: "B\xECnh D\u01B0\u01A1ng (DEMO)" },
  { id: "p-onlin-floor", nameVi: "N\u01B0\u1EDBc lau s\xE0n tinh d\u1EA7u qu\u1EBF ONLIN (DEMO)", nameEn: "ONLIN Cinnamon Floor Cleaner (DEMO)", cat: "cham-soc-gia-dinh", brand: "br-onlin", sup: "sup-05", glyph: "homecare", accent: "#0369A1", spec: "Kh\xF4 nhanh, h\u01B0\u01A1ng \u1EA5m d\u1ECBu", unit: "l", v1: { label: "Chai 1L", qty: 1, price: 39e3, stock: 98 }, v2: { label: "Can 3.8L", qty: 3.8, price: 119e3, stock: 33 }, passportStatus: "supplied_unverified", origin: "B\xECnh D\u01B0\u01A1ng (DEMO)" },
  { id: "p-neno-tissue", nameVi: "Kh\u0103n gi\u1EA5y r\xFAt NENO 3 l\u1EDBp (DEMO)", nameEn: "NENO 3-Ply Facial Tissue (DEMO)", cat: "cham-soc-gia-dinh", brand: "br-neno", sup: "sup-05", glyph: "homecare", accent: "#1E3A8A", spec: "B\u1ED9t gi\u1EA5y nguy\xEAn sinh m\u1EC1m dai", unit: "goi", v1: { label: "L\u1ED1c 4 g\xF3i", qty: 4, price: 49e3, stock: 155 }, v2: { label: "Th\xF9ng 16 g\xF3i", qty: 16, price: 185e3, stock: 29 }, passportStatus: "verified_demo", origin: "Long An (DEMO)" },
  { id: "p-yoro-wash", nameVi: "S\u1EEFa t\u1EAFm th\u1EA3o m\u1ED9c YORO (DEMO)", nameEn: "YORO Herbal Body Wash (DEMO)", cat: "cham-soc-ca-nhan", brand: "br-yoro", sup: "sup-05", glyph: "personal", accent: "#BE123C", spec: "Kh\xF4ng kh\xF4 da, h\u01B0\u01A1ng nh\u1EB9 nh\xE0ng", unit: "l", v1: { label: "Chai 500ml", qty: 0.5, price: 79e3, stock: 81 }, v2: { label: "Chai 1L", qty: 1, price: 139e3, stock: 38 }, featured: true, passportStatus: "supplied_unverified", origin: "TP.HCM (DEMO)" },
  { id: "p-yoro-shampoo", nameVi: "D\u1EA7u g\u1ED9i b\u01B0\u1EDFi & b\u1ED3 k\u1EBFt YORO (DEMO)", nameEn: "YORO Pomelo Shampoo (DEMO)", cat: "cham-soc-ca-nhan", brand: "br-yoro", sup: "sup-05", glyph: "personal", accent: "#9F1239", spec: "Ch\u0103m s\xF3c da \u0111\u1EA7u h\xE0ng ng\xE0y", unit: "l", v1: { label: "Chai 450ml", qty: 0.45, price: 86e3, stock: 69 }, v2: { label: "Chai 900ml", qty: 0.9, price: 158e3, stock: 25 }, passportStatus: "supplied_unverified", origin: "TP.HCM (DEMO)" },
  { id: "p-dento-paste", nameVi: "Kem \u0111\xE1nh r\u0103ng b\u1EA1c h\xE0 DENTO (DEMO)", nameEn: "DENTO Mint Toothpaste (DEMO)", cat: "cham-soc-ca-nhan", brand: "br-dento", sup: "sup-05", glyph: "personal", accent: "#1D4ED8", spec: "B\u1EA3o v\u1EC7 men r\u0103ng h\xE0ng ng\xE0y", unit: "hop", v1: { label: "Tu\xFDp 180g", qty: 1, price: 32e3, stock: 190 }, v2: { label: "B\u1ED9 3 tu\xFDp", qty: 3, price: 89e3, stock: 72 }, passportStatus: "verified_demo", origin: "\u0110\u1ED3ng Nai (DEMO)" },
  { id: "p-dento-brush", nameVi: "B\xE0n ch\u1EA3i l\xF4ng m\u1EC1m DENTO (DEMO)", nameEn: "DENTO Soft Toothbrush (DEMO)", cat: "cham-soc-ca-nhan", brand: "br-dento", sup: "sup-05", glyph: "personal", accent: "#2563EB", spec: "\u0110\u1EA7u b\xE0n ch\u1EA3i m\u1EA3nh, d\u1ECBu n\u01B0\u1EDBu", unit: "goi", v1: { label: "V\u1EC9 2 c\xE2y", qty: 2, price: 29e3, stock: 145 }, v2: { label: "L\u1ED1c 6 c\xE2y", qty: 6, price: 79e3, stock: 58 }, passportStatus: "unavailable", origin: "Ch\u1EDD c\u1EADp nh\u1EADt" },
  { id: "p-ocop-honey", nameVi: "M\u1EADt ong hoa c\xE0 ph\xEA nguy\xEAn ch\u1EA5t (DEMO)", nameEn: "Coffee Blossom Honey (DEMO)", cat: "ocop-vung-trong", brand: "br-ocop", sup: "sup-06", glyph: "ocop", accent: "#B45309", spec: "Thu ho\u1EA1ch theo m\xF9a T\xE2y Nguy\xEAn", unit: "l", v1: { label: "Chai 350ml", qty: 0.35, price: 95e3, stock: 52 }, v2: { label: "Chai 700ml", qty: 0.7, price: 178e3, stock: 21 }, passportStatus: "supplied_unverified", origin: "Gia Lai (DEMO)" },
  { id: "p-ocop-tea", nameVi: "Tr\xE0 xanh h\u1EEFu c\u01A1 \u0111\u1ED3i cao (DEMO)", nameEn: "Highland Green Tea (DEMO)", cat: "ocop-vung-trong", brand: "br-ocop", sup: "sup-06", glyph: "ocop", accent: "#166534", spec: "H\u0169 thi\u1EBFc b\u1EA3o qu\u1EA3n h\u01B0\u01A1ng th\u01A1m", unit: "hop", v1: { label: "H\u1ED9p 150g", qty: 1, price: 78e3, stock: 64 }, v2: { label: "C\u1EB7p 2 h\u1ED9p", qty: 2, price: 149e3, stock: 30 }, passportStatus: "verified_demo", origin: "Th\xE1i Nguy\xEAn (DEMO)" },
  { id: "p-ocop-pepper", nameVi: "Ti\xEAu \u0111en s\u1ECD nguy\xEAn h\u1EA1t (DEMO)", nameEn: "Whole Black Peppercorns (DEMO)", cat: "ocop-vung-trong", brand: "br-ocop", sup: "sup-06", glyph: "ocop", accent: "#3F3F46", spec: "H\u1EA1t ch\u1EAFc, th\u01A1m n\u1ED3ng t\u1EF1 nhi\xEAn", unit: "kg", v1: { label: "H\u0169 150g", qty: 0.15, price: 45e3, stock: 74 }, v2: { label: "T\xFAi 500g", qty: 0.5, price: 129e3, stock: 32 }, passportStatus: "supplied_unverified", origin: "Ch\u01B0 S\xEA (DEMO)" },
  { id: "p-ocop-cashew", nameVi: "H\u1EA1t \u0111i\u1EC1u rang mu\u1ED1i v\u1ECF l\u1EE5a (DEMO)", nameEn: "Roasted Cashew Nuts (DEMO)", cat: "ocop-vung-trong", brand: "br-ocop", sup: "sup-06", glyph: "ocop", accent: "#92400E", spec: "Gi\xF2n th\u01A1m, \xEDt mu\u1ED1i", unit: "kg", v1: { label: "H\u0169 250g", qty: 0.25, price: 79e3, stock: 61 }, v2: { label: "H\u0169 500g", qty: 0.5, price: 149e3, stock: 29 }, passportStatus: "verified_demo", origin: "B\xECnh Ph\u01B0\u1EDBc (DEMO)" },
  { id: "p-combo-family", nameVi: "Combo B\u1EBFp Gia \u0110\xECnh 4 Ng\u01B0\u1EDDi (DEMO)", nameEn: "Family Pantry Bundle (DEMO)", cat: "combo-thiet-yeu", brand: "br-orya", sup: "sup-01", glyph: "combo", accent: "#0A1D4F", spec: "G\u1EA1o 5kg + S\u1EEFa 4L + \u0110\u01B0\u1EDDng 1kg + N\u01B0\u1EDBc r\u1EEDa ch\xE9n", unit: "combo", v1: { label: "B\u1ED9 c\u01A1 b\u1EA3n", qty: 1, price: 345e3, stock: 35 }, v2: { label: "B\u1ED9 th\xE1ng (x2 g\u1EA1o)", qty: 1, price: 479e3, stock: 20 }, featured: true, isCombo: true, passportStatus: "verified_demo", origin: "\u0110\xF3ng g\xF3i HUB-HCM-01 (DEMO)" },
  { id: "p-combo-office", nameVi: "Combo Pantry V\u0103n Ph\xF2ng (DEMO)", nameEn: "Office Pantry Bundle (DEMO)", cat: "combo-thiet-yeu", brand: "br-830", sup: "sup-02", glyph: "combo", accent: "#174A91", spec: "830 Cafe + Kh\u0103n gi\u1EA5y NENO + \u0110\u01B0\u1EDDng SUVI", unit: "combo", v1: { label: "10-15 ng\u01B0\u1EDDi", qty: 1, price: 239e3, stock: 28 }, v2: { label: "25-40 ng\u01B0\u1EDDi", qty: 1, price: 459e3, stock: 16 }, isCombo: true, passportStatus: "verified_demo", origin: "\u0110\xF3ng g\xF3i HUB-HCM-01 (DEMO)" },
  { id: "p-combo-room", nameVi: "Combo Khu Tr\u1ECD Ti\u1EBFt Ki\u1EC7m (DEMO)", nameEn: "Shared Room Essentials (DEMO)", cat: "combo-thiet-yeu", brand: "br-neno", sup: "sup-05", glyph: "combo", accent: "#168744", spec: "G\u1EA1o 5kg + Gi\u1EB7t x\u1EA3 2L + DENTO + Kh\u0103n gi\u1EA5y", unit: "combo", v1: { label: "G\xF3i ti\xEAu chu\u1EA9n", qty: 1, price: 289e3, stock: 40 }, v2: { label: "G\xF3i th\xEAm c\xE0 ph\xEA", qty: 1, price: 349e3, stock: 22 }, isCombo: true, passportStatus: "supplied_unverified", origin: "\u0110\xF3ng g\xF3i HUB-HCM-01 (DEMO)" },
  { id: "p-deal-hist-1k", nameVi: "M\u1EABu chi\u1EBFn d\u1ECBch d\xF9ng th\u1EED 1K/9K/19K (CH\u01AFA K\xCDCH HO\u1EA0T)", nameEn: "Historical 1K/9K/19K Campaign Draft", cat: "combo-thiet-yeu", brand: "br-neno", sup: "sup-05", glyph: "combo", accent: "#64748B", spec: "Ch\u1EC9 l\u01B0u h\u1ED3 s\u01A1 tham kh\u1EA3o \u2014 kh\xF4ng b\xE1n th\u1EADt", unit: "goi", v1: { label: "G\xF3i m\u1EABu nghi\xEAn c\u1EE9u", qty: 1, price: 19e3, stock: 0 }, v2: { label: "G\xF3i kh\u1EA3o s\xE1t", qty: 1, price: 9e3, stock: 0 }, isCombo: true, histLabel: "HISTORICAL \u2014 CH\u01AFA ACTIVE", passportStatus: "unavailable", origin: "D\u1EEF li\u1EC7u h\u1ED3 s\u01A1" }
];
var SEED_PRODUCTS = RAW_PRODUCTS.map((r, idx) => ({
  id: r.id,
  slug: r.id.replace("p-", ""),
  nameVi: r.nameVi,
  nameEn: r.nameEn,
  categorySlug: r.cat,
  brandId: r.brand,
  supplierId: r.sup,
  specSummary: r.spec,
  descriptionVi: `${r.nameVi} \u2014 ${r.spec}. D\u1EEF li\u1EC7u s\u1EA3n ph\u1EA9m ph\u1EE5c v\u1EE5 tr\u1EA3i nghi\u1EC7m PREVIEW DEMO c\u1EE7a h\u1EC7 \u0111i\u1EC1u h\xE0nh ti\xEAu d\xF9ng NEXA LIFE. Th\xF4ng tin ngu\u1ED3n g\u1ED1c v\xE0 ch\u1EE9ng nh\u1EADn th\u1EF1c t\u1EBF s\u1EBD \u0111\u01B0\u1EE3c c\u1EADp nh\u1EADt sau khi ho\xE0n t\u1EA5t th\u1EA9m \u0111\u1ECBnh nh\xE0 cung c\u1EA5p.`,
  descriptionEn: `${r.nameEn} \u2014 ${r.spec}. Synthetic preview item for the NEXA LIFE S2B2C platform.`,
  benefits: [
    "Hi\u1EC3n th\u1ECB gi\xE1 theo \u0111\u01A1n v\u1ECB chu\u1EA9n \u0111\u1EC3 d\u1EC5 so s\xE1nh",
    "Ki\u1EC3m tra t\u1ED3n kho v\xE0 t\u1ED5ng ti\u1EC1n tr\u1EF1c ti\u1EBFp t\u1EEB m\xE1y ch\u1EE7",
    "L\u01B0u tr\u1EEF l\u1ECBch s\u1EED l\xF4 h\xE0ng trong Product Passport"
  ],
  ingredients: "Th\xF4ng tin th\xE0nh ph\u1EA7n chi ti\u1EBFt s\u1EBD hi\u1EC3n th\u1ECB t\u1EEB h\u1ED3 s\u01A1 nh\xE0 cung c\u1EA5p \u0111\xE3 x\xE1c minh (hi\u1EC7n l\xE0 d\u1EEF li\u1EC7u DEMO).",
  accentColor: r.accent,
  glyphType: r.glyph,
  isCombo: r.isCombo,
  isFeatured: r.featured,
  isDemo: true,
  historicalCampaignLabel: r.histLabel,
  skus: [
    {
      id: `${r.id}-v1`,
      skuCode: `NX-${String(idx * 2 + 1).padStart(3, "0")}`,
      productId: r.id,
      label: r.v1.label,
      priceVnd: r.v1.price,
      unitType: r.unit,
      unitQuantity: r.v1.qty,
      stockQty: r.v1.stock,
      reservedQty: 0,
      weightGrams: 1e3,
      costVnd: Math.round(r.v1.price * 0.72)
    },
    {
      id: `${r.id}-v2`,
      skuCode: `NX-${String(idx * 2 + 2).padStart(3, "0")}`,
      productId: r.id,
      label: r.v2.label,
      priceVnd: r.v2.price,
      unitType: r.unit,
      unitQuantity: r.v2.qty,
      stockQty: r.v2.stock,
      reservedQty: 0,
      weightGrams: 2e3,
      costVnd: Math.round(r.v2.price * 0.7)
    }
  ],
  passport: {
    verificationStatus: r.passportStatus,
    originRegion: r.origin,
    lotCode: r.passportStatus === "unavailable" ? "Ch\u01B0a c\xF3 l\xF4 x\xE1c minh" : `DEMO-LOT-2612-${String(idx + 1).padStart(2, "0")}`,
    shelfLife: r.cat === "sua-dinh-duong" ? "6\u201312 th\xE1ng k\u1EC3 t\u1EEB NSX (m\u1EABu)" : "12 th\xE1ng n\u01A1i kh\xF4 tho\xE1ng (m\u1EABu)",
    storageGuide: "B\u1EA3o qu\u1EA3n n\u01A1i kh\xF4 r\xE1o, tr\xE1nh \xE1nh n\u1EAFng tr\u1EF1c ti\u1EBFp v\xE0 \u0111\u1ED9 \u1EA9m cao.",
    usageGuide: "Xem h\u01B0\u1EDBng d\u1EABn tr\xEAn bao b\xEC ch\xEDnh th\u1EE9c tr\u01B0\u1EDBc khi s\u1EED d\u1EE5ng.",
    certifications: r.passportStatus === "verified_demo" ? ["H\u1ED3 s\u01A1 th\u1EED nghi\u1EC7m DEMO \u2014 kh\xF4ng ph\u1EA3i ch\u1EE9ng nh\u1EADn th\u1EADt"] : [],
    returnPolicy: "H\u1ED7 tr\u1EE3 y\xEAu c\u1EA7u \u0111\u1ED5i/tr\u1EA3 minh b\u1EA1ch trong v\xF2ng 7 ng\xE0y \u0111\u1ED1i v\u1EDBi l\u1ED7i quy c\xE1ch (theo ch\xEDnh s\xE1ch khi k\xEDch ho\u1EA1t).",
    lastUpdatedAt: "2026-12-28T09:00:00Z",
    revision: 1
  }
}));
var SEED_COMBOS = [
  { id: "cmb-family-basic", slug: "gia-dinh-co-ban", titleVi: "Gia \u0111\xECnh 3\u20134 ng\u01B0\u1EDDi (Tu\u1EA7n)", titleEn: "Family Essentials (Weekly)", audience: "family", descriptionVi: "G\u1EA1o th\u01A1m, s\u1EEFa t\u01B0\u01A1i, \u0111\u01B0\u1EDDng m\xEDa v\xE0 n\u01B0\u1EDBc r\u1EEDa ch\xE9n cho nhu c\u1EA7u b\u1EBFp h\xE0ng tu\u1EA7n.", status: "DEMO_ACTIVE", note: "Gi\xE1 minh h\u1ECDa t\u1EEB pricebook DEMO", productIds: ["p-orya-st25", "p-cora-uht", "p-suvi-white", "p-onlin-dish"], bundlePriceVnd: 353e3, peopleCount: 4 },
  { id: "cmb-office-pantry", slug: "van-phong-nho", titleVi: "V\u0103n ph\xF2ng 10\u201320 ng\u01B0\u1EDDi", titleEn: "Small Office Pantry", audience: "office", descriptionVi: "C\xE0 ph\xEA h\xF2a tan, c\xE0 ph\xEA phin, kh\u0103n gi\u1EA5y r\xFAt v\xE0 \u0111\u01B0\u1EDDng m\xEDa pha ch\u1EBF.", status: "DEMO_ACTIVE", note: "Ph\xF9 h\u1EE3p m\xF4 h\xECnh V\u0103n ph\xF2ng 0 \u0111\u1ED3ng (ch\u01B0a bao g\u1ED3m t\xE0i tr\u1EE3)", productIds: ["p-830-instant", "p-roar-phin", "p-neno-tissue", "p-suvi-white"], bundlePriceVnd: 208e3, peopleCount: 15 },
  { id: "cmb-room-student", slug: "khu-tro-tiet-kiem", titleVi: "Khu tr\u1ECD 2\u20133 b\u1EA1n", titleEn: "Shared Room Pack", audience: "student_room", descriptionVi: "\u0110\u1ED3 d\xF9ng thi\u1EBFt y\u1EBFu g\u1ECDn nh\u1EB9, t\u1ED1i \u01B0u gi\xE1 theo \u0111\u01A1n v\u1ECB.", status: "DEMO_ACTIVE", note: "Kh\xF4ng \xE9p mua th\xEAm, ch\u1EC9nh s\u1EEDa t\u1EF1 do", productIds: ["p-orya-jasmine", "p-onlin-laundry", "p-dento-paste", "p-neno-tissue"], bundlePriceVnd: 291e3, peopleCount: 2 },
  { id: "cmb-personal-daily", slug: "ca-nhan-toi-gian", titleVi: "C\xE1 nh\xE2n t\u1ED1i gi\u1EA3n", titleEn: "Minimal Personal Care", audience: "personal", descriptionVi: "Ch\u0103m s\xF3c bu\u1ED5i s\xE1ng g\u1ECDn nh\u1EB9 v\u1EDBi c\xE0 ph\xEA, s\u1EEFa h\u1EA1t, s\u1EEFa t\u1EAFm v\xE0 kem \u0111\xE1nh r\u0103ng.", status: "DEMO_ACTIVE", note: "T\xF9y ch\u1EC9nh t\u1EA7n su\u1EA5t nh\u1EAFc mua l\u1EA1i (opt-in)", productIds: ["p-830-black", "p-cora-nut", "p-yoro-wash", "p-dento-paste"], bundlePriceVnd: 212e3, peopleCount: 1 },
  { id: "cmb-breakfast", slug: "bua-sang-nhanh", titleVi: "B\u1EEFa s\xE1ng l\xE0nh m\u1EA1nh", titleEn: "Quick Healthy Breakfast", audience: "family", descriptionVi: "Y\u1EBFn m\u1EA1ch, s\u1EEFa h\u1EA1t v\xE0 m\u1EADt ong hoa c\xE0 ph\xEA.", status: "DEMO_ACTIVE", note: "G\u1EE3i \xFD theo nhu c\u1EA7u dinh d\u01B0\u1EE1ng c\u01A1 b\u1EA3n", productIds: ["p-orya-oats", "p-cora-nut", "p-ocop-honey"], bundlePriceVnd: 192e3, peopleCount: 2 },
  { id: "cmb-home-clean", slug: "ve-sinh-nha-cua", titleVi: "V\u1EC7 sinh nh\xE0 s\u1EA1ch tho\xE1ng", titleEn: "Home Cleaning Trio", audience: "family", descriptionVi: "N\u01B0\u1EDBc gi\u1EB7t x\u1EA3, n\u01B0\u1EDBc r\u1EEDa ch\xE9n v\xE0 lau s\xE0n tinh d\u1EA7u qu\u1EBF.", status: "DEMO_ACTIVE", note: "So s\xE1nh tr\u1EF1c ti\u1EBFp \u0111/l\xEDt tr\u01B0\u1EDBc khi ch\u1ED1t", productIds: ["p-onlin-laundry", "p-onlin-dish", "p-onlin-floor"], bundlePriceVnd: 171e3, peopleCount: 4 },
  { id: "cmb-ocop-gift", slug: "qua-vung-trong", titleVi: "\u0110\u1EB7c s\u1EA3n v\xF9ng tr\u1ED3ng m\u1EABu", titleEn: "Origin Gift Set (Demo)", audience: "personal", descriptionVi: "Tr\xE0 xanh h\u1EEFu c\u01A1, h\u1EA1t \u0111i\u1EC1u rang mu\u1ED1i v\xE0 m\u1EADt ong.", status: "DEMO_ACTIVE", note: "Truy xu\u1EA5t v\xF9ng tr\u1ED3ng m\u1EABu Product Passport", productIds: ["p-ocop-tea", "p-ocop-cashew", "p-ocop-honey"], bundlePriceVnd: 252e3, peopleCount: 1 },
  { id: "cmb-hist-1k", slug: "mau-1k-9k-19k", titleVi: "Chi\u1EBFn d\u1ECBch 1K / 9K / 19K (H\u1ED3 s\u01A1)", titleEn: "Historical 1K/9K/19K Draft", audience: "historical_draft", descriptionVi: "\xDD t\u01B0\u1EDFng d\xF9ng th\u1EED trong t\xE0i li\u1EC7u l\u1ECBch s\u1EED \u2014 hi\u1EC7n \u1EDF tr\u1EA1ng th\xE1i nh\xE1p CH\u01AFA K\xCDCH HO\u1EA0T.", status: "DRAFT_INACTIVE", note: "Kh\xF4ng hi\u1EC3n th\u1ECB gi\xE1 khuy\u1EBFn m\xE3i kh\xF4ng c\xF3 c\u0103n c\u1EE9", productIds: ["p-deal-hist-1k"], bundlePriceVnd: 19e3, peopleCount: 1 }
];
var SEED_VOUCHERS = [
  { code: "NEXADEMO20K", titleVi: "Gi\u1EA3m 20.000\u0111 cho \u0111\u01A1n m\u1EABu t\u1EEB 250.000\u0111", minSubtotalVnd: 25e4, discountVnd: 2e4, isDemo: true, activeInDemo: true },
  { code: "GIADINH40K", titleVi: "Gi\u1EA3m 40.000\u0111 cho \u0111\u01A1n combo t\u1EEB 450.000\u0111", minSubtotalVnd: 45e4, discountVnd: 4e4, isDemo: true, activeInDemo: true }
];
function makeSeedPrefs(overrides) {
  const updatedAt = overrides?.updatedAt || "2026-12-20T08:00:00Z";
  return {
    channels: {
      inApp: overrides?.inApp ?? true,
      email: overrides?.email ?? false,
      zaloOa: overrides?.zaloOa ?? false
    },
    topics: {
      welcome: true,
      orderUpdates: true,
      personalizedOffers: overrides?.offers ?? false,
      reorderReminders: overrides?.reorder ?? false,
      rewardsUpdates: overrides?.rewards ?? false,
      communityUpdates: overrides?.community ?? false
    },
    maxMessagesPerWeek: overrides?.cap ?? 3,
    unsubscribedAll: false,
    zaloOaConsentAt: overrides?.zaloOa ? updatedAt : void 0,
    policyVersion: "CONNECT-CONSENT-1.0",
    updatedAt
  };
}
var SEED_USERS = [
  {
    id: "usr-customer-a",
    nexaId: "NX-26A001",
    name: "Nguy\u1EC5n Minh An (DEMO)",
    email: "khach.a@demo.nexalife.local",
    phone: "0900 000 101",
    roles: ["customer"],
    activeRole: "customer",
    isDemo: true,
    isVerified: true,
    city: "TP.HCM",
    district: "B\xECnh Th\u1EA1nh",
    primaryNeed: "family",
    preferredCategories: ["gao-ngu-coc", "sua-dinh-duong", "cham-soc-gia-dinh"],
    onboardingCompleted: true,
    lastLoginMethod: "demo_persona",
    linkedIdentities: [
      { id: "li-a1", provider: "email_otp", verifiedLabel: "khach.a@demo.nexalife.local (DEMO)", status: "DEMO_ONLY", linkedAt: "2026-11-12T08:00:00Z" }
    ],
    referralCode: "AN-DEMO01",
    consents: { marketing: false, referralAttribution: true, analytics: true, locationSharing: false, reorderReminders: true, updatedAt: "2026-12-20T08:00:00Z" },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: true, zaloOa: false, reorder: true, rewards: true, cap: 3 }),
    createdAt: "2026-11-12T08:00:00Z"
  },
  {
    id: "usr-customer-b",
    nexaId: "NX-26A002",
    name: "Tr\u1EA7n Thu H\xE0 (DEMO)",
    email: "khach.b@demo.nexalife.local",
    phone: "0900 000 102",
    roles: ["customer", "creator"],
    activeRole: "customer",
    isDemo: true,
    isVerified: true,
    city: "TP.HCM",
    district: "Qu\u1EADn 3",
    primaryNeed: "personal",
    preferredCategories: ["ca-phe-do-uong", "ocop-vung-trong"],
    onboardingCompleted: false,
    lastLoginMethod: "demo_persona",
    linkedIdentities: [],
    referralCode: "HA-DEMO02",
    referredByUserId: "usr-customer-a",
    consents: { marketing: false, referralAttribution: true, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: "2026-12-19T08:00:00Z" },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, community: true, cap: 2, updatedAt: "2026-12-19T08:00:00Z" }),
    createdAt: "2026-11-18T08:00:00Z"
  },
  {
    id: "usr-shop-01",
    nexaId: "NX-26A003",
    name: "C\xF4 Ba \u2014 T\u1EA1p h\xF3a B\xECnh Minh (DEMO)",
    email: "shop.01@demo.nexalife.local",
    phone: "0900 000 201",
    roles: ["customer", "nexa_shop"],
    activeRole: "nexa_shop",
    isDemo: true,
    isVerified: true,
    city: "TP.HCM",
    district: "B\xECnh Th\u1EA1nh",
    primaryNeed: "family",
    onboardingCompleted: true,
    lastLoginMethod: "demo_persona",
    linkedIdentities: [],
    referralCode: "SHOP01",
    consents: { marketing: false, referralAttribution: true, analytics: true, locationSharing: true, reorderReminders: false, updatedAt: "2026-12-10T08:00:00Z" },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 3, updatedAt: "2026-12-10T08:00:00Z" }),
    createdAt: "2026-10-05T08:00:00Z"
  },
  {
    id: "usr-supplier-01",
    nexaId: "NX-26A004",
    name: "\u0110\u1EA1i di\u1EC7n Nh\xE0 m\xE1y Mekong (DEMO)",
    email: "supplier.01@demo.nexalife.local",
    phone: "0900 000 301",
    roles: ["supplier"],
    activeRole: "supplier",
    isDemo: true,
    isVerified: true,
    city: "C\u1EA7n Th\u01A1",
    district: "Ninh Ki\u1EC1u",
    onboardingCompleted: true,
    lastLoginMethod: "demo_persona",
    linkedIdentities: [],
    referralCode: "SUP01",
    consents: { marketing: false, referralAttribution: false, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: "2026-12-01T08:00:00Z" },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 2, updatedAt: "2026-12-01T08:00:00Z" }),
    createdAt: "2026-09-20T08:00:00Z"
  },
  {
    id: "usr-warehouse-01",
    nexaId: "NX-26A005",
    name: "\u0110i\u1EC1u ph\u1ED1i Kho HUB-HCM-01 (DEMO)",
    email: "warehouse.01@demo.nexalife.local",
    phone: "0900 000 401",
    roles: ["warehouse"],
    activeRole: "warehouse",
    isDemo: true,
    isVerified: true,
    city: "TP.HCM",
    district: "Th\u1EE7 \u0110\u1EE9c",
    onboardingCompleted: true,
    lastLoginMethod: "demo_persona",
    linkedIdentities: [],
    referralCode: "WH01",
    consents: { marketing: false, referralAttribution: false, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: "2026-12-01T08:00:00Z" },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 2, updatedAt: "2026-12-01T08:00:00Z" }),
    createdAt: "2026-09-21T08:00:00Z"
  },
  {
    id: "usr-owner-preview",
    nexaId: "NX-OWNER1",
    name: "TIM \u2014 Owner Preview Persona (DEMO)",
    email: "taminhnghia.com@gmail.com",
    phone: "\u1EA8n trong b\u1EA3n preview",
    roles: ["superadmin", "admin", "finance", "compliance", "catalog_manager", "community_manager", "support"],
    activeRole: "superadmin",
    isDemo: true,
    isVerified: false,
    isOwnerBootstrap: true,
    ownerVerificationStatus: "PENDING_SERVER_AUTH_VERIFICATION",
    city: "TP.HCM",
    district: "Qu\u1EADn 1",
    onboardingCompleted: true,
    lastLoginMethod: "demo_persona",
    linkedIdentities: [],
    referralCode: "NEXA-OWNER",
    consents: { marketing: false, referralAttribution: false, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: "2026-12-28T08:00:00Z" },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 5, updatedAt: "2026-12-28T08:00:00Z" }),
    createdAt: "2026-09-01T08:00:00Z"
  },
  {
    id: "usr-finance-01",
    nexaId: "NX-26A007",
    name: "Ki\u1EC3m so\xE1t T\xE0i ch\xEDnh Checker (DEMO)",
    email: "finance.checker@demo.nexalife.local",
    phone: "0900 000 501",
    roles: ["finance", "compliance"],
    activeRole: "finance",
    isDemo: true,
    isVerified: true,
    city: "TP.HCM",
    district: "Qu\u1EADn 1",
    onboardingCompleted: true,
    lastLoginMethod: "demo_persona",
    linkedIdentities: [],
    referralCode: "FIN01",
    consents: { marketing: false, referralAttribution: false, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: "2026-12-01T08:00:00Z" },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 2, updatedAt: "2026-12-01T08:00:00Z" }),
    createdAt: "2026-09-22T08:00:00Z"
  }
];
var SEED_SHOPS = [
  { id: "sh-01", slug: "tap-hoa-binh-minh-demo", ownerUserId: "usr-shop-01", name: "T\u1EA1p h\xF3a B\xECnh Minh (DEMO)", shopType: "grocery", district: "B\xECnh Th\u1EA1nh", city: "TP.HCM", ward: "Ph\u01B0\u1EDDng 14", lat: 10.8035, lng: 106.7012, addressLabel: "124 \u0111\u01B0\u1EDDng m\u1EABu N\u01A1 Trang Long, B\xECnh Th\u1EA1nh (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)", status: "APPROVED_DEMO", categories: ["gao-ngu-coc", "sua-dinh-duong", "gia-vi-duong", "cham-soc-gia-dinh"], featuredProductIds: ["p-orya-st25", "p-cora-uht", "p-onlin-laundry"], phoneMask: "0900 *** 201", openingHours: "06:30 \u2013 21:30", ordersCountDemo: 42, returningRatePctDemo: 58, createdAt: "2026-10-12T08:00:00Z", isDemo: true },
  { id: "sh-02", slug: "van-phong-an-phu-demo", ownerUserId: "usr-customer-b", name: "V\u0103n ph\xF2ng 0\u0111 An Ph\xFA (DEMO)", shopType: "office", district: "Th\u1EE7 \u0110\u1EE9c", city: "TP.HCM", ward: "An Ph\xFA", lat: 10.7991, lng: 106.7438, addressLabel: "Khu v\u0103n ph\xF2ng m\u1EABu An Ph\xFA, Th\u1EE7 \u0110\u1EE9c (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)", status: "APPROVED_DEMO", categories: ["ca-phe-do-uong", "combo-thiet-yeu"], featuredProductIds: ["p-830-instant", "p-combo-office"], phoneMask: "0900 *** 202", openingHours: "08:00 \u2013 18:00", ordersCountDemo: 19, returningRatePctDemo: 63, createdAt: "2026-11-01T08:00:00Z", isDemo: true },
  { id: "sh-03", slug: "gian-hang-xanh-q3-demo", ownerUserId: "usr-customer-a", name: "G\xF3c Xanh Qu\u1EADn 3 (DEMO)", shopType: "community", district: "Qu\u1EADn 3", city: "TP.HCM", ward: "Ph\u01B0\u1EDDng 7", lat: 10.7812, lng: 106.6884, addressLabel: "\u0110i\u1EC3m c\u1ED9ng \u0111\u1ED3ng m\u1EABu Qu\u1EADn 3 (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)", status: "APPROVED_DEMO", categories: ["ocop-vung-trong", "cham-soc-ca-nhan"], featuredProductIds: ["p-ocop-honey", "p-ocop-tea", "p-yoro-wash"], phoneMask: "0900 *** 203", openingHours: "08:00 \u2013 20:00", ordersCountDemo: 27, returningRatePctDemo: 44, createdAt: "2026-11-09T08:00:00Z", isDemo: true },
  { id: "sh-04", slug: "tap-hoa-co-tu-draft", ownerUserId: "usr-customer-a", name: "T\u1EA1p h\xF3a C\xF4 T\u01B0 (B\u1EA3n nh\xE1p)", shopType: "grocery", district: "G\xF2 V\u1EA5p", city: "TP.HCM", ward: "Ph\u01B0\u1EDDng 5", lat: 10.8312, lng: 106.6812, addressLabel: "\u0110ang ch\u1EDD duy\u1EC7t \u0111\u1ECBa ch\u1EC9 (DEMO)", status: "PENDING_REVIEW", categories: ["gao-ngu-coc", "gia-vi-duong"], featuredProductIds: ["p-orya-jasmine"], phoneMask: "0900 *** 204", ordersCountDemo: 0, returningRatePctDemo: null, createdAt: "2026-12-26T08:00:00Z", isDemo: true },
  { id: "sh-05", slug: "nexa-shop-phu-nhuan-demo", ownerUserId: "usr-shop-01", name: "\u0110i\u1EC3m ti\u1EC7n l\u1EE3i Ph\xFA Nhu\u1EADn (DEMO)", shopType: "grocery", district: "Ph\xFA Nhu\u1EADn", city: "TP.HCM", ward: "Ph\u01B0\u1EDDng 9", lat: 10.7995, lng: 106.6789, addressLabel: "\u0110i\u1EC3m m\u1EABu \u0111\u01B0\u1EDDng Ho\xE0ng V\u0103n Th\u1EE5 (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)", status: "APPROVED_DEMO", categories: ["sua-dinh-duong", "ca-phe-do-uong"], featuredProductIds: ["p-cora-kids", "p-roar-phin"], phoneMask: "0900 *** 205", openingHours: "07:00 \u2013 22:00", ordersCountDemo: 31, returningRatePctDemo: 52, createdAt: "2026-11-15T08:00:00Z", isDemo: true }
];
var SEED_PARTNER_APPS = [
  { id: "pa-01", applicantUserId: "usr-customer-a", applicantName: "T\u1EA1p h\xF3a C\xF4 T\u01B0 (DEMO)", partnerType: "nexa_shop_grocery", organizationName: "T\u1EA1p h\xF3a C\xF4 T\u01B0", district: "G\xF2 V\u1EA5p", city: "TP.HCM", note: "C\xF3 m\u1EB7t b\u1EB1ng gia \u0111\xECnh, mu\u1ED1n \u0111\u1EB7t QR th\u1EED nghi\u1EC7m.", consentGiven: true, status: "PENDING_REVIEW", createdAt: "2026-12-26T09:00:00Z" },
  { id: "pa-02", applicantUserId: "usr-customer-b", applicantName: "Tr\u1EA7n Thu H\xE0 (DEMO)", partnerType: "creator_ctv", organizationName: "B\u1EBFp Nh\xE0 H\xE0", district: "Qu\u1EADn 3", city: "TP.HCM", note: "Chia s\u1EBB c\xF4ng th\u1EE9c n\u1EA5u \u0103n v\xE0 tr\u1EA3i nghi\u1EC7m s\u1EA3n ph\u1EA9m thi\u1EBFt y\u1EBFu.", consentGiven: true, status: "PENDING_REVIEW", createdAt: "2026-12-27T11:30:00Z" },
  { id: "pa-03", applicantUserId: "usr-supplier-01", applicantName: "HTX Tr\xE0 Xanh L\xE2m \u0110\u1ED3ng (DEMO)", partnerType: "supplier", organizationName: "HTX Tr\xE0 Xanh m\u1EABu", district: "B\u1EA3o L\u1ED9c", city: "L\xE2m \u0110\u1ED3ng", note: "\u0110\u1EC1 xu\u1EA5t cung \u1EE9ng tr\xE0 xanh \u0111\xF3ng h\u1ED9p v\xE0 th\xF4ng tin v\xF9ng tr\u1ED3ng.", consentGiven: true, status: "APPROVED_DEMO", reviewReason: "Duy\u1EC7t h\u1ED3 s\u01A1 m\u1EABu DEMO", createdAt: "2026-12-10T08:00:00Z", reviewedAt: "2026-12-12T10:00:00Z" }
];
var SEED_SERVICE_CATEGORIES = [
  { id: "sc-food", slug: "do-an", nameVi: "\u0110\u1ED3 \u0103n ch\u1ECDn l\u1ECDc", nameEn: "Selected Food", iconKey: "UtensilsCrossed", txnType: "SELECTED_FOOD_ORDER", accentColor: "#ED2532" },
  { id: "sc-barber", slug: "cat-toc", nameVi: "C\u1EAFt t\xF3c / Barber", nameEn: "Haircut & Barber", iconKey: "Scissors", txnType: "BOOK_APPOINTMENT", accentColor: "#0A1D4F" },
  { id: "sc-beauty", slug: "lam-dep", nameVi: "L\xE0m \u0111\u1EB9p & Spa", nameEn: "Beauty & Spa", iconKey: "Flower2", txnType: "BOOK_APPOINTMENT", accentColor: "#BE185D" },
  { id: "sc-gas", slug: "goi-gas", nameVi: "G\u1ECDi gas t\u1EADn n\u01A1i", nameEn: "LPG Gas Delivery", iconKey: "Flame", txnType: "REQUEST_DELIVERY", riskNotice: "Ch\u1EC9 k\u1EBFt n\u1ED1i \u0111\u1EA1i l\xFD gas c\xF3 h\u1ED3 s\u01A1 h\u1EE3p l\u1EC7. Trong t\xECnh hu\u1ED1ng r\xF2 r\u1EC9 kh\u1EA9n c\u1EA5p, h\xE3y m\u1EDF tho\xE1ng c\u1EEDa v\xE0 g\u1ECDi h\u1ED7 tr\u1EE3 kh\u1EA9n c\u1EA5p \u0111\u1ECBa ph\u01B0\u01A1ng.", accentColor: "#EA580C" },
  { id: "sc-repair", slug: "sua-chua", nameVi: "S\u1EEDa ch\u1EEFa / \u0110i\u1EC7n l\u1EA1nh", nameEn: "Home Repair & AC", iconKey: "Wrench", txnType: "REQUEST_QUOTE", riskNotice: "B\xE1o gi\xE1 cu\u1ED1i c\u1EA7n \u0111\u01B0\u1EE3c b\u1EA1n duy\u1EC7t tr\u01B0\u1EDBc khi th\u1EF1c hi\u1EC7n. Kh\xF4ng t\u1EF1 x\u1EED l\xFD s\u1EF1 c\u1ED1 \u0111i\u1EC7n nguy hi\u1EC3m.", accentColor: "#174A91" },
  { id: "sc-clean", slug: "ve-sinh-nha", nameVi: "V\u1EC7 sinh nh\xE0 c\u1EEDa", nameEn: "Home Cleaning", iconKey: "SprayCan", txnType: "REQUEST_QUOTE", accentColor: "#0E7490" },
  { id: "sc-laundry", slug: "giat-ui", nameVi: "Gi\u1EB7t \u1EE7i \u0111\u1ECBa ph\u01B0\u01A1ng", nameEn: "Laundry Service", iconKey: "Shirt", txnType: "REQUEST_DELIVERY", accentColor: "#168744" },
  { id: "sc-car", slug: "cham-soc-xe", nameVi: "R\u1EEDa & Ch\u0103m s\xF3c xe", nameEn: "Vehicle Care", iconKey: "Car", txnType: "BOOK_APPOINTMENT", accentColor: "#475569" }
];
var SEED_SERVICE_PROVIDERS = [
  {
    id: "sp-barber-01",
    slug: "barber-minh-duc-demo",
    name: "Ti\u1EC7m t\xF3c Minh \u0110\u1EE9c (DEMO)",
    categorySlug: "cat-toc",
    district: "B\xECnh Th\u1EA1nh",
    city: "TP.HCM",
    ward: "Ph\u01B0\u1EDDng 14",
    lat: 10.8051,
    lng: 106.7052,
    addressLabel: "S\u1ED1 m\u1EABu 48 Phan \u0110\u0103ng L\u01B0u, B\xECnh Th\u1EA1nh (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)",
    verificationStatus: "DEMO_SYNTHETIC",
    isOpenNow: true,
    openingHours: "09:00 \u2013 20:30",
    ratingDemo: 4.8,
    reviewsCountDemo: 14,
    responseSlaLabel: "Ph\u1EA3n h\u1ED3i ~15 ph\xFAt (m\u1EABu)",
    descriptionVi: "Ti\u1EC7m c\u1EAFt t\xF3c nam c\u01A1 b\u1EA3n, s\u1EA1ch s\u1EBD. D\u1EEF li\u1EC7u gi\u1EA3 l\u1EADp \u0111\u1EC3 tr\u1EA3i nghi\u1EC7m quy tr\xECnh \u0111\u1EB7t l\u1ECBch Phase 2.",
    offerings: [
      { id: "off-b1", providerId: "sp-barber-01", titleVi: "C\u1EAFt t\xF3c nam & g\u1ED9i s\u1EA1ch", txnType: "BOOK_APPOINTMENT", pricingMode: "FIXED", priceVnd: 9e4, durationMinutes: 35, cancelRule: "H\u1EE7y mi\u1EC5n ph\xED tr\u01B0\u1EDBc 2 gi\u1EDD", availableSlots: ["H\xF4m nay 14:30", "H\xF4m nay 16:00", "H\xF4m nay 18:00", "Ng\xE0y mai 10:00"] },
      { id: "off-b2", providerId: "sp-barber-01", titleVi: "Combo c\u1EAFt + c\u1EA1o m\u1EB7t th\u01B0 gi\xE3n", txnType: "BOOK_APPOINTMENT", pricingMode: "FIXED", priceVnd: 13e4, durationMinutes: 50, cancelRule: "H\u1EE7y mi\u1EC5n ph\xED tr\u01B0\u1EDBc 2 gi\u1EDD", availableSlots: ["H\xF4m nay 15:00", "H\xF4m nay 17:30", "Ng\xE0y mai 14:00"] }
    ],
    isDemo: true
  },
  {
    id: "sp-gas-01",
    slug: "dai-ly-gas-an-tam-demo",
    name: "\u0110\u1EA1i l\xFD Gas An T\xE2m (DEMO)",
    categorySlug: "goi-gas",
    district: "B\xECnh Th\u1EA1nh",
    city: "TP.HCM",
    ward: "Ph\u01B0\u1EDDng 17",
    lat: 10.7994,
    lng: 106.7091,
    addressLabel: "\u0110i\u1EC3m giao Gas m\u1EABu B\xECnh Th\u1EA1nh (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)",
    verificationStatus: "DEMO_SYNTHETIC",
    isOpenNow: true,
    openingHours: "06:30 \u2013 21:00",
    ratingDemo: 4.7,
    reviewsCountDemo: 22,
    responseSlaLabel: "Ki\u1EC3m tra an to\xE0n khi l\u1EAFp \u0111\u1EB7t (m\u1EABu)",
    safetyNote: "Ch\u1EC9 l\xE0 m\xF4 ph\u1ECFng lu\u1ED3ng \u0111\u1EB7t giao gas. Kh\xF4ng ph\u1EA3i \u0111\u1EA1i l\xFD kh\u1EA9n c\u1EA5p th\u1EADt.",
    descriptionVi: "Giao \u0111\u1ED5i b\xECnh gas d\xE2n d\u1EE5ng 12kg k\xE8m ki\u1EC3m tra van/d\xE2y theo quy tr\xECnh m\u1EABu.",
    offerings: [
      { id: "off-g1", providerId: "sp-gas-01", titleVi: "\u0110\u1ED5i b\xECnh gas gia \u0111\xECnh 12kg", txnType: "REQUEST_DELIVERY", pricingMode: "FROM", priceVnd: 43e4, cancelRule: "H\u1EE7y tr\u01B0\u1EDBc khi t\xE0i x\u1EBF xu\u1EA5t ph\xE1t", availableSlots: ["Giao trong khung 30\u201360 ph\xFAt (ch\u1EDD x\xE1c nh\u1EADn)", "Chi\u1EC1u nay 17:00\u201319:00"] },
      { id: "off-g2", providerId: "sp-gas-01", titleVi: "Ki\u1EC3m tra d\xE2y & van gas \u0111\u1ECBnh k\u1EF3", txnType: "REQUEST_QUOTE", pricingMode: "QUOTE_REQUIRED", cancelRule: "Ch\u1EA5p thu\u1EADn b\xE1o gi\xE1 tr\u01B0\u1EDBc khi thay linh ki\u1EC7n", availableSlots: ["Ng\xE0y mai 09:00\u201311:00", "Ng\xE0y mai 14:00\u201316:00"] }
    ],
    isDemo: true
  },
  {
    id: "sp-ac-01",
    slug: "dien-lanh-tuan-kiet-demo",
    name: "K\u1EF9 thu\u1EADt \u0110i\u1EC7n l\u1EA1nh Tu\u1EA5n Ki\u1EC7t (DEMO)",
    categorySlug: "sua-chua",
    district: "Qu\u1EADn 3",
    city: "TP.HCM",
    ward: "Ph\u01B0\u1EDDng 6",
    lat: 10.7834,
    lng: 106.6915,
    addressLabel: "Khu v\u1EF1c ph\u1EE5c v\u1EE5 m\u1EABu Qu\u1EADn 3 / Ph\xFA Nhu\u1EADn (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)",
    verificationStatus: "DEMO_SYNTHETIC",
    isOpenNow: true,
    openingHours: "08:00 \u2013 19:00",
    ratingDemo: null,
    reviewsCountDemo: 0,
    responseSlaLabel: "B\xE1o gi\xE1 minh b\u1EA1ch tr\u01B0\u1EDBc khi s\u1EEDa",
    safetyNote: "Kh\xE1ch lu\xF4n ki\u1EC3m tra v\xE0 ch\u1EA5p thu\u1EADn phi\xEAn b\u1EA3n b\xE1o gi\xE1 cu\u1ED1i tr\u01B0\u1EDBc khi ti\u1EBFn h\xE0nh.",
    descriptionVi: "V\u1EC7 sinh, b\u1EA3o d\u01B0\u1EE1ng v\xE0 ki\u1EC3m tra m\xE1y l\u1EA1nh gia \u0111\xECnh/v\u0103n ph\xF2ng (d\u1EEF li\u1EC7u m\xF4 ph\u1ECFng).",
    offerings: [
      { id: "off-r1", providerId: "sp-ac-01", titleVi: "V\u1EC7 sinh m\xE1y l\u1EA1nh treo t\u01B0\u1EDDng", txnType: "REQUEST_QUOTE", pricingMode: "FROM", priceVnd: 18e4, durationMinutes: 45, cancelRule: "H\u1EE7y mi\u1EC5n ph\xED tr\u01B0\u1EDBc khi th\u1EE3 di chuy\u1EC3n", availableSlots: ["Chi\u1EC1u nay 15:00", "Ng\xE0y mai 09:30", "Ng\xE0y mai 14:00"] },
      { id: "off-r2", providerId: "sp-ac-01", titleVi: "Kh\u1EA3o s\xE1t & b\xE1o gi\xE1 s\u1EEDa m\xE1y l\u1EA1nh", txnType: "REQUEST_QUOTE", pricingMode: "QUOTE_REQUIRED", cancelRule: "Kh\xF4ng thu ti\u1EC1n n\u1EBFu kh\xF4ng \u0111\u1ED3ng \xFD b\xE1o gi\xE1 (m\u1EABu)", availableSlots: ["H\xF4m nay 16:30", "Ng\xE0y mai 10:30"] }
    ],
    isDemo: true
  },
  {
    id: "sp-food-01",
    slug: "bep-com-nha-demo",
    name: "B\u1EBFp C\u01A1m Nh\xE0 L\xE0nh M\u1EA1nh (DEMO)",
    categorySlug: "do-an",
    district: "Ph\xFA Nhu\u1EADn",
    city: "TP.HCM",
    ward: "Ph\u01B0\u1EDDng 9",
    lat: 10.7978,
    lng: 106.6782,
    addressLabel: "\u0110\u01B0\u1EDDng m\u1EABu Hoa S\u1EE9, Ph\xFA Nhu\u1EADn (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)",
    verificationStatus: "DEMO_SYNTHETIC",
    isOpenNow: true,
    openingHours: "10:00 \u2013 20:00",
    ratingDemo: 4.9,
    reviewsCountDemo: 19,
    responseSlaLabel: "Chu\u1EA9n b\u1ECB 20\u201330 ph\xFAt (m\u1EABu)",
    descriptionVi: "Su\u1EA5t \u0103n gia \u0111\xECnh & v\u0103n ph\xF2ng th\u1EF1c \u0111\u01A1n r\xF5 calo/th\xE0nh ph\u1EA7n (d\u1EEF li\u1EC7u DEMO).",
    offerings: [
      { id: "off-f1", providerId: "sp-food-01", titleVi: "Su\u1EA5t c\u01A1m tr\u01B0a v\u0103n ph\xF2ng ch\u1ECDn m\xF3n", txnType: "SELECTED_FOOD_ORDER", pricingMode: "FIXED", priceVnd: 55e3, cancelRule: "H\u1EE7y tr\u01B0\u1EDBc khi b\u1EBFp x\xE1c nh\u1EADn", availableSlots: ["Giao tr\u01B0a 11:30\u201312:30", "Giao t\u1ED1i 18:00\u201319:00"] },
      { id: "off-f2", providerId: "sp-food-01", titleVi: "M\xE2m c\u01A1m gia \u0111\xECnh 3\u20134 ng\u01B0\u1EDDi", txnType: "SELECTED_FOOD_ORDER", pricingMode: "FIXED", priceVnd: 195e3, cancelRule: "H\u1EE7y tr\u01B0\u1EDBc 60 ph\xFAt", availableSlots: ["Chi\u1EC1u nay 17:30\u201318:30", "Ng\xE0y mai 11:30\u201312:30"] }
    ],
    isDemo: true
  },
  {
    id: "sp-beauty-01",
    slug: "moc-spa-demo",
    name: "M\u1ED9c Spa G\u1ED9i \u0111\u1EA7u d\u01B0\u1EE1ng sinh (DEMO)",
    categorySlug: "lam-dep",
    district: "Qu\u1EADn 1",
    city: "TP.HCM",
    ward: "\u0110a Kao",
    lat: 10.7911,
    lng: 106.6989,
    addressLabel: "\u0110\u1ECBa \u0111i\u1EC3m m\u1EABu Qu\u1EADn 1 (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)",
    verificationStatus: "DEMO_SYNTHETIC",
    isOpenNow: null,
    openingHours: "Ki\u1EC3m tra v\u1EDBi \u0111\u1ED1i t\xE1c",
    ratingDemo: 4.6,
    reviewsCountDemo: 8,
    responseSlaLabel: "Ph\u1EA3n h\u1ED3i ~30 ph\xFAt (m\u1EABu)",
    descriptionVi: "D\u1ECBch v\u1EE5 th\u01B0 gi\xE3n th\xF4ng th\u01B0\u1EDDng \u2014 kh\xF4ng thu\u1ED9c nh\xF3m \u0111i\u1EC1u tr\u1ECB y t\u1EBF.",
    offerings: [
      { id: "off-bt1", providerId: "sp-beauty-01", titleVi: "G\u1ED9i \u0111\u1EA7u th\u1EA3o m\u1ED9c 60 ph\xFAt", txnType: "BOOK_APPOINTMENT", pricingMode: "FIXED", priceVnd: 165e3, durationMinutes: 60, cancelRule: "\u0110\u1ED5i l\u1ECBch mi\u1EC5n ph\xED tr\u01B0\u1EDBc 3 gi\u1EDD", availableSlots: ["H\xF4m nay 16:00", "Ng\xE0y mai 13:30", "Ng\xE0y mai 15:30"] }
    ],
    isDemo: true
  },
  {
    id: "sp-clean-01",
    slug: "sach-nha-demo",
    name: "D\u1ECBch v\u1EE5 V\u1EC7 sinh Nh\xE0 S\u1EA1ch (DEMO)",
    categorySlug: "ve-sinh-nha",
    district: "Th\u1EE7 \u0110\u1EE9c",
    city: "TP.HCM",
    ward: "An Ph\xFA",
    lat: 10.8022,
    lng: 106.741,
    addressLabel: "\u0110\u1ED9i v\u1EC7 sinh m\u1EABu Th\u1EE7 \u0110\u1EE9c (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)",
    verificationStatus: "PENDING_REVIEW",
    isOpenNow: true,
    openingHours: "07:30 \u2013 18:00",
    ratingDemo: null,
    reviewsCountDemo: 0,
    responseSlaLabel: "B\xE1o gi\xE1 theo di\u1EC7n t\xEDch",
    descriptionVi: "V\u1EC7 sinh c\u0103n h\u1ED9 theo gi\u1EDD ho\u1EB7c t\u1ED5ng v\u1EC7 sinh cu\u1ED1i tu\u1EA7n.",
    offerings: [
      { id: "off-c1", providerId: "sp-clean-01", titleVi: "D\u1ECDn d\u1EB9p nh\xE0 c\u01A1 b\u1EA3n 3 gi\u1EDD", txnType: "REQUEST_QUOTE", pricingMode: "FROM", priceVnd: 24e4, durationMinutes: 180, cancelRule: "H\u1EE7y tr\u01B0\u1EDBc 4 gi\u1EDD", availableSlots: ["Th\u1EE9 7 08:30", "Ch\u1EE7 nh\u1EADt 09:00"] }
    ],
    isDemo: true
  },
  {
    id: "sp-laundry-01",
    slug: "giat-ui-xanh-demo",
    name: "Ti\u1EC7m Gi\u1EB7t \u1EE7i Xanh (DEMO)",
    categorySlug: "giat-ui",
    district: "B\xECnh Th\u1EA1nh",
    city: "TP.HCM",
    ward: "Ph\u01B0\u1EDDng 25",
    lat: 10.8005,
    lng: 106.7165,
    addressLabel: "\u0110i\u1EC3m m\u1EABu \u0111\u01B0\u1EDDng D2 c\u0169 (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)",
    verificationStatus: "DEMO_SYNTHETIC",
    isOpenNow: true,
    openingHours: "07:00 \u2013 21:00",
    ratingDemo: 4.5,
    reviewsCountDemo: 11,
    responseSlaLabel: "Nh\u1EADn tr\u1EA3 trong 24h (m\u1EABu)",
    descriptionVi: "Gi\u1EB7t s\u1EA5y theo kg, nh\u1EADn v\xE0 giao t\u1EADn c\u1EEDa khu v\u1EF1c B\xECnh Th\u1EA1nh.",
    offerings: [
      { id: "off-l1", providerId: "sp-laundry-01", titleVi: "Gi\u1EB7t s\u1EA5y g\u1EA5p g\u1ECDn (t\xEDnh theo kg)", txnType: "REQUEST_DELIVERY", pricingMode: "FROM", priceVnd: 25e3, cancelRule: "H\u1EE7y tr\u01B0\u1EDBc khi c\xE2n nh\u1EADn \u0111\u1ED3", availableSlots: ["Nh\u1EADn h\xF4m nay 17:00", "Nh\u1EADn s\xE1ng mai 08:30"] }
    ],
    isDemo: true
  },
  {
    id: "sp-car-01",
    slug: "cham-soc-xe-an-binh-demo",
    name: "R\u1EEDa xe & Ch\u0103m s\xF3c An B\xECnh (DEMO)",
    categorySlug: "cham-soc-xe",
    district: "Qu\u1EADn 7",
    city: "TP.HCM",
    ward: "T\xE2n Phong",
    lat: 10.7324,
    lng: 106.7062,
    addressLabel: "Khu m\u1EABu Qu\u1EADn 7 (T\u1ECDa \u0111\u1ED9 t\u1ED5ng h\u1EE3p)",
    verificationStatus: "DEMO_SYNTHETIC",
    isOpenNow: true,
    openingHours: "07:30 \u2013 19:30",
    ratingDemo: 4.7,
    reviewsCountDemo: 9,
    responseSlaLabel: "Gi\u1EEF slot khi \u0111\u1ED1i t\xE1c duy\u1EC7t",
    descriptionVi: "R\u1EEDa xe m\xE1y, \xF4 t\xF4 v\xE0 v\u1EC7 sinh n\u1ED9i th\u1EA5t c\u01A1 b\u1EA3n.",
    offerings: [
      { id: "off-car1", providerId: "sp-car-01", titleVi: "R\u1EEDa xe & h\xFAt b\u1EE5i n\u1ED9i th\u1EA5t", txnType: "BOOK_APPOINTMENT", pricingMode: "FIXED", priceVnd: 12e4, durationMinutes: 45, cancelRule: "H\u1EE7y tr\u01B0\u1EDBc 1 gi\u1EDD", availableSlots: ["H\xF4m nay 15:30", "Ng\xE0y mai 09:00", "Ng\xE0y mai 14:30"] }
    ],
    isDemo: true
  }
];
var SEED_ORDERS = [
  {
    id: "ord-1001",
    orderCode: "NX2612-1001",
    customerId: "usr-customer-a",
    customerName: "Nguy\u1EC5n Minh An (DEMO)",
    shopSlug: "tap-hoa-binh-minh-demo",
    items: [
      { skuId: "p-orya-st25-v1", productId: "p-orya-st25", productName: "G\u1EA1o th\u01A1m ST25 ORYA (DEMO)", skuLabel: "T\xFAi 5kg", quantity: 1, unitPriceVnd: 145e3, costVnd: 104400, lineTotalVnd: 145e3 },
      { skuId: "p-cora-uht-v1", productId: "p-cora-uht", productName: "S\u1EEFa t\u01B0\u01A1i ti\u1EC7t tr\xF9ng CORA Milk (DEMO)", skuLabel: "L\u1ED1c 4 h\u1ED9p 1L", quantity: 1, unitPriceVnd: 142e3, costVnd: 102240, lineTotalVnd: 142e3 }
    ],
    subtotalVnd: 287e3,
    voucherCode: "NEXADEMO20K",
    voucherDiscountVnd: 2e4,
    shippingFeeVnd: 25e3,
    totalVnd: 292e3,
    status: "COMPLETED",
    paymentStatus: "PAID_SIMULATED",
    paymentIdempotencyKeys: ["pay-seed-1001"],
    shippingAddress: { recipient: "Nguy\u1EC5n Minh An", phone: "0900 000 101", street: "45 \u0111\u01B0\u1EDDng m\u1EABu \u0110i\u1EC7n Bi\xEAn Ph\u1EE7", ward: "Ph\u01B0\u1EDDng 15", district: "B\xECnh Th\u1EA1nh", city: "TP.HCM" },
    trackingCode: "3PL-DEMO-1001",
    carrierAdapter: "manual_demo",
    createdAt: "2026-12-18T09:15:00Z",
    updatedAt: "2026-12-20T16:40:00Z",
    events: [
      { at: "2026-12-18T09:15:00Z", status: "PENDING_PAYMENT", note: "T\u1EA1o \u0111\u01A1n DEMO t\u1EEB gi\u1ECF h\xE0ng", actor: "usr-customer-a" },
      { at: "2026-12-18T09:16:00Z", status: "PAID_SIMULATED", note: "Thanh to\xE1n m\xF4 ph\u1ECFng th\xE0nh c\xF4ng", actor: "payment_simulator" },
      { at: "2026-12-19T08:00:00Z", status: "SHIPPED", note: "B\xE0n giao v\u1EADn chuy\u1EC3n th\u1EE7 c\xF4ng DEMO", actor: "usr-warehouse-01" },
      { at: "2026-12-20T16:40:00Z", status: "COMPLETED", note: "Ho\xE0n t\u1EA5t giao nh\u1EADn m\xF4 ph\u1ECFng", actor: "system_demo" }
    ],
    isDemo: true
  },
  {
    id: "ord-1002",
    orderCode: "NX2612-1002",
    customerId: "usr-customer-a",
    customerName: "Nguy\u1EC5n Minh An (DEMO)",
    items: [
      { skuId: "p-roar-phin-v2", productId: "p-roar-phin", productName: "C\xE0 ph\xEA phin truy\u1EC1n th\u1ED1ng ROAR (DEMO)", skuLabel: "G\xF3i 500g", quantity: 1, unitPriceVnd: 129e3, costVnd: 90300, lineTotalVnd: 129e3 },
      { skuId: "p-onlin-laundry-v1", productId: "p-onlin-laundry", productName: "N\u01B0\u1EDBc gi\u1EB7t x\u1EA3 l\u01B0u h\u01B0\u01A1ng ONLIN (DEMO)", skuLabel: "T\xFAi 2L", quantity: 1, unitPriceVnd: 98e3, costVnd: 70560, lineTotalVnd: 98e3 }
    ],
    subtotalVnd: 227e3,
    voucherDiscountVnd: 0,
    shippingFeeVnd: 25e3,
    totalVnd: 252e3,
    status: "SHIPPED",
    paymentStatus: "PAID_SIMULATED",
    paymentIdempotencyKeys: ["pay-seed-1002"],
    shippingAddress: { recipient: "Nguy\u1EC5n Minh An", phone: "0900 000 101", street: "45 \u0111\u01B0\u1EDDng m\u1EABu \u0110i\u1EC7n Bi\xEAn Ph\u1EE7", ward: "Ph\u01B0\u1EDDng 15", district: "B\xECnh Th\u1EA1nh", city: "TP.HCM" },
    trackingCode: "3PL-DEMO-1002",
    carrierAdapter: "nexa_3pl_sim",
    createdAt: "2026-12-27T10:00:00Z",
    updatedAt: "2026-12-28T07:30:00Z",
    events: [
      { at: "2026-12-27T10:00:00Z", status: "PENDING_PAYMENT", note: "T\u1EA1o \u0111\u01A1n DEMO", actor: "usr-customer-a" },
      { at: "2026-12-27T10:01:00Z", status: "PAID_SIMULATED", note: "Thanh to\xE1n m\xF4 ph\u1ECFng", actor: "payment_simulator" },
      { at: "2026-12-28T07:30:00Z", status: "SHIPPED", note: "\u0110ang giao (m\xF4 ph\u1ECFng)", actor: "usr-warehouse-01" }
    ],
    isDemo: true
  },
  {
    id: "ord-1003",
    orderCode: "NX2612-1003",
    customerId: "usr-customer-b",
    customerName: "Tr\u1EA7n Thu H\xE0 (DEMO)",
    shopSlug: "gian-hang-xanh-q3-demo",
    items: [
      { skuId: "p-combo-family-v1", productId: "p-combo-family", productName: "Combo B\u1EBFp Gia \u0110\xECnh 4 Ng\u01B0\u1EDDi (DEMO)", skuLabel: "B\u1ED9 c\u01A1 b\u1EA3n", quantity: 1, unitPriceVnd: 345e3, costVnd: 248400, lineTotalVnd: 345e3 }
    ],
    subtotalVnd: 345e3,
    voucherDiscountVnd: 0,
    shippingFeeVnd: 0,
    totalVnd: 345e3,
    status: "PREPARING",
    paymentStatus: "PAID_SIMULATED",
    paymentIdempotencyKeys: ["pay-seed-1003"],
    shippingAddress: { recipient: "Tr\u1EA7n Thu H\xE0", phone: "0900 000 102", street: "18 \u0111\u01B0\u1EDDng m\u1EABu V\xF5 V\u0103n T\u1EA7n", ward: "Ph\u01B0\u1EDDng 6", district: "Qu\u1EADn 3", city: "TP.HCM" },
    carrierAdapter: "manual_demo",
    createdAt: "2026-12-28T14:20:00Z",
    updatedAt: "2026-12-28T15:00:00Z",
    events: [
      { at: "2026-12-28T14:20:00Z", status: "PENDING_PAYMENT", note: "T\u1EA1o \u0111\u01A1n DEMO", actor: "usr-customer-b" },
      { at: "2026-12-28T14:21:00Z", status: "PAID_SIMULATED", note: "Thanh to\xE1n m\xF4 ph\u1ECFng", actor: "payment_simulator" },
      { at: "2026-12-28T15:00:00Z", status: "PREPARING", note: "Kho gi\u1EEF h\xE0ng & \u0111\xF3ng g\xF3i", actor: "usr-warehouse-01" }
    ],
    isDemo: true
  }
];
var SEED_REWARD_LEDGER = [
  { id: "rl-01", eventId: "evt-rw-1001", idempotencyKey: "rw:ord-1001:consumer", userId: "usr-customer-a", unit: "POINT", direction: "CREDIT", amount: 287, status: "AVAILABLE", sourceType: "PURCHASE_SIM", sourceRef: "NX2612-1001", policyVersion: "DRAFT-SIM-0.1", reasonVi: "\u0110i\u1EC3m m\xF4 ph\u1ECFng t\u1EEB \u0111\u01A1n h\xE0ng ho\xE0n t\u1EA5t (ch\u01B0a c\xF3 gi\xE1 tr\u1ECB ti\u1EC1n t\u1EC7).", reasonEn: "Simulated points from completed order (no cash value).", createdAt: "2026-12-20T16:41:00Z" },
  { id: "rl-02", eventId: "evt-rw-1002", idempotencyKey: "rw:ord-1002:consumer", userId: "usr-customer-a", unit: "POINT", direction: "CREDIT", amount: 227, status: "PENDING", sourceType: "PURCHASE_SIM", sourceRef: "NX2612-1002", policyVersion: "DRAFT-SIM-0.1", reasonVi: "\u0110ang ch\u1EDD giao h\xE0ng & h\u1EBFt k\u1EF3 ho\xE0n tr\u1EA3 (m\xF4 ph\u1ECFng).", reasonEn: "Pending delivery & return window (simulated).", eligibleAt: "2027-01-04", createdAt: "2026-12-27T10:02:00Z" },
  { id: "rl-03", eventId: "evt-rw-rev-1", idempotencyKey: "rw:ord-0998:rev", userId: "usr-customer-a", unit: "POINT", direction: "DEBIT", amount: 40, status: "REVERSED", sourceType: "REVERSAL", sourceRef: "NX2612-0998", policyVersion: "DRAFT-SIM-0.1", reasonVi: "Thu h\u1ED3i \u0111i\u1EC3m do ho\xE0n tr\u1EA3 m\u1ED9t ph\u1EA7n \u0111\u01A1n m\u1EABu.", reasonEn: "Reversed due to partial demo return.", createdAt: "2026-12-15T11:00:00Z" },
  { id: "rl-04", eventId: "evt-rw-1003", idempotencyKey: "rw:ord-1003:consumer", userId: "usr-customer-b", unit: "POINT", direction: "CREDIT", amount: 345, status: "PENDING", sourceType: "PURCHASE_SIM", sourceRef: "NX2612-1003", policyVersion: "DRAFT-SIM-0.1", reasonVi: "Ch\u1EDD ho\xE0n t\u1EA5t giao nh\u1EADn (m\xF4 ph\u1ECFng).", reasonEn: "Awaiting completed delivery (simulated).", createdAt: "2026-12-28T14:22:00Z" }
];
var SEED_REWARD_POLICIES = [
  { id: "pol-draft-01", version: "DRAFT-SIM-0.1", title: "Ch\xEDnh s\xE1ch \u0111i\u1EC3m ti\xEAu d\xF9ng c\u01A1 b\u1EA3n (NH\xC1P)", status: "DRAFT_SIMULATION", governance: "PENDING_APPROVAL", f1RatePct: 0, f2RatePct: 0, consumerPointPct: 1, budgetCapVnd: 5e7, authorId: "usr-owner-preview", note: "Ch\u1EC9 d\xF9ng m\xF4 ph\u1ECFng sandbox. T\u1EF7 l\u1EC7 th\u1EADt ch\u01B0a \u0111\u01B0\u1EE3c TIM ph\xEA duy\u1EC7t.", createdAt: "2026-12-01T08:00:00Z" },
  { id: "pol-hist-6-2", version: "HISTORICAL-6-2", title: "Ph\u01B0\u01A1ng \xE1n l\u1ECBch s\u1EED F1 6% / F2 2% (KH\xD4NG HI\u1EC6U L\u1EF0C)", status: "HISTORICAL_REFERENCE", governance: "HISTORICAL", f1RatePct: 6, f2RatePct: 2, consumerPointPct: 0, budgetCapVnd: 0, authorId: "usr-owner-preview", note: "L\u01B0u tr\u1EEF h\u1ED3 s\u01A1 c\u0169 \u0111\u1EC3 tham kh\u1EA3o. Tuy\u1EC7t \u0111\u1ED1i KH\xD4NG c\u1ED9ng d\u1ED3n ho\u1EB7c t\u1EF1 \u0111\u1ED9ng k\xEDch ho\u1EA1t.", createdAt: "2026-10-01T08:00:00Z" },
  { id: "pol-hist-35", version: "HISTORICAL-35-24M", title: "\u0110i\u1EC1u kho\u1EA3n \u0111\u1ED1i t\xE1c ri\xEAng 35%/24 th\xE1ng (T\xC1CH BI\u1EC6T)", status: "HISTORICAL_REFERENCE", governance: "HISTORICAL", f1RatePct: 0, f2RatePct: 0, consumerPointPct: 0, budgetCapVnd: 0, authorId: "usr-owner-preview", note: "Th\u1ECFa thu\u1EADn \u0111\u1ED1i t\xE1c ri\xEAng c\u1EA7n h\u1EE3p \u0111\u1ED3ng v\xE0 ki\u1EC3m to\xE1n; KH\xD4NG ph\u1EA3i ch\xEDnh s\xE1ch ti\xEAu d\xF9ng \u0111\u1EA1i tr\xE0.", createdAt: "2026-10-02T08:00:00Z" }
];
var SEED_BOOKINGS = [
  {
    id: "bk-01",
    bookingCode: "SV2612-01",
    customerId: "usr-customer-a",
    customerName: "Nguy\u1EC5n Minh An (DEMO)",
    providerId: "sp-ac-01",
    providerName: "K\u1EF9 thu\u1EADt \u0110i\u1EC7n l\u1EA1nh Tu\u1EA5n Ki\u1EC7t (DEMO)",
    offeringId: "off-r2",
    offeringTitle: "Kh\u1EA3o s\xE1t & b\xE1o gi\xE1 s\u1EEDa m\xE1y l\u1EA1nh",
    txnType: "REQUEST_QUOTE",
    status: "QUOTE_SENT",
    requestedSlot: "Ng\xE0y mai 10:30",
    areaLabel: "B\xECnh Th\u1EA1nh, TP.HCM",
    note: "M\xE1y l\u1EA1nh ph\xF2ng kh\xE1ch k\xE9m l\u1EA1nh, c\u1EA7n ki\u1EC3m tra v\xE0 b\xE1o gi\xE1 tr\u01B0\u1EDBc.",
    consentShared: true,
    quoteVersions: [{ version: 1, amountVnd: 32e4, note: "Ki\u1EC3m tra + v\u1EC7 sinh d\xE0n n\xF3ng/l\u1EA1nh & n\u1EA1p b\u1ED5 sung gas c\u01A1 b\u1EA3n (m\u1EABu)", createdAt: "2026-12-28T10:15:00Z" }],
    createdAt: "2026-12-28T09:30:00Z",
    updatedAt: "2026-12-28T10:15:00Z",
    isDemo: true
  },
  {
    id: "bk-02",
    bookingCode: "SV2612-02",
    customerId: "usr-customer-a",
    customerName: "Nguy\u1EC5n Minh An (DEMO)",
    providerId: "sp-barber-01",
    providerName: "Ti\u1EC7m t\xF3c Minh \u0110\u1EE9c (DEMO)",
    offeringId: "off-b1",
    offeringTitle: "C\u1EAFt t\xF3c nam & g\u1ED9i s\u1EA1ch",
    txnType: "BOOK_APPOINTMENT",
    status: "CONFIRMED_DEMO",
    requestedSlot: "H\xF4m nay 16:00",
    areaLabel: "B\xECnh Th\u1EA1nh, TP.HCM",
    note: "C\u1EAFt g\u1ECDn ki\u1EC3u c\xF4ng s\u1EDF",
    consentShared: true,
    quoteVersions: [{ version: 1, amountVnd: 9e4, note: "Gi\xE1 ni\xEAm y\u1EBFt DEMO", createdAt: "2026-12-28T08:00:00Z", acceptedAt: "2026-12-28T08:00:00Z" }],
    createdAt: "2026-12-28T08:00:00Z",
    updatedAt: "2026-12-28T08:05:00Z",
    isDemo: true
  }
];
var SEED_MOVEMENTS = [
  { id: "mv-01", skuId: "p-orya-st25-v1", skuCode: "NX-001", hubCode: "HUB-HCM-01", type: "INBOUND", qtyDelta: 100, ref: "PO-DEMO-01", actor: "usr-supplier-01", createdAt: "2026-12-10T08:00:00Z" },
  { id: "mv-02", skuId: "p-orya-st25-v1", skuCode: "NX-001", hubCode: "HUB-HCM-01", type: "SHIPPED", qtyDelta: -14, ref: "NX2612-1001", actor: "usr-warehouse-01", createdAt: "2026-12-19T08:00:00Z" },
  { id: "mv-03", skuId: "p-cora-uht-v1", skuCode: "NX-017", hubCode: "HUB-HCM-01", type: "INBOUND", qtyDelta: 90, ref: "PO-DEMO-02", actor: "usr-warehouse-01", createdAt: "2026-12-12T08:00:00Z" }
];
var SEED_ACADEMY = [
  {
    id: "ac-01",
    slug: "nexa-s2b2c-basics",
    titleVi: "Hi\u1EC3u \u0111\xFAng m\xF4 h\xECnh NEXA S2B2C trong 5 ph\xFAt",
    titleEn: "Understanding NEXA S2B2C in 5 Minutes",
    audience: "customer",
    durationMinutes: 5,
    lessons: [
      { id: "l1", titleVi: "1. S - B - C l\xE0 g\xEC?", bodyVi: "S (NEXA) t\u1ED5 ch\u1EE9c ngu\u1ED3n cung, n\u1EC1n t\u1EA3ng v\xE0 \u0111\u1ED1i so\xE1t. B l\xE0 \u0111i\u1EC3m b\xE1n/\u0111\u1ED1i t\xE1c (t\u1EA1p h\xF3a, v\u0103n ph\xF2ng, CTV, nh\xE0 cung c\u1EA5p). C l\xE0 ng\u01B0\u1EDDi ti\xEAu d\xF9ng." },
      { id: "l2", titleVi: "2. Kh\xF4ng \xE9p mua hay tuy\u1EC3n ng\u01B0\u1EDDi", bodyVi: "NEXA \u01B0u ti\xEAn gi\xE1 tr\u1ECB ti\xEAu d\xF9ng h\xE0ng h\xF3a th\u1EF1c t\u1EBF. Ng\u01B0\u1EDDi mua c\xF3 th\u1EC3 chia s\u1EBB t\u1EF1 nguy\u1EC7n, kh\xF4ng bao gi\u1EDD b\u1ECB bu\u1ED9c \u0111\u1EB7t c\u1ECDc hay mua h\xE0ng \u0111\u1EC3 nh\u1EADn quy\u1EC1n l\u1EE3i." }
    ],
    quiz: { questionVi: "Ngu\u1ED3n h\xECnh th\xE0nh quy\u1EC1n l\u1EE3i h\u1EE3p l\u1EC7 trong NEXA \u0111\u1EBFn t\u1EEB \u0111\xE2u?", options: ["Ti\u1EC1n \u0111\u0103ng k\xFD t\xE0i kho\u1EA3n m\u1EDBi", "Giao d\u1ECBch h\xE0ng h\xF3a/d\u1ECBch v\u1EE5 th\u1EF1c t\u1EBF \u0111\u1EE7 \u0111i\u1EC1u ki\u1EC7n theo ng\xE2n s\xE1ch", "Cam k\u1EBFt sinh l\u1EDDi c\u1ED1 \u0111\u1ECBnh"], correctIndex: 1 }
  },
  {
    id: "ac-02",
    slug: "nexa-shop-launch",
    titleVi: "V\u1EADn h\xE0nh gian h\xE0ng s\u1ED1 NEXA Shop & QR minh b\u1EA1ch",
    titleEn: "Launching Your NEXA Shop & QR",
    audience: "nexa_shop",
    durationMinutes: 8,
    lessons: [
      { id: "l1", titleVi: "1. T\u1EA1o b\u1EA3n nh\xE1p v\xE0 ch\u1EDD duy\u1EC7t", bodyVi: "\u0110i\u1EC3m b\xE1n t\u1EA1o nh\xE1p gian h\xE0ng, xem tr\u01B0\u1EDBc QR DEMO. Ch\u1EC9 sau khi \u0111\u01B0\u1EE3c ph\xEA duy\u1EC7t, gian h\xE0ng m\u1EDBi hi\u1EC3n th\u1ECB c\xF4ng khai." },
      { id: "l2", titleVi: "2. Chia s\u1EBB c\xF3 s\u1EF1 \u0111\u1ED3ng \xFD", bodyVi: "D\xF9ng n\xFAt chia s\u1EBB ho\u1EB7c \u0111\u1EB7t QR t\u1EA1i qu\u1EA7y; kh\xF4ng spam tin nh\u1EAFn ho\u1EB7c h\u1EE9a h\u1EB9n thu nh\u1EADp cho kh\xE1ch." }
    ],
    quiz: { questionVi: "Gian h\xE0ng nh\xE1p NEXA Shop c\xF3 hi\u1EC3n th\u1ECB c\xF4ng khai ngay l\u1EADp t\u1EE9c kh\xF4ng?", options: ["C\xF3, t\u1EF1 \u0111\u1ED9ng duy\u1EC7t ngay", "Kh\xF4ng, ph\u1EA3i \u0111\u01B0\u1EE3c ki\u1EC3m duy\u1EC7t tr\u01B0\u1EDBc khi publish"], correctIndex: 1 }
  },
  {
    id: "ac-03",
    slug: "product-passport-guide",
    titleVi: "\u0110\u1ECDc hi\u1EC3u Product Passport & so s\xE1nh gi\xE1 theo \u0111\u01A1n v\u1ECB",
    titleEn: "Reading Product Passport & Unit Prices",
    audience: "customer",
    durationMinutes: 4,
    lessons: [
      { id: "l1", titleVi: "1. Ph\xE2n bi\u1EC7t tr\u1EA1ng th\xE1i x\xE1c minh", bodyVi: "H\u1ED3 s\u01A1 ph\xE2n bi\u1EC7t r\xF5: x\xE1c minh DEMO, nh\xE0 cung c\u1EA5p t\u1EF1 khai ch\u01B0a ki\u1EC3m ch\u1EE9ng, v\xE0 ch\u01B0a c\xF3 d\u1EEF li\u1EC7u." },
      { id: "l2", titleVi: "2. So s\xE1nh theo \u0111/kg v\xE0 \u0111/l\xEDt", bodyVi: "D\xF9ng t\xEDnh n\u0103ng So s\xE1nh \u0111\u1EC3 xem chi ph\xED th\u1EF1c t\u1EBF tr\xEAn c\xF9ng m\u1ED9t \u0111\u01A1n v\u1ECB \u0111o l\u01B0\u1EDDng thay v\xEC ch\u1EC9 nh\xECn gi\xE1 g\xF3i." }
    ],
    quiz: { questionVi: "Khi m\u1ED9t s\u1EA3n ph\u1EA9m ch\u01B0a c\xF3 ch\u1EE9ng nh\u1EADn x\xE1c th\u1EF1c, NEXA hi\u1EC3n th\u1ECB th\u1EBF n\xE0o?", options: ["T\u1EF1 g\u1EAFn huy hi\u1EC7u xanh \u0111\u1EC3 d\u1EC5 b\xE1n", "Ghi trung th\u1EF1c tr\u1EA1ng th\xE1i ch\u01B0a c\xF3 ho\u1EB7c ch\u1EDD x\xE1c minh"], correctIndex: 1 }
  }
];
var SEED_COMMUNITY_EVENTS = [
  { id: "ev-01", slug: "workshop-tieu-dung-thong-minh", titleVi: "Workshop: L\u1EADp gi\u1ECF h\xE0ng gia \u0111\xECnh t\u1ED1i \u01B0u theo \u0111\u01A1n v\u1ECB gi\xE1", category: "workshop", dateLabel: "18/01/2027 \xB7 09:00\u201311:00", locationLabel: "TP.HCM (\u0110\u1ECBa \u0111i\u1EC3m m\u1EABu DEMO)", capacity: 40, registeredCountDemo: 18, estimatedBudgetVnd: 45e5, status: "DEMO_OPEN", descriptionVi: "Bu\u1ED5i chia s\u1EBB th\u1EF1c h\xE0nh c\xE1ch \u0111\u1ECDc nh\xE3n th\xE0nh ph\u1EA7n, t\xEDnh gi\xE1 \u0111/kg, \u0111/l\xEDt v\xE0 h\u1EA1n ch\u1EBF l\xE3ng ph\xED th\u1EF1c ph\u1EA9m. Ho\xE0n to\xE0n mi\u1EC5n ph\xED, kh\xF4ng y\xEAu c\u1EA7u mua h\xE0ng.", isFreeToJoin: true },
  { id: "ev-02", slug: "tap-huan-nexa-shop-0d", titleVi: "T\u1EADp hu\u1EA5n \u0111\u1EB7t QR & ch\u0103m s\xF3c kh\xE1ch quay l\u1EA1i cho t\u1EA1p h\xF3a", category: "shop_training", dateLabel: "25/01/2027 \xB7 14:00\u201316:00", locationLabel: "Online / TP.HCM (DEMO)", capacity: 60, registeredCountDemo: 26, estimatedBudgetVnd: 32e5, status: "DEMO_OPEN", descriptionVi: "H\u01B0\u1EDBng d\u1EABn ch\u1EE7 \u0111i\u1EC3m b\xE1n c\xE1ch t\u01B0 v\u1EA5n nh\u1EB9 nh\xE0ng, qu\u1EA3n l\xFD \u0111\u01A1n h\xE0ng s\u1ED1 v\xE0 h\u1ED7 tr\u1EE3 kh\xE1ch quay l\u1EA1i.", isFreeToJoin: true },
  { id: "ev-03", slug: "cuoi-tuan-xanh-binh-thanh", titleVi: "Ng\xE0y cu\u1ED1i tu\u1EA7n xanh: Thu gom v\u1ECF bao b\xEC t\xE1i ch\u1EBF", category: "environment", dateLabel: "02/02/2027 \xB7 07:30\u201310:00", locationLabel: "C\xF4ng vi\xEAn m\u1EABu B\xECnh Th\u1EA1nh (DEMO)", capacity: 80, registeredCountDemo: 34, estimatedBudgetVnd: 6e6, status: "DEMO_OPEN", descriptionVi: "Ho\u1EA1t \u0111\u1ED9ng c\u1ED9ng \u0111\u1ED3ng t\u1EF1 nguy\u1EC7n, \u0111o k\u1EBFt qu\u1EA3 b\u1EB1ng kh\u1ED1i l\u01B0\u1EE3ng bao b\xEC thu gom c\xF3 bi\xEAn nh\u1EADn.", isFreeToJoin: true, evidenceNote: "D\u1EEF li\u1EC7u s\u1EF1 ki\u1EC7n m\u1EABu DEMO" },
  { id: "ev-04", slug: "trai-nghiem-ocop-demo", titleVi: "Tr\u1EA3i nghi\u1EC7m s\u1EA3n ph\u1EA9m OCOP v\xF9ng tr\u1ED3ng", category: "product_tasting", dateLabel: "15/02/2027 \xB7 09:00\u201312:00", locationLabel: "Qu\u1EADn 3 (DEMO)", capacity: 50, registeredCountDemo: 12, estimatedBudgetVnd: 5e6, status: "DRAFT", descriptionVi: "G\u1EB7p g\u1EE1 \u0111\u1EA1i di\u1EC7n h\u1EE3p t\xE1c x\xE3 v\xE0 t\xECm hi\u1EC3u quy tr\xECnh truy xu\u1EA5t Product Passport.", isFreeToJoin: true }
];
var SEED_FUND_LEDGER = [
  { id: "fl-01", eventId: "fund-init-q4", period: "2026-Q4", type: "ALLOCATION_SIM", amountVnd: 25e6, policyVersion: "DRAFT-FUND-0.1", actor: "usr-finance-01", approver: "usr-owner-preview", reason: "M\xF4 ph\u1ECFng ng\xE2n s\xE1ch qu\u1EF9 t\u1EEB l\u1EE3i nhu\u1EADn th\u01B0\u01A1ng m\u1EA1i r\xF2ng \u0111\u1EE7 \u0111i\u1EC1u ki\u1EC7n (kh\xF4ng ph\u1EA3i ti\u1EC1n th\u1EADt).", createdAt: "2026-12-01T09:00:00Z" },
  { id: "fl-02", eventId: "fund-ev-01", period: "2026-Q4", type: "COMMITMENT_SIM", amountVnd: 45e5, policyVersion: "DRAFT-FUND-0.1", actor: "usr-owner-preview", approver: "usr-finance-01", reason: "T\u1EA1m gi\u1EEF ng\xE2n s\xE1ch cho Workshop ti\xEAu d\xF9ng th\xF4ng minh (DEMO).", createdAt: "2026-12-12T10:00:00Z" },
  { id: "fl-03", eventId: "fund-neg-lock", period: "2026-Q3-NEG", type: "REJECTED_LOCK", amountVnd: 0, policyVersion: "DRAFT-FUND-0.1", actor: "system_guard", reason: "Kh\xF3a tr\xEDch l\u1EADp v\xEC l\u1EE3i nhu\u1EADn th\u01B0\u01A1ng m\u1EA1i k\u1EF3 th\u1EED nghi\u1EC7m <= 0 (Nguy\xEAn t\u1EAFc kh\xF4ng tr\xEDch t\u1EEB GMV hay ti\u1EC1n \u0111\u0103ng k\xFD).", createdAt: "2026-11-15T15:00:00Z" }
];
var SEED_FUND_REQUESTS = [
  { id: "fr-01", title: "Ng\xE0y cu\u1ED1i tu\u1EA7n xanh: Thu gom t\xE1i ch\u1EBF", programType: "environment", requestedVnd: 6e6, period: "2027-Q1", makerId: "usr-owner-preview", makerName: "Qu\u1EA3n l\xFD c\u1ED9ng \u0111\u1ED3ng (DEMO)", status: "PENDING_CHECKER", note: "Ch\u1EDD Finance Checker \u0111\u1ED1i chi\u1EBFu qu\u1EF9 kh\u1EA3 d\u1EE5ng v\xE0 duy\u1EC7t.", createdAt: "2026-12-27T08:30:00Z" },
  { id: "fr-02", title: "\u0110\u1EC1 xu\u1EA5t v\u01B0\u1EE3t tr\u1EA7n ng\xE2n s\xE1ch (Test case)", programType: "workshop", requestedVnd: 99e6, period: "2027-Q1", makerId: "usr-owner-preview", makerName: "Qu\u1EA3n l\xFD c\u1ED9ng \u0111\u1ED3ng (DEMO)", status: "REJECTED", checkerId: "usr-finance-01", note: "T\u1EEB ch\u1ED1i t\u1EF1 \u0111\u1ED9ng: v\u01B0\u1EE3t ng\xE2n s\xE1ch kh\u1EA3 d\u1EE5ng c\u1EE7a qu\u1EF9 m\xF4 ph\u1ECFng.", createdAt: "2026-12-20T09:00:00Z" }
];
var SEED_TICKETS = [
  { id: "tk-01", code: "CS-2612-01", userId: "usr-customer-a", userName: "Nguy\u1EC5n Minh An (DEMO)", category: "reward", refCode: "NX2612-0998", subject: "Th\u1EAFc m\u1EAFc v\xEC sao \u0111i\u1EC3m \u0111\u01A1n h\xE0ng NX2612-0998 b\u1ECB thu h\u1ED3i", status: "RESOLVED", priority: "normal", messages: [{ sender: "Nguy\u1EC5n Minh An (DEMO)", role: "customer", text: "M\xECnh th\u1EA5y b\u1ECB tr\u1EEB 40 \u0111i\u1EC3m tr\xEAn l\u1ECBch s\u1EED.", at: "2026-12-15T14:00:00Z" }, { sender: "CSKH NEXA (DEMO)", role: "support", text: "\u0110i\u1EC3m \u0111\u01B0\u1EE3c \u0111i\u1EC1u ch\u1EC9nh t\u1EF1 \u0111\u1ED9ng theo b\xFAt to\xE1n \u0111\u1EA3o khi \u0111\u01A1n h\xE0ng ho\xE0n tr\u1EA3 1 s\u1EA3n ph\u1EA9m (ledger b\u1EA5t bi\u1EBFn, kh\xF4ng s\u1EEDa tay s\u1ED1 d\u01B0).", at: "2026-12-15T15:20:00Z" }], createdAt: "2026-12-15T14:00:00Z" },
  { id: "tk-02", code: "CS-2612-02", userId: "usr-customer-b", userName: "Tr\u1EA7n Thu H\xE0 (DEMO)", category: "passport", refCode: "p-orya-st25", subject: "\u0110\u1EC1 ngh\u1ECB x\xE1c minh th\xEAm s\u1ED1 l\xF4 v\u1EE5 m\u1EDBi cho g\u1EA1o ST25", status: "OPEN", priority: "normal", messages: [{ sender: "Tr\u1EA7n Thu H\xE0 (DEMO)", role: "customer", text: "T\xF4i mu\u1ED1n xem th\xEAm ng\xE0y xay x\xE1t m\u1EDBi nh\u1EA5t.", at: "2026-12-28T08:00:00Z" }], createdAt: "2026-12-28T08:00:00Z" }
];
var SEED_GROWTH_METRICS = [
  { id: "m-01", key: "signup_success_rate", group: "acquisition", labelVi: "T\u1EF7 l\u1EC7 \u0111\u0103ng k\xFD th\xE0nh c\xF4ng", formulaVi: "COUNT(\u0111\u0103ng k\xFD x\xE1c minh th\xE0nh c\xF4ng) / COUNT(b\u1EAFt \u0111\u1EA7u \u0111\u0103ng k\xFD One-Touch)", unit: "pct", demoValue: 74.5, targetValue: 82, source: "auth_identities (DEMO)", owner: "Product", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" },
  { id: "m-02", key: "first_purchase_rate", group: "activation", labelVi: "T\u1EF7 l\u1EC7 mua h\xE0ng \u0111\u1EA7u ti\xEAn", formulaVi: "Kh\xE1ch c\xF3 \u0111\u01A1n \u0111\u1EA7u ti\xEAn COMPLETED trong 14 ng\xE0y / T\u1ED5ng kh\xE1ch m\u1EDBi", unit: "pct", demoValue: 38.4, targetValue: 45, source: "orders + users (DEMO)", owner: "Growth", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" },
  { id: "m-03", key: "repeat_purchase_rate", group: "retention", labelVi: "T\u1EF7 l\u1EC7 kh\xE1ch quay l\u1EA1i", formulaVi: "Kh\xE1ch c\xF3 \u2265 2 \u0111\u01A1n COMPLETED / T\u1ED5ng kh\xE1ch eligible", unit: "pct", demoValue: 34.2, targetValue: 40, source: "orders (DEMO)", owner: "Retention", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" },
  { id: "m-04", key: "message_open_reply_rate", group: "retention", labelVi: "T\u1EF7 l\u1EC7 m\u1EDF & ph\u1EA3n h\u1ED3i tin nh\u1EAFn", formulaVi: "COUNT(OPENED + REPLIED) / COUNT(tin g\u1EEDi h\u1EE3p l\u1EC7 c\xF3 opt-in)", unit: "pct", demoValue: 46.8, targetValue: 55, source: "notification_log (DEMO)", owner: "CRM / Connect", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" },
  { id: "m-05", key: "zalo_conversion_rate", group: "activation", labelVi: "T\u1EF7 l\u1EC7 chuy\u1EC3n \u0111\u1ED5i t\u1EEB Zalo", formulaVi: "\u0110\u01A1n h\xE0ng ph\xE1t sinh t\u1EEB Zalo Login / OA opt-in \xF7 T\u1ED5ng phi\xEAn Zalo", unit: "pct", demoValue: 18.6, targetValue: 25, source: "zalo_oauth + notification_log (DEMO)", owner: "CRM / Connect", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" },
  { id: "m-06", key: "referral_rate", group: "advocacy", labelVi: "T\u1EF7 l\u1EC7 gi\u1EDBi thi\u1EC7u b\u1EA1n b\xE8", formulaVi: "Kh\xE1ch chia s\u1EBB m\xE3 c\xF3 \u2265 1 ng\u01B0\u1EDDi m\u1EDBi h\u1EE3p l\u1EC7 / T\u1ED5ng kh\xE1ch ho\u1EA1t \u0111\u1ED9ng", unit: "pct", demoValue: 22, targetValue: 30, source: "referral_edges (DEMO)", owner: "Community", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" },
  { id: "m-07", key: "cac_full_cost", group: "unit_economics", labelVi: "Chi ph\xED thu h\xFAt kh\xE1ch h\xE0ng (CAC)", formulaVi: "T\u1ED5ng chi ph\xED acquisition attributable / Kh\xE1ch m\u1EDBi giao d\u1ECBch ho\xE0n t\u1EA5t", unit: "vnd", demoValue: 48500, targetValue: 45e3, source: "campaign_spends / orders (DEMO)", owner: "Finance", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" },
  { id: "m-08", key: "customer_ltv", group: "unit_economics", labelVi: "Gi\xE1 tr\u1ECB v\xF2ng \u0111\u1EDDi kh\xE1ch h\xE0ng (LTV)", formulaVi: "Bi\xEAn \u0111\xF3ng g\xF3p TB/\u0111\u01A1n \xD7 T\u1EA7n su\u1EA5t mua/n\u0103m \xD7 Th\u1EDDi gian g\u1EAFn b\xF3 d\u1EF1 ki\u1EBFn", unit: "vnd", demoValue: 642e3, targetValue: 85e4, source: "finance ledger (DEMO)", owner: "Finance", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" },
  { id: "m-09", key: "gmv_demo", group: "commerce", labelVi: "GMV (kh\xF4ng ph\u1EA3i l\u1EE3i nhu\u1EADn)", formulaVi: "SUM(total_vnd c\xE1c \u0111\u01A1n ch\u01B0a h\u1EE7y/ho\xE0n)", unit: "vnd", demoValue: 1842e4, targetValue: 3e7, source: "orders (DEMO)", owner: "Commerce", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" },
  { id: "m-10", key: "community_available_budget", group: "community", labelVi: "Qu\u1EF9 c\u1ED9ng \u0111\u1ED3ng kh\u1EA3 d\u1EE5ng (m\xF4 ph\u1ECFng)", formulaVi: "ALLOCATION_SIM - COMMITMENT_SIM - DISBURSEMENT_SIM + RELEASE_SIM", unit: "vnd", demoValue: 205e5, targetValue: null, source: "fund_ledger (DEMO)", owner: "Finance", freshness: "C\u1EADp nh\u1EADt demo", realValueNote: "0 \u20AB (ch\xEDnh s\xE1ch ch\u01B0a duy\u1EC7t)" }
];
var SEED_NOTIFICATION_LOGS = [
  {
    id: "ntf-001",
    idempotencyKey: "ntf:seed:welcome-a",
    userId: "usr-customer-a",
    channel: "in_app",
    topic: "welcome",
    title: "Ch\xE0o m\u1EEBng \u0111\u1EBFn v\u1EDBi NEXA LIFE",
    previewBody: "NEXA ID c\u1EE7a b\u1EA1n l\xE0 NX-26A001. B\u1EA1n c\xF3 th\u1EC3 qu\u1EA3n l\xFD th\xF4ng b\xE1o v\xE0 \u0111\u1ED3ng \xFD nh\u1EADn tin b\u1EA5t k\u1EF3 l\xFAc n\xE0o.",
    deliveryStatus: "OPENED",
    reason: "Ng\u01B0\u1EDDi d\xF9ng \u0111\xE3 b\u1EADt th\xF4ng b\xE1o In-App cho ch\u1EE7 \u0111\u1EC1 welcome.",
    createdAt: "2026-12-20T08:05:00Z"
  },
  {
    id: "ntf-002",
    idempotencyKey: "ntf:seed:order-1002",
    userId: "usr-customer-a",
    channel: "in_app",
    topic: "orderUpdates",
    title: "C\u1EADp nh\u1EADt \u0111\u01A1n NX2612-1002 (DEMO)",
    previewBody: "\u0110\u01A1n h\xE0ng \u0111ang tr\xEAn \u0111\u01B0\u1EDDng giao (m\xF4 ph\u1ECFng).",
    deliveryStatus: "SIMULATED_IN_APP",
    reason: "Th\xF4ng b\xE1o trong \u1EE9ng d\u1EE5ng m\xF4 ph\u1ECFng \u2014 kh\xF4ng g\u1ECDi d\u1ECBch v\u1EE5 g\u1EEDi tin b\xEAn ngo\xE0i.",
    createdAt: "2026-12-28T07:31:00Z"
  },
  {
    id: "ntf-003",
    idempotencyKey: "ntf:seed:zalo-promo-blocked",
    userId: "usr-customer-a",
    channel: "zalo_oa",
    topic: "personalizedOffers",
    zaloTemplateTag: "PROMOTION",
    title: "\u01AFu \u0111\xE3i \u0111\u1ECBnh k\u1EF3 gia \u0111\xECnh (B\u1ECA CH\u1EB6N)",
    previewBody: "\u0110\xE3 ch\u1EB7n g\u1EEDi qua Zalo OA v\xEC ch\u01B0a c\xF3 s\u1EF1 \u0111\u1ED3ng \xFD qu\u1EA3ng c\xE1o Zalo r\xF5 r\xE0ng.",
    deliveryStatus: "BLOCKED_NO_CONSENT",
    reason: "Cung c\u1EA5p email/S\u0110T kh\xF4ng \u0111\u1ED3ng ngh\u0129a v\u1EDBi \u0111\u1ED3ng \xFD nh\u1EADn tin khuy\u1EBFn m\xE3i tr\xEAn Zalo OA.",
    createdAt: "2026-12-28T10:12:00Z"
  },
  {
    id: "ntf-004",
    idempotencyKey: "ntf:seed:email-gate-locked",
    userId: "usr-customer-a",
    channel: "email",
    topic: "reorderReminders",
    title: "Nh\u1EAFc mua l\u1EA1i g\u1EA1o ST25 (C\u1ED4NG KH\xD3A)",
    previewBody: "M\xF4 ph\u1ECFng ki\u1EC3m tra tr\u01B0\u1EDBc khi g\u1EEDi email th\u1EADt.",
    deliveryStatus: "BLOCKED_GATE_LOCKED",
    reason: "C\u1ED5ng g\u1EEDi tin th\u1EADt (lifecycleOutboundEnabled) \u0111ang t\u1EAFt ch\u1EDD TIM ph\xEA duy\u1EC7t.",
    createdAt: "2026-12-28T14:00:00Z"
  }
];
var SEED_GROWTH_CAMPAIGNS = [
  { id: "gc-01", name: "QR qu\u1EA7y t\u1EA1p h\xF3a B\xECnh Th\u1EA1nh (Pilot m\u1EABu)", channel: "qr_packaging", status: "SIMULATED_ACTIVE", budgetVnd: 2e6, spentDemoVnd: 68e4, attributedOrdersDemo: 14, owner: "Partner Ops", note: "Theo d\xF5i l\u01B0\u1EE3t qu\xE9t QR h\u1EE3p l\u1EC7, kh\xF4ng auto opt-in." },
  { id: "gc-02", name: "B\u1ED9 n\u1ED9i dung n\u1EA5u \u0103n t\u1EEB g\u1EA1o ST25", channel: "social_content", status: "DRAFT", budgetVnd: 15e5, spentDemoVnd: 0, attributedOrdersDemo: 0, owner: "Content", note: "Ch\u1EDD duy\u1EC7t quy\u1EC1n h\xECnh \u1EA3nh tr\u01B0\u1EDBc khi \u0111\u0103ng." },
  { id: "gc-03", name: "Workshop ti\xEAu d\xF9ng th\xF4ng minh th\xE1ng 1", channel: "community", status: "BUDGET_REVIEW", budgetVnd: 45e5, spentDemoVnd: 0, attributedOrdersDemo: 0, owner: "Community", note: "\u0110\u1EE3i Finance Checker x\xE1c nh\u1EADn ngu\u1ED3n l\u1EE3i nhu\u1EADn h\u1EE3p l\u1EC7." },
  { id: "gc-04", name: "Organic SEO trang s\u1EA3n ph\u1EA9m (KH\xD3A)", channel: "organic_seo", status: "PAUSED", budgetVnd: 0, spentDemoVnd: 0, attributedOrdersDemo: 0, owner: "Growth", note: "Kh\xF3a do c\u1EDD indexingEnabled = false trong giai \u0111o\u1EA1n pilot." }
];
var SEED_TOKEN_LAB = {
  status: "RESEARCH_LOCKED",
  maxSupply: 1e8,
  allocatedTotal: 0,
  cumulativeMinted: 0,
  circulatingSupply: 0,
  burnedTotal: 0,
  pools: [
    { name: "Community & Consumer Study Pool (DEMO)", allocated: 0, minted: 0, note: "Ch\u01B0a ch\u1ED1t t\u1EF7 l\u1EC7 ph\xE2n b\u1ED5 \u2014 PENDING_APPROVAL" },
    { name: "Ecosystem Reserve Study Pool (DEMO)", allocated: 0, minted: 0, note: "Kh\xF4ng t\u1EF1 pre-mint cho Owner hay b\u1EA5t k\u1EF3 v\xED n\xE0o" }
  ],
  ledger: []
};
var SEED_FAQS = [
  { id: "faq-1", category: "shopping", questionVi: "T\xF4i c\xF3 c\u1EA7n \u0111\u0103ng nh\u1EADp \u0111\u1EC3 xem gi\xE1 v\xE0 s\u1EA3n ph\u1EA9m kh\xF4ng?", answerVi: "Kh\xF4ng. B\u1EA1n c\xF3 th\u1EC3 duy\u1EC7t to\xE0n b\u1ED9 c\u1EEDa h\xE0ng, so s\xE1nh gi\xE1 theo \u0111\u01A1n v\u1ECB, x\xE2y d\u1EF1ng gi\u1ECF nhu c\u1EA7u v\xE0 xem gian h\xE0ng m\u1EABu ngay l\u1EADp t\u1EE9c m\xE0 kh\xF4ng c\u1EA7n t\xE0i kho\u1EA3n.", questionEn: "Do I need to sign in to browse prices?", answerEn: "No. Guests can browse the full catalog, compare unit prices, build Smart Baskets, and preview shops without signing in." },
  { id: "faq-2", category: "shop", questionVi: "M\u1EDF NEXA Shop c\xF3 b\u1EAFt bu\u1ED9c nh\u1EADp kho hay mua g\xF3i kh\xF4ng?", answerVi: "Theo \u0111\u1ECBnh h\u01B0\u1EDBng \u0111\xE3 x\xE1c nh\u1EADn, NEXA Shop t\u1EA1p h\xF3a/v\u0103n ph\xF2ng kh\xF4ng \xE9p nh\u1EADp h\xE0ng v\xE0 kh\xF4ng y\xEAu c\u1EA7u mua g\xF3i \u0111\u1EA7u v\xE0o. B\u1EA3n nh\xE1p gian h\xE0ng c\u1EA7n \u0111\u01B0\u1EE3c duy\u1EC7t tr\u01B0\u1EDBc khi hi\u1EC3n th\u1ECB c\xF4ng khai.", questionEn: "Does opening a NEXA Shop require inventory purchase?", answerEn: "No mandatory inventory purchase or upfront fee is required. Draft shops require approval before going public." },
  { id: "faq-3", category: "rewards", questionVi: "\u0110i\u1EC3m Point trong NEXA c\xF3 r\xFAt th\xE0nh ti\u1EC1n m\u1EB7t \u0111\u01B0\u1EE3c kh\xF4ng?", answerVi: "Kh\xF4ng. Trong b\u1EA3n preview, \u0111i\u1EC3m ch\u1EC9 l\xE0 m\xF4 ph\u1ECFng minh b\u1EA1ch theo s\u1ED5 c\xE1i b\u1EA5t bi\u1EBFn. Chuy\u1EC3n \u0111\u1ED5i Coin, r\xFAt ti\u1EC1n m\u1EB7t v\xE0 c\xE1c ch\xEDnh s\xE1ch th\u01B0\u1EDFng F1/F2 \u0111\u1EC1u \u0111ang \u1EDF tr\u1EA1ng th\xE1i ch\u1EDD ph\xEA duy\u1EC7t.", questionEn: "Can Points be withdrawn as cash?", answerEn: "No. Points are transparent simulated records. Coin conversion, cash withdrawal, and F1/F2 active reward rules remain locked pending approval." },
  { id: "faq-4", category: "token", questionVi: "NEXA Token 100.000.000 \u0111\xE3 ph\xE1t h\xE0nh ch\u01B0a?", answerVi: "Ch\u01B0a. \u0110\xE2y ch\u1EC9 l\xE0 \u0111\u1ECBnh h\u01B0\u1EDBng tr\u1EA7n t\u1ED5ng cung t\u1ED1i \u0111a trong nghi\xEAn c\u1EE9u Giai \u0111o\u1EA1n 3 (RESEARCH_LOCKED). Ch\u01B0a ph\xE1t h\xE0nh, ch\u01B0a m\u1EDF chuy\u1EC3n \u0111\u1ED5i v\xE0 kh\xF4ng c\xF3 cam k\u1EBFt gi\xE1 tr\u1ECB hay thanh kho\u1EA3n.", questionEn: "Has the 100,000,000 NEXA Token been issued?", answerEn: "No. It is strictly a maximum supply cap study for Phase 3 (RESEARCH_LOCKED), with zero issued tokens." },
  { id: "faq-5", category: "services", questionVi: "C\xE1c ti\u1EC7m d\u1ECBch v\u1EE5 trong m\u1EE5c Xung quanh c\xF3 ph\u1EA3i \u0111\u1ED1i t\xE1c th\u1EADt kh\xF4ng?", answerVi: "Hi\u1EC7n t\u1EA1i to\xE0n b\u1ED9 ti\u1EC7m c\u1EAFt t\xF3c, gas, s\u1EEDa ch\u1EEFa, \u0111\u1ED3 \u0103n tr\xEAn b\u1EA3n preview l\xE0 d\u1EEF li\u1EC7u DEMO t\u1ED5ng h\u1EE3p \u0111\u1EC3 ki\u1EC3m th\u1EED quy tr\xECnh \u0111\u1EB7t l\u1ECBch v\xE0 b\xE1o gi\xE1.", questionEn: "Are local service providers live?", answerEn: "Currently all local providers in Preview are synthetic demo entries used to validate booking and quote workflows." },
  { id: "faq-6", category: "community", questionVi: "Qu\u1EF9 c\u1ED9ng \u0111\u1ED3ng NEXA l\u1EA5y ti\u1EC1n t\u1EEB \u0111\xE2u?", answerVi: "Qu\u1EF9 \u0111\u01B0\u1EE3c thi\u1EBFt k\u1EBF \u0111\u1EC3 tr\xEDch t\u1EEB m\u1ED9t ph\u1EA7n l\u1EE3i nhu\u1EADn th\u01B0\u01A1ng m\u1EA1i th\u1EF1c t\u1EBF \u0111\u1EE7 \u0111i\u1EC1u ki\u1EC7n sau \u0111\u1ED1i so\xE1t (t\u1EF7 l\u1EC7 ch\u01B0a ch\u1ED1t). Tuy\u1EC7t \u0111\u1ED1i kh\xF4ng l\u1EA5y t\u1EEB ti\u1EC1n \u0111\u0103ng k\xFD t\xE0i kho\u1EA3n, tuy\u1EC3n ng\u01B0\u1EDDi hay token sale.", questionEn: "How is the Community Impact Fund funded?", answerEn: "It is designed to draw solely from reconciled eligible commercial profit (percentage pending approval), never from sign-up fees or recruitment." }
];
var SEED_OWNER_MATRIX = [
  { layer: "App RBAC (Super Admin)", target: "taminhnghia.com@gmail.com", status: "PENDING_VERIFICATION", evidence: "C\u1EA7n bootstrap g\u1EAFn v\u1EDBi Supabase Auth User ID \u0111\xE3 x\xE1c minh tr\xEAn server." },
  { layer: "GitHub Repository", target: "Owner / Admin", status: "NOT_CHECKED", evidence: "Ch\u01B0a k\u1EBFt n\u1ED1i repo t\u1EEB m\xF4i tr\u01B0\u1EDDng preview n\xE0y." },
  { layer: "Vercel Team / Project", target: "Owner", status: "NOT_CHECKED", evidence: "Ch\u01B0a c\xF3 token/quy\u1EC1n truy c\u1EADp Vercel trong sandbox." },
  { layer: "Supabase Org / Project", target: "Owner (Free tier, Singapore)", status: "NOT_CHECKED", evidence: "Ch\u01B0a c\u1EA5u h\xECnh SUPABASE_URL & service role." },
  { layer: "PayOS Merchant", target: "\u0110\xFAng ch\u1EE7 th\u1EC3 ph\xE1p l\xFD h\u1EE3p l\u1EC7", status: "LOCKED", evidence: "Ch\u1EDD h\u1EE3p \u0111\u1ED3ng & ki\u1EC3m th\u1EED sandbox h\u1EE3p l\u1EC7." }
];

// src/shared/i18n.ts
function formatUnitPrice(priceVnd, unitType, unitQty) {
  if (!unitQty || unitQty <= 0) return "";
  const perUnit = Math.round(priceVnd / unitQty);
  const labelMap = {
    kg: "kg",
    l: "l\xEDt",
    goi: "g\xF3i",
    chai: "chai",
    hop: "h\u1ED9p",
    thung: "th\xF9ng",
    combo: "combo"
  };
  return `${new Intl.NumberFormat("vi-VN").format(perUnit)} \u20AB/${labelMap[unitType] ?? unitType}`;
}

// server/authProviders.ts
import crypto from "node:crypto";
var PKCE_TTL_MS = 10 * 60 * 1e3;
var pkceStates = /* @__PURE__ */ new Map();
function generateNexaId() {
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `NX-${random}`;
}
function createDefaultCommunicationPrefs(now = (/* @__PURE__ */ new Date()).toISOString()) {
  return {
    channels: {
      inApp: true,
      email: false,
      zaloOa: false
      // NEVER implied from email or phone; explicit opt-in required
    },
    topics: {
      welcome: true,
      orderUpdates: true,
      personalizedOffers: false,
      reorderReminders: false,
      rewardsUpdates: false,
      communityUpdates: false
    },
    maxMessagesPerWeek: 3,
    unsubscribedAll: false,
    policyVersion: "CONNECT-CONSENT-1.0",
    updatedAt: now
  };
}
function isProviderConfigured(provider) {
  switch (provider) {
    case "guest":
      return true;
    case "google":
      return Boolean(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET);
    case "zalo":
      return Boolean(
        process.env.ZALO_APP_ID && process.env.ZALO_APP_SECRET && process.env.ZALO_CALLBACK_URL
      );
    case "phone_otp":
      return Boolean(process.env.SMS_OTP_PROVIDER && process.env.SMS_OTP_API_KEY);
    case "email_otp":
      return Boolean(process.env.EMAIL_PROVIDER && process.env.EMAIL_API_KEY && process.env.EMAIL_FROM);
    default:
      return false;
  }
}
function getRequiredEnvKeys(provider) {
  switch (provider) {
    case "google":
      return ["GOOGLE_OAUTH_CLIENT_ID", "GOOGLE_OAUTH_CLIENT_SECRET"];
    case "zalo":
      return ["ZALO_APP_ID", "ZALO_APP_SECRET", "ZALO_CALLBACK_URL"];
    case "phone_otp":
      return ["SMS_OTP_PROVIDER", "SMS_OTP_API_KEY"];
    case "email_otp":
      return ["EMAIL_PROVIDER", "EMAIL_API_KEY", "EMAIL_FROM"];
    default:
      return [];
  }
}
function getAuthProviderStatuses() {
  const googleCfg = isProviderConfigured("google");
  const zaloCfg = isProviderConfigured("zalo");
  const phoneCfg = isProviderConfigured("phone_otp");
  const emailCfg = isProviderConfigured("email_otp");
  return [
    {
      id: "google",
      labelVi: "Google One Tap / OAuth",
      labelEn: "Google One Tap / OAuth",
      status: googleCfg ? "CONFIGURED" : "NOT_CONFIGURED",
      verificationLevel: googleCfg ? "ENV_CONFIGURED_UNVERIFIED" : "NOT_CONFIGURED",
      officialFlowNote: "Google Identity Services / OAuth 2.0 Authorization Code qua Supabase Auth.",
      requiredEnvKeys: getRequiredEnvKeys("google")
    },
    {
      id: "zalo",
      labelVi: "Zalo Login (OAuth v4 + PKCE)",
      labelEn: "Zalo Login (OAuth v4 + PKCE)",
      status: zaloCfg ? "CONFIGURED" : "NOT_CONFIGURED",
      verificationLevel: zaloCfg ? "ENV_CONFIGURED_UNVERIFIED" : "NOT_CONFIGURED",
      officialFlowNote: "Ch\xEDnh th\u1EE9c oauth.zaloapp.com/v4/permission v\u1EDBi code_challenge S256 & state \u0111\u01A1n d\xF9ng.",
      requiredEnvKeys: getRequiredEnvKeys("zalo"),
      pkceStorageNote: "MEMORY_PREVIEW_ONLY (c\u1EA7n chuy\u1EC3n sang b\u1EA3ng oauth_pkce_states tr\xEAn Supabase khi ch\u1EA1y serverless production)."
    },
    {
      id: "phone_otp",
      labelVi: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i OTP",
      labelEn: "Phone OTP",
      status: phoneCfg ? "CONFIGURED" : "NOT_CONFIGURED",
      verificationLevel: phoneCfg ? "ENV_CONFIGURED_UNVERIFIED" : "NOT_CONFIGURED",
      officialFlowNote: "X\xE1c th\u1EF1c OTP m\u1ED9t l\u1EA7n kh\xF4ng c\u1EA7n m\u1EADt kh\u1EA9u (ch\u1EDD k\u1EBFt n\u1ED1i SMS/ZBS OTP provider).",
      requiredEnvKeys: getRequiredEnvKeys("phone_otp")
    },
    {
      id: "email_otp",
      labelVi: "Email Magic Link / OTP",
      labelEn: "Email Magic Link / OTP",
      status: emailCfg ? "CONFIGURED" : "NOT_CONFIGURED",
      verificationLevel: emailCfg ? "ENV_CONFIGURED_UNVERIFIED" : "NOT_CONFIGURED",
      officialFlowNote: "\u0110\u0103ng nh\u1EADp qua li\xEAn k\u1EBFt x\xE1c minh ho\u1EB7c m\xE3 OTP g\u1EEDi t\u1EDBi email (kh\xF4ng b\u1EAFt bu\u1ED9c m\u1EADt kh\u1EA9u).",
      requiredEnvKeys: getRequiredEnvKeys("email_otp")
    },
    {
      id: "guest",
      labelVi: "Ti\u1EBFp t\u1EE5c v\u1EDBi Guest Mode",
      labelEn: "Continue as Guest",
      status: "READY_GUEST",
      verificationLevel: "GUEST_LOCAL",
      officialFlowNote: "Kh\xE1m ph\xE1 s\u1EA3n ph\u1EA9m, so s\xE1nh gi\xE1 v\xE0 l\u1EADp gi\u1ECF h\xE0ng ngay kh\xF4ng c\u1EA7n t\xE0i kho\u1EA3n.",
      requiredEnvKeys: []
    }
  ];
}
function generateCodeVerifier() {
  return crypto.randomBytes(32).toString("base64url");
}
function generateCodeChallenge(codeVerifier) {
  return crypto.createHash("sha256").update(codeVerifier).digest("base64url");
}
function purgeExpiredPkceStates(now = Date.now()) {
  for (const [k, rec] of pkceStates.entries()) {
    if (rec.expiresAt <= now) {
      pkceStates.delete(k);
    }
  }
}
function createPkceState(provider, linkUserId) {
  purgeExpiredPkceStates();
  const state = crypto.randomBytes(24).toString("base64url");
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);
  pkceStates.set(state, {
    state,
    provider,
    codeVerifier,
    linkUserId,
    expiresAt: Date.now() + PKCE_TTL_MS
  });
  return { state, codeVerifier, codeChallenge };
}
function consumePkceState(state, provider) {
  purgeExpiredPkceStates();
  if (!state) return null;
  for (const [storedKey, rec] of pkceStates.entries()) {
    const a = Buffer.from(storedKey);
    const b = Buffer.from(state);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      pkceStates.delete(storedKey);
      if (rec.provider !== provider || rec.expiresAt <= Date.now()) {
        return null;
      }
      return rec;
    }
  }
  return null;
}
function buildZaloAuthorizeUrl(state, codeChallenge) {
  const appId = process.env.ZALO_APP_ID || "";
  const redirectUri = process.env.ZALO_CALLBACK_URL || "";
  const url = new URL("https://oauth.zaloapp.com/v4/permission");
  url.searchParams.set("app_id", appId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("code_challenge", codeChallenge);
  url.searchParams.set("state", state);
  return url.toString();
}
function isZaloOaConfigured() {
  return Boolean(process.env.ZALO_OA_ID && process.env.ZALO_OA_ACCESS_TOKEN);
}
function verifyZaloWebhookSignature(rawBody, providedSignature) {
  const secret = process.env.ZALO_OA_WEBHOOK_SECRET;
  if (!secret) {
    return { ok: false, reason: "SECRET_NOT_CONFIGURED" };
  }
  if (!providedSignature) {
    return { ok: false, reason: "SIGNATURE_MISSING" };
  }
  const cleanProvided = providedSignature.replace(/^mac=/i, "").trim();
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(cleanProvided, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: "SIGNATURE_MISMATCH" };
  }
  return { ok: true, reason: "VERIFIED" };
}

// server/store.ts
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}
function hashPassword(password) {
  const salt = crypto2.randomBytes(16).toString("hex");
  const hash = crypto2.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actual = crypto2.scryptSync(password, salt, 32);
  const expected = Buffer.from(expectedHex, "hex");
  if (actual.length !== expected.length) return false;
  return crypto2.timingSafeEqual(actual, expected);
}
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}
var SESSION_TTL_MS = 24 * 60 * 60 * 1e3;
var OWNER_EMAIL = (process.env.NEXA_OWNER_EMAIL || "taminhnghia.com@gmail.com").toLowerCase();
function createInitialState() {
  const modeEnv = process.env.APP_MODE;
  const appMode = modeEnv === "LIVE_PILOT" || modeEnv === "COMMERCIAL_LIVE" ? modeEnv : "PREVIEW_DEMO";
  return {
    appMode,
    flags: clone(DEFAULT_FEATURE_FLAGS),
    categories: clone(SEED_CATEGORIES),
    brands: clone(SEED_BRANDS),
    suppliers: clone(SEED_SUPPLIERS),
    warehouses: clone(SEED_WAREHOUSES),
    products: clone(SEED_PRODUCTS),
    combos: clone(SEED_COMBOS),
    vouchers: clone(SEED_VOUCHERS),
    users: clone(SEED_USERS),
    passwordHashes: {},
    shops: clone(SEED_SHOPS),
    partnerApplications: clone(SEED_PARTNER_APPS),
    serviceCategories: clone(SEED_SERVICE_CATEGORIES),
    serviceProviders: clone(SEED_SERVICE_PROVIDERS),
    bookings: clone(SEED_BOOKINGS),
    orders: clone(SEED_ORDERS),
    rewardLedger: clone(SEED_REWARD_LEDGER),
    rewardPolicies: clone(SEED_REWARD_POLICIES),
    movements: clone(SEED_MOVEMENTS),
    academy: clone(SEED_ACADEMY),
    communityEvents: clone(SEED_COMMUNITY_EVENTS),
    eventRegistrations: [],
    fundLedger: clone(SEED_FUND_LEDGER),
    fundRequests: clone(SEED_FUND_REQUESTS),
    tickets: clone(SEED_TICKETS),
    growthMetrics: clone(SEED_GROWTH_METRICS),
    growthCampaigns: clone(SEED_GROWTH_CAMPAIGNS),
    notificationLogs: clone(SEED_NOTIFICATION_LOGS),
    tokenLab: clone(SEED_TOKEN_LAB),
    faqs: clone(SEED_FAQS),
    auditEvents: [
      {
        id: "aud-init",
        actorId: "system",
        actorName: "NEXA Bootstrap",
        actorRole: "system",
        action: "SYSTEM_BOOT",
        resource: "preview_sandbox",
        outcome: "SUCCESS",
        detail: `Kh\u1EDFi t\u1EA1o ch\u1EBF \u0111\u1ED9 ${appMode}. To\xE0n b\u1ED9 c\u1ED5ng th\u01B0\u01A1ng m\u1EA1i/t\xE0i ch\xEDnh m\u1EB7c \u0111\u1ECBnh OFF.`,
        at: (/* @__PURE__ */ new Date()).toISOString()
      }
    ],
    analyticsDedup: /* @__PURE__ */ new Set(),
    analyticsEvents: [],
    referralEdges: [
      { childUserId: "usr-customer-b", parentUserId: "usr-customer-a", createdAt: "2026-11-18T08:00:00Z" }
    ],
    sessions: /* @__PURE__ */ new Map()
  };
}
var NexaStore = class {
  constructor() {
    this.state = createInitialState();
  }
  resetDemo() {
    const existingSessions = new Map(this.state.sessions);
    this.state = createInitialState();
    for (const [tok, sess] of existingSessions.entries()) {
      if (!sess.isDemoSession && sess.expiresAt > Date.now() && this.state.users.some((u) => u.id === sess.userId)) {
        this.state.sessions.set(tok, sess);
      }
    }
    this.recordAudit("system", "Reset Demo", "system", "DEMO_RESET", "preview_sandbox", "SUCCESS", "\u0110\xE3 kh\xF4i ph\u1EE5c to\xE0n b\u1ED9 d\u1EEF li\u1EC7u DEMO v\xE0 c\xF4 l\u1EADp/h\u1EE7y c\xE1c phi\xEAn demo c\u0169.");
  }
  getOwnerEmail() {
    return OWNER_EMAIL;
  }
  isRealSupabaseConfigured() {
    return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
  }
  isPayOSConfigured() {
    return Boolean(process.env.PAYOS_CLIENT_ID && process.env.PAYOS_API_KEY && process.env.PAYOS_CHECKSUM_KEY);
  }
  recordAudit(actorId, actorName, actorRole, action, resource, outcome, detail) {
    this.state.auditEvents.unshift({
      id: `aud-${crypto2.randomUUID().slice(0, 8)}`,
      actorId,
      actorName,
      actorRole,
      action,
      resource,
      outcome,
      detail,
      at: (/* @__PURE__ */ new Date()).toISOString()
    });
    if (this.state.auditEvents.length > 250) {
      this.state.auditEvents.length = 250;
    }
  }
  createSession(userId) {
    const user = this.state.users.find((u) => u.id === userId);
    const now = Date.now();
    const token = crypto2.randomBytes(24).toString("base64url");
    this.state.sessions.set(token, {
      token,
      userId,
      isDemoSession: Boolean(user?.isDemo),
      createdAt: now,
      expiresAt: now + SESSION_TTL_MS
    });
    return token;
  }
  getUserByToken(token) {
    if (!token) return void 0;
    const rec = this.state.sessions.get(token);
    if (!rec) return void 0;
    if (rec.expiresAt <= Date.now()) {
      this.state.sessions.delete(token);
      return void 0;
    }
    if (rec.isDemoSession && this.state.appMode !== "PREVIEW_DEMO") {
      this.state.sessions.delete(token);
      return void 0;
    }
    return this.state.users.find((u) => u.id === rec.userId);
  }
  deleteSession(token) {
    this.state.sessions.delete(token);
  }
  hasRole(user, allowed) {
    if (!user) return false;
    return user.roles.some((r) => allowed.includes(r));
  }
  findSku(skuId) {
    for (const p of this.state.products) {
      const s = p.skus.find((k) => k.id === skuId);
      if (s) return { product: p, sku: s };
    }
    return void 0;
  }
  quoteCart(items, voucherCode) {
    const warnings = [];
    const lines = [];
    let subtotalVnd = 0;
    for (const item of items) {
      const qty = Math.max(1, Math.min(99, Math.floor(item.quantity)));
      const found = this.findSku(item.skuId);
      if (!found) {
        warnings.push(`Kh\xF4ng t\xECm th\u1EA5y SKU ${item.skuId}.`);
        continue;
      }
      const { product, sku } = found;
      const availableStock = Math.max(0, sku.stockQty - sku.reservedQty);
      const inStock = availableStock >= qty;
      if (!inStock) {
        warnings.push(`${product.nameVi} (${sku.label}) ch\u1EC9 c\xF2n ${availableStock} s\u1EA3n ph\u1EA9m kh\u1EA3 d\u1EE5ng.`);
      }
      const lineTotalVnd = sku.priceVnd * qty;
      subtotalVnd += lineTotalVnd;
      lines.push({
        skuId: sku.id,
        productId: product.id,
        productNameVi: product.nameVi,
        skuLabel: sku.label,
        unitPriceVnd: sku.priceVnd,
        unitPricePerStdLabel: formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity),
        quantity: qty,
        lineTotalVnd,
        availableStock,
        inStock
      });
    }
    let voucherDiscountVnd = 0;
    let appliedCode;
    const normalized = (voucherCode || "").trim().toUpperCase();
    if (normalized) {
      const voucher = this.state.vouchers.find((v) => v.code === normalized && v.activeInDemo);
      if (!voucher) {
        warnings.push(`M\xE3 \u01B0u \u0111\xE3i "${normalized}" kh\xF4ng h\u1EE3p l\u1EC7 trong b\u1EA3n DEMO.`);
      } else if (subtotalVnd < voucher.minSubtotalVnd) {
        warnings.push(`M\xE3 "${normalized}" y\xEAu c\u1EA7u \u0111\u01A1n t\u1ED1i thi\u1EC3u ${voucher.minSubtotalVnd.toLocaleString("vi-VN")} \u20AB.`);
      } else {
        voucherDiscountVnd = voucher.discountVnd;
        appliedCode = voucher.code;
      }
    }
    const shippingFeeVnd = subtotalVnd === 0 ? 0 : subtotalVnd >= 35e4 ? 0 : 25e3;
    const totalVnd = Math.max(0, subtotalVnd - voucherDiscountVnd + shippingFeeVnd);
    return {
      lines,
      subtotalVnd,
      voucherCode: appliedCode,
      voucherDiscountVnd,
      shippingFeeVnd,
      totalVnd,
      warnings,
      demoNote: "Gi\xE1, t\u1ED3n kho v\xE0 voucher \u0111\u01B0\u1EE3c t\xEDnh v\xE0 x\xE1c minh ph\xEDa m\xE1y ch\u1EE7 (integer VND)."
    };
  }
  getRewardSummary(userId) {
    const entries = this.state.rewardLedger.filter((e) => e.userId === userId);
    const sum = (status, unit = "POINT") => entries.filter((e) => e.unit === unit && e.status === status).reduce((acc, e) => acc + (e.direction === "CREDIT" ? e.amount : -e.amount), 0);
    return {
      pending: sum("PENDING"),
      available: sum("AVAILABLE"),
      redeemed: sum("REDEEMED"),
      expired: sum("EXPIRED"),
      reversed: entries.filter((e) => e.status === "REVERSED").reduce((acc, e) => acc + e.amount, 0),
      coinSandbox: 0,
      entries: entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      disclaimer: "S\u1ED1 d\u01B0 \u0111\u01B0\u1EE3c t\xEDnh t\u1EEB s\u1ED5 c\xE1i append-only (m\xF4 ph\u1ECFng). Point ch\u01B0a c\xF3 gi\xE1 tr\u1ECB ti\u1EC1n t\u1EC7 ho\u1EB7c quy\u1EC1n r\xFAt ti\u1EC1n."
    };
  }
  computeFundBalance() {
    let allocated = 0;
    let committed = 0;
    let disbursed = 0;
    let released = 0;
    for (const e of this.state.fundLedger) {
      if (e.type === "ALLOCATION_SIM") allocated += e.amountVnd;
      if (e.type === "COMMITMENT_SIM") committed += e.amountVnd;
      if (e.type === "DISBURSEMENT_SIM") disbursed += e.amountVnd;
      if (e.type === "RELEASE_SIM") released += e.amountVnd;
    }
    const available = Math.max(0, allocated - committed - disbursed + released);
    return { allocated, committed, disbursed, released, available };
  }
  attributeReferral(childUserId, referralCode) {
    const code = referralCode.trim().toUpperCase();
    const child = this.state.users.find((u) => u.id === childUserId);
    if (!child) return { ok: false, error: "Kh\xF4ng t\xECm th\u1EA5y ng\u01B0\u1EDDi d\xF9ng." };
    if (!child.consents.referralAttribution) {
      return { ok: false, error: "C\u1EA7n s\u1EF1 \u0111\u1ED3ng \xFD (opt-in consent) tr\u01B0\u1EDBc khi g\u1EAFn ngu\u1ED3n gi\u1EDBi thi\u1EC7u." };
    }
    const parent = this.state.users.find((u) => u.referralCode.toUpperCase() === code);
    if (!parent) return { ok: false, error: "M\xE3 gi\u1EDBi thi\u1EC7u kh\xF4ng t\u1ED3n t\u1EA1i." };
    if (parent.id === child.id) return { ok: false, error: "Ch\u1EB7n t\u1EF1 gi\u1EDBi thi\u1EC7u b\u1EA3n th\xE2n (self-referral)." };
    let cursor = parent.id;
    const visited = /* @__PURE__ */ new Set([child.id]);
    let steps = 0;
    while (cursor && steps < 10) {
      if (visited.has(cursor)) {
        return { ok: false, error: "Ch\u1EB7n v\xF2ng l\u1EB7p gi\u1EDBi thi\u1EC7u (cycle detected)." };
      }
      visited.add(cursor);
      const edge = this.state.referralEdges.find((e) => e.childUserId === cursor);
      cursor = edge?.parentUserId;
      steps += 1;
    }
    const existing = this.state.referralEdges.find((e) => e.childUserId === child.id);
    if (existing) {
      return { ok: false, error: "T\xE0i kho\u1EA3n \u0111\xE3 c\xF3 ngu\u1ED3n gi\u1EDBi thi\u1EC7u; vui l\xF2ng g\u1EEDi y\xEAu c\u1EA7u h\u1ED7 tr\u1EE3 \u0111\u1EC3 thay \u0111\u1ED5i theo ch\xEDnh s\xE1ch." };
    }
    this.state.referralEdges.push({ childUserId: child.id, parentUserId: parent.id, createdAt: (/* @__PURE__ */ new Date()).toISOString() });
    child.referredByUserId = parent.id;
    this.recordAudit(child.id, child.name, child.activeRole, "REFERRAL_ATTRIBUTED", parent.referralCode, "SUCCESS", "Ghi nh\u1EADn li\xEAn k\u1EBFt t\u1EF1 nguy\u1EC7n (gi\u1EDBi h\u1EA1n t\u1ED1i \u0111a F1\u2013F2, kh\xF4ng th\u01B0\u1EDFng \u0111\u0103ng k\xFD).");
    return { ok: true, depth: Math.min(2, steps + 1) };
  }
  simulateTokenAction(type, poolName, amount, idempotencyKey, note, actor) {
    const cleanAmt = Math.floor(amount);
    if (!Number.isFinite(cleanAmt) || cleanAmt <= 0) {
      return { ok: false, error: "S\u1ED1 l\u01B0\u1EE3ng ph\u1EA3i l\xE0 s\u1ED1 nguy\xEAn d\u01B0\u01A1ng.", state: this.state.tokenLab };
    }
    if (this.state.tokenLab.ledger.some((e) => e.idempotencyKey === idempotencyKey)) {
      return { ok: false, error: "S\u1EF1 ki\u1EC7n b\u1ECB tr\xF9ng idempotency key (\u0111\xE3 ch\u1EB7n double-spend).", state: this.state.tokenLab };
    }
    const lab = this.state.tokenLab;
    const pool = lab.pools.find((p) => p.name === poolName);
    if (!pool) return { ok: false, error: "Kh\xF4ng t\xECm th\u1EA5y pool m\xF4 ph\u1ECFng.", state: lab };
    if (type === "ALLOCATE_POOL") {
      if (lab.allocatedTotal + cleanAmt > lab.maxSupply) {
        return { ok: false, error: `T\u1EEB ch\u1ED1i: v\u01B0\u1EE3t tr\u1EA7n t\u1ED5ng cung \u0111\u1ECBnh h\u01B0\u1EDBng ${lab.maxSupply.toLocaleString("vi-VN")}.`, state: lab };
      }
      pool.allocated += cleanAmt;
      lab.allocatedTotal += cleanAmt;
    } else if (type === "SIM_MINT") {
      if (lab.cumulativeMinted + cleanAmt > lab.maxSupply) {
        return { ok: false, error: "T\u1EEB ch\u1ED1i: cumulative minted v\u01B0\u1EE3t hard cap 100.000.000 (burn kh\xF4ng h\u1ED3i sinh quy\u1EC1n mint).", state: lab };
      }
      if (pool.minted + cleanAmt > pool.allocated) {
        return { ok: false, error: "T\u1EEB ch\u1ED1i: v\u01B0\u1EE3t h\u1EA1n m\u1EE9c pool \u0111\xE3 ph\xE2n b\u1ED5 trong sandbox.", state: lab };
      }
      pool.minted += cleanAmt;
      lab.cumulativeMinted += cleanAmt;
      lab.circulatingSupply += cleanAmt;
    } else if (type === "SIM_REDEEM") {
      if (lab.circulatingSupply < cleanAmt) {
        return { ok: false, error: "T\u1EEB ch\u1ED1i: s\u1ED1 d\u01B0 l\u01B0u h\xE0nh m\xF4 ph\u1ECFng kh\xF4ng \u0111\u1EE7 (kh\xF4ng cho \xE2m).", state: lab };
      }
      lab.circulatingSupply -= cleanAmt;
    } else if (type === "SIM_BURN") {
      if (lab.circulatingSupply < cleanAmt) {
        return { ok: false, error: "T\u1EEB ch\u1ED1i: kh\xF4ng th\u1EC3 burn v\u01B0\u1EE3t circulating supply m\xF4 ph\u1ECFng.", state: lab };
      }
      lab.circulatingSupply -= cleanAmt;
      lab.burnedTotal += cleanAmt;
    }
    lab.ledger.unshift({
      id: `tl-${crypto2.randomUUID().slice(0, 8)}`,
      idempotencyKey,
      type,
      poolName,
      amount: cleanAmt,
      note: note || "M\xF4 ph\u1ECFng n\u1ED9i b\u1ED9 \u2014 kh\xF4ng c\xF3 gi\xE1 tr\u1ECB ti\u1EC1n t\u1EC7",
      actor: actor.name,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    this.recordAudit(actor.id, actor.name, actor.activeRole, `TOKEN_LAB_${type}`, poolName, "SUCCESS", `DEMO ${cleanAmt} units (${idempotencyKey})`);
    return { ok: true, state: lab };
  }
  getReadiness() {
    const isProd = this.state.appMode === "COMMERCIAL_LIVE";
    const supabaseEnvPresent = this.isRealSupabaseConfigured();
    const payosEnvPresent = this.isPayOSConfigured();
    const zaloOaEnvPresent = isZaloOaConfigured();
    const verifiedRead = false;
    const verifiedWrite = false;
    const storageMode = "MEMORY_PREVIEW_ONLY";
    const gates = {
      database: {
        status: supabaseEnvPresent ? "ENV_ONLY_UNVERIFIED" : "NOT_CONFIGURED",
        verifiedRead,
        verifiedWrite,
        storageMode,
        note: "Adapter hi\u1EC7n ch\u1EA1y tr\xEAn b\u1ED9 nh\u1EDB t\u1EA1m PREVIEW_DEMO; c\xF3 bi\u1EBFn m\xF4i tr\u01B0\u1EDDng ch\u01B0a \u0111\u1ED3ng ngh\u0129a \u0111\xE3 x\xE1c minh \u0111\u1ECDc/ghi Postgres."
      },
      auth: {
        status: supabaseEnvPresent ? "ENV_ONLY_UNVERIFIED" : "DEMO_ONLY",
        note: "Demo personas ch\u1EC9 d\xF9ng trong PREVIEW_DEMO. Owner/Admin b\u1ECB kh\xF3a kh\u1ECFi demo login."
      },
      ownerVerification: {
        status: "PENDING_VERIFICATION",
        ownerEmail: OWNER_EMAIL,
        note: "C\u1EA7n x\xE1c minh Auth UUID server-side v\xE0 quy\u1EC1n Owner t\u1EA1i GitHub/Vercel/Supabase."
      },
      payment: {
        status: payosEnvPresent ? "ENV_ONLY_UNVERIFIED" : "SIMULATOR_ONLY",
        note: "realPaymentsEnabled = false."
      },
      zaloOa: {
        status: zaloOaEnvPresent ? "ENV_ONLY_UNVERIFIED" : "NOT_CONFIGURED",
        note: "lifecycleOutboundEnabled = false; kh\xF4ng g\u1EEDi tin th\u1EADt tr\u01B0\u1EDBc khi TIM duy\u1EC7t."
      },
      storage: {
        status: supabaseEnvPresent ? "ENV_ONLY_UNVERIFIED" : "NOT_CONFIGURED",
        note: "Private bucket ch\u01B0a k\u1EBFt n\u1ED1i v\xE0 ch\u01B0a x\xE1c minh quy\u1EC1n truy c\u1EADp."
      },
      logistics3pl: { status: "MANUAL_DEMO", note: "Adapter th\u1EE7 c\xF4ng/m\xF4 ph\u1ECFng \u0111ang d\xF9ng." },
      aiProvider: { status: "DISABLED_FREE_LOCAL", note: "Deterministic local Vietnamese FAQ/intent engine \u0111ang ch\u1EA1y mi\u1EC5n ph\xED." },
      policyApproval: { status: "PENDING_APPROVAL", note: "Ch\xEDnh s\xE1ch F1/F2, Coin, Token, Qu\u1EF9 c\u1ED9ng \u0111\u1ED3ng \u0111\u1EC1u ch\u01B0a ch\u1ED1t." },
      commercial: { status: this.state.flags.commercialActivated ? "ACTIVE" : "LOCKED", note: "Ch\u01B0a \u0111\u01B0\u1EE3c TIM k\xEDch ho\u1EA1t th\u01B0\u01A1ng m\u1EA1i." }
    };
    const readyForProduction = Boolean(
      supabaseEnvPresent && verifiedRead && verifiedWrite && payosEnvPresent && this.state.flags.commercialActivated && isProd
    );
    return {
      appMode: this.state.appMode,
      storageMode,
      verifiedRead,
      verifiedWrite,
      readyForProduction,
      checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
      gates,
      flags: this.state.flags,
      ownerMatrix: SEED_OWNER_MATRIX
    };
  }
  ensureNexaId(user) {
    if (!user.nexaId) {
      let candidate = generateNexaId();
      while (this.state.users.some((u) => u.nexaId === candidate)) {
        candidate = generateNexaId();
      }
      user.nexaId = candidate;
    }
    return user.nexaId;
  }
  ensureCommunicationPrefs(user) {
    if (!user.communicationPrefs) {
      user.communicationPrefs = createDefaultCommunicationPrefs();
    }
    return user.communicationPrefs;
  }
  sendConnectNotificationPreview(input) {
    const user = this.state.users.find((u) => u.id === input.userId);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const idempotencyKey = input.idempotencyKey || `ntf:${input.userId}:${input.channel}:${input.topic}:${Date.now()}`;
    const existing = this.state.notificationLogs.find((e) => e.idempotencyKey === idempotencyKey);
    if (existing) return existing;
    if (!user) {
      const entry2 = {
        id: `ntf-${crypto2.randomUUID().slice(0, 8)}`,
        idempotencyKey,
        userId: input.userId,
        channel: input.channel,
        topic: input.topic,
        zaloTemplateTag: input.zaloTemplateTag,
        title: input.title,
        previewBody: input.previewBody,
        deliveryStatus: "BLOCKED_NO_CONSENT",
        reason: "Kh\xF4ng t\xECm th\u1EA5y t\xE0i kho\u1EA3n ng\u01B0\u1EDDi nh\u1EADn.",
        createdAt: now
      };
      this.state.notificationLogs.unshift(entry2);
      return entry2;
    }
    const prefs = this.ensureCommunicationPrefs(user);
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1e3;
    const sentThisWeek = this.state.notificationLogs.filter(
      (n) => n.userId === user.id && (n.deliveryStatus === "SIMULATED_IN_APP" || n.deliveryStatus === "OPENED" || n.deliveryStatus === "REPLIED") && Date.parse(n.createdAt) >= weekAgo
    ).length;
    let deliveryStatus = "SIMULATED_IN_APP";
    let reason = "Th\xF4ng b\xE1o trong \u1EE9ng d\u1EE5ng m\xF4 ph\u1ECFng h\u1EE3p l\u1EC7 (kh\xF4ng g\u1EEDi ra ngo\xE0i).";
    if (prefs.unsubscribedAll) {
      deliveryStatus = "BLOCKED_UNSUBSCRIBED";
      reason = "Kh\xE1ch h\xE0ng \u0111\xE3 h\u1EE7y \u0111\u0103ng k\xFD to\xE0n b\u1ED9 th\xF4ng b\xE1o kh\xF4ng thi\u1EBFt y\u1EBFu.";
    } else if (input.channel === "zalo_oa" && !prefs.channels.zaloOa) {
      deliveryStatus = "BLOCKED_NO_CONSENT";
      reason = "Ch\u01B0a c\xF3 s\u1EF1 \u0111\u1ED3ng \xFD nh\u1EADn tin qua Zalo OA (cung c\u1EA5p S\u0110T/email kh\xF4ng suy di\u1EC5n th\xE0nh \u0111\u1ED3ng \xFD Zalo).";
    } else if (input.channel === "email" && !prefs.channels.email) {
      deliveryStatus = "BLOCKED_NO_CONSENT";
      reason = "Kh\xE1ch h\xE0ng ch\u01B0a b\u1EADt k\xEAnh nh\u1EADn Email.";
    } else if (input.channel === "in_app" && !prefs.channels.inApp) {
      deliveryStatus = "BLOCKED_NO_CONSENT";
      reason = "Kh\xE1ch h\xE0ng \u0111\xE3 t\u1EAFt th\xF4ng b\xE1o trong \u1EE9ng d\u1EE5ng.";
    } else if (!prefs.topics[input.topic]) {
      deliveryStatus = "BLOCKED_NO_CONSENT";
      reason = `Kh\xE1ch h\xE0ng ch\u01B0a \u0111\u0103ng k\xFD ch\u1EE7 \u0111\u1EC1 "${input.topic}".`;
    } else if (sentThisWeek >= prefs.maxMessagesPerWeek) {
      deliveryStatus = "BLOCKED_FREQ_CAP";
      reason = `\u0110\u1EA1t gi\u1EDBi h\u1EA1n t\u1EA7n su\u1EA5t t\u1ED1i \u0111a ${prefs.maxMessagesPerWeek} tin/tu\u1EA7n.`;
    } else if (input.channel !== "in_app" && !this.state.flags.lifecycleOutboundEnabled) {
      deliveryStatus = "BLOCKED_GATE_LOCKED";
      reason = "C\u1ED5ng g\u1EEDi tin th\u1EADt (lifecycleOutboundEnabled) \u0111ang t\u1EAFt ch\u1EDD ph\xEA duy\u1EC7t c\u1EE7a TIM.";
    }
    const entry = {
      id: `ntf-${crypto2.randomUUID().slice(0, 8)}`,
      idempotencyKey,
      userId: user.id,
      channel: input.channel,
      topic: input.topic,
      zaloTemplateTag: input.channel === "zalo_oa" ? input.zaloTemplateTag || "CUSTOMER_CARE" : void 0,
      title: input.title,
      previewBody: input.previewBody,
      deliveryStatus,
      reason,
      createdAt: now
    };
    this.state.notificationLogs.unshift(entry);
    if (this.state.notificationLogs.length > 300) {
      this.state.notificationLogs.length = 300;
    }
    this.recordAudit(user.id, user.name, user.activeRole, `CONNECT_${deliveryStatus}`, `${input.channel}:${input.topic}`, deliveryStatus === "SIMULATED_IN_APP" ? "SUCCESS" : "LOCKED", reason);
    return entry;
  }
  getConnectAnalytics() {
    const users = this.state.users;
    const logs = this.state.notificationLogs;
    const inAppOptIn = users.filter((u) => this.ensureCommunicationPrefs(u).channels.inApp && !this.ensureCommunicationPrefs(u).unsubscribedAll).length;
    const emailOptIn = users.filter((u) => this.ensureCommunicationPrefs(u).channels.email && !this.ensureCommunicationPrefs(u).unsubscribedAll).length;
    const zaloOaOptIn = users.filter((u) => this.ensureCommunicationPrefs(u).channels.zaloOa && !this.ensureCommunicationPrefs(u).unsubscribedAll).length;
    const unsubscribedCount = users.filter((u) => this.ensureCommunicationPrefs(u).unsubscribedAll).length;
    return {
      totalUsersDemo: users.length,
      inAppOptIn,
      emailOptIn,
      zaloOaOptIn,
      unsubscribedCount,
      totalMessagesLogged: logs.length,
      simulatedSent: logs.filter((l) => l.deliveryStatus === "SIMULATED_IN_APP" || l.deliveryStatus === "OPENED" || l.deliveryStatus === "REPLIED").length,
      blockedNoConsent: logs.filter((l) => l.deliveryStatus === "BLOCKED_NO_CONSENT").length,
      blockedFreqCap: logs.filter((l) => l.deliveryStatus === "BLOCKED_FREQ_CAP").length,
      blockedGateLocked: logs.filter((l) => l.deliveryStatus === "BLOCKED_GATE_LOCKED").length,
      blockedUnsubscribed: logs.filter((l) => l.deliveryStatus === "BLOCKED_UNSUBSCRIBED").length,
      zaloOaConfigured: isZaloOaConfigured(),
      lifecycleOutboundEnabled: this.state.flags.lifecycleOutboundEnabled
    };
  }
  queryAssistant(rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    const suggestions = [];
    if (!q) {
      return {
        mode: "DETERMINISTIC_LOCAL_ENGINE",
        disclaimer: "Tr\u1EE3 l\xFD n\u1ED9i b\u1ED9 ch\u1EA1y b\u1EB1ng b\u1ED9 l\u1ECDc c\u1EE5c b\u1ED9 mi\u1EC5n ph\xED (kh\xF4ng g\u1ECDi API AI tr\u1EA3 ph\xED).",
        reply: 'B\u1EA1n c\xF3 th\u1EC3 n\xF3i ho\u1EB7c nh\u1EADp: "mua g\u1EA1o ST25", "c\xE0 ph\xEA phin", "gi\u1ECF \u0111\u1ED3 gia \u0111\xECnh", "c\u1EAFt t\xF3c g\u1EA7n t\xF4i", "g\u1ECDi gas", "s\u1EEDa m\xE1y l\u1EA1nh", "xem \u0111i\u1EC3m c\u1EE7a t\xF4i".',
        suggestions: []
      };
    }
    if (/(giỏ|gia đình|văn phòng|khu trọ|combo|basket)/i.test(q)) {
      suggestions.push({
        kind: "action",
        id: "act-smart-basket",
        title: "M\u1EDF Smart Basket \u2014 L\u1EADp gi\u1ECF theo nhu c\u1EA7u",
        subtitle: "Gia \u0111\xECnh / V\u0103n ph\xF2ng / Khu tr\u1ECD / C\xE1 nh\xE2n",
        reason: "G\u1EE3i \xFD theo s\u1ED1 ng\u01B0\u1EDDi, quy c\xE1ch v\xE0 ng\xE2n s\xE1ch b\u1EA1n t\u1EF1 nh\u1EADp.",
        ctaLabel: "M\u1EDF ngay",
        href: "/smart-basket"
      });
    }
    if (/(điểm|reward|quyền lợi|coin|token)/i.test(q)) {
      suggestions.push({
        kind: "action",
        id: "act-rewards",
        title: "Xem S\u1ED5 c\xE1i Quy\u1EC1n l\u1EE3i (DEMO)",
        subtitle: "Ph\xE2n bi\u1EC7t pending / available / reversed",
        reason: "Minh b\u1EA1ch ngu\u1ED3n ph\xE1t sinh t\u1EEBng \u0111i\u1EC3m, ch\u01B0a quy \u0111\u1ED5i ti\u1EC1n m\u1EB7t.",
        ctaLabel: "Xem \u0111i\u1EC3m",
        href: "/rewards"
      });
    }
    if (/(mua lại|đơn trước|reorder|lịch sử đơn)/i.test(q)) {
      suggestions.push({
        kind: "action",
        id: "act-orders",
        title: "Xem \u0111\u01A1n h\xE0ng & Mua l\u1EA1i nhanh",
        subtitle: "Ki\u1EC3m tra l\u1EA1i gi\xE1 v\xE0 t\u1ED3n kho tr\u01B0\u1EDBc khi ch\u1ED1t",
        reason: "Lu\xF4n hi\u1EC3n th\u1ECB ch\xEAnh l\u1EC7ch gi\xE1/ph\xED \u0111\u1EC3 b\u1EA1n duy\u1EC7t tr\u01B0\u1EDBc.",
        ctaLabel: "Xem \u0111\u01A1n h\xE0ng",
        href: "/orders"
      });
    }
    const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
    for (const p of this.state.products) {
      const hay = `${p.nameVi} ${p.nameEn} ${p.specSummary} ${p.categorySlug}`.toLowerCase();
      if (tokens.some((t) => hay.includes(t))) {
        const sku = p.skus[0];
        suggestions.push({
          kind: "product",
          id: p.id,
          title: p.nameVi,
          subtitle: `${sku.label} \xB7 ${formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}`,
          reason: `Kh\u1EDBp t\u1EEB kh\xF3a "${rawQuery.trim()}" \xB7 T\u1ED3n kho DEMO: ${sku.stockQty}`,
          ctaLabel: "Xem s\u1EA3n ph\u1EA9m",
          href: `/products/${p.id}`,
          priceLabel: `${sku.priceVnd.toLocaleString("vi-VN")} \u20AB`
        });
      }
      if (suggestions.length >= 5) break;
    }
    if (suggestions.length < 5) {
      for (const sp of this.state.serviceProviders) {
        const hay = `${sp.name} ${sp.categorySlug} ${sp.descriptionVi} ${sp.offerings.map((o) => o.titleVi).join(" ")}`.toLowerCase();
        if (tokens.some((t) => hay.includes(t)) || q.includes("c\u1EAFt t\xF3c") && sp.categorySlug === "cat-toc" || q.includes("gas") && sp.categorySlug === "goi-gas" || q.includes("m\xE1y l\u1EA1nh") && sp.categorySlug === "sua-chua") {
          const off = sp.offerings[0];
          suggestions.push({
            kind: "service",
            id: sp.id,
            title: sp.name,
            subtitle: `${sp.district} \xB7 ${off.titleVi}`,
            reason: "D\u1ECBch v\u1EE5 \u0111\u1ECBa ph\u01B0\u01A1ng DEMO \xB7 C\u1EA7n b\u1EA1n x\xE1c nh\u1EADn tr\u01B0\u1EDBc khi \u0111\u1EB7t",
            ctaLabel: off.pricingMode === "QUOTE_REQUIRED" ? "Y\xEAu c\u1EA7u b\xE1o gi\xE1" : "Xem & \u0111\u1EB7t l\u1ECBch",
            href: `/services/provider/${sp.slug}`,
            priceLabel: off.priceVnd ? `T\u1EEB ${off.priceVnd.toLocaleString("vi-VN")} \u20AB` : "C\u1EA7n b\xE1o gi\xE1"
          });
        }
        if (suggestions.length >= 5) break;
      }
    }
    if (suggestions.length < 5) {
      for (const f of this.state.faqs) {
        if (tokens.some((t) => `${f.questionVi} ${f.answerVi}`.toLowerCase().includes(t))) {
          suggestions.push({
            kind: "faq",
            id: f.id,
            title: f.questionVi,
            subtitle: f.answerVi,
            reason: "T\u1EEB Trung t\xE2m tr\u1EE3 gi\xFAp NEXA",
            ctaLabel: "M\u1EDF tr\u1EE3 gi\xFAp",
            href: "/help"
          });
        }
        if (suggestions.length >= 5) break;
      }
    }
    return {
      mode: "DETERMINISTIC_LOCAL_ENGINE",
      disclaimer: "K\u1EBFt qu\u1EA3 tra c\u1EE9u n\u1ED9i b\u1ED9 t\u1EEB d\u1EEF li\u1EC7u DEMO (kh\xF4ng g\u1ECDi AI tr\u1EA3 ph\xED, kh\xF4ng t\u1EF1 th\u1EF1c hi\u1EC7n \u0111\u1EB7t h\xE0ng).",
      reply: suggestions.length > 0 ? `T\xECm th\u1EA5y ${suggestions.length} g\u1EE3i \xFD ph\xF9 h\u1EE3p cho "${rawQuery.trim()}". Vui l\xF2ng ki\u1EC3m tra th\xF4ng tin tr\u01B0\u1EDBc khi thao t\xE1c.` : `Ch\u01B0a t\xECm th\u1EA5y m\u1EE5c kh\u1EDBp ch\xEDnh x\xE1c cho "${rawQuery.trim()}". B\u1EA1n th\u1EED t\xECm "g\u1EA1o", "c\xE0 ph\xEA", "s\u1EEFa", "c\u1EAFt t\xF3c", "gas" ho\u1EB7c "m\xE1y l\u1EA1nh".`,
      suggestions
    };
  }
};
var store = new NexaStore();

// server/app.ts
var PUBLIC_DEMO_IDS = /* @__PURE__ */ new Set(["usr-customer-a", "usr-customer-b"]);
var isPublicDemoPersona = (user) => user.isDemo && !user.isOwnerBootstrap && PUBLIC_DEMO_IDS.has(user.id) && user.roles.every((role) => role === "customer" || role === "creator");
var canViewCostPrice = (user) => Boolean(user && store.hasRole(user, ["superadmin", "admin", "finance"]));
function sanitizeProductPublic(product) {
  return {
    ...product,
    skus: product.skus.map(({ costVnd: _costVnd, ...publicSku }) => publicSku)
  };
}
function sanitizeOrderForUser(order, user) {
  if (canViewCostPrice(user)) return order;
  return {
    ...order,
    items: order.items.map(({ costVnd: _costVnd, ...publicItem }) => publicItem)
  };
}
var app = express();
app.disable("x-powered-by");
app.use(
  express.json({
    limit: "1mb",
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString("utf8");
    }
  })
);
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  if (!store.state.flags.indexingEnabled) {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
  }
  next();
});
function getBearerUser(req) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return void 0;
  const token = auth.slice(7).trim();
  return store.getUserByToken(token);
}
function requireAuth(req, res) {
  const user = getBearerUser(req);
  if (!user) {
    res.status(401).json({ error: "AUTH_REQUIRED", message: "Vui l\xF2ng \u0111\u0103ng nh\u1EADp \u0111\u1EC3 th\u1EF1c hi\u1EC7n thao t\xE1c n\xE0y." });
    return null;
  }
  return user;
}
function requireRole(req, res, roles) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (!store.hasRole(user, roles)) {
    store.recordAudit(user.id, user.name, user.activeRole, "ACCESS_DENIED", req.path, "DENIED", `Thi\u1EBFu quy\u1EC1n: ${roles.join(", ")}`);
    res.status(403).json({ error: "FORBIDDEN", message: "B\u1EA1n kh\xF4ng c\xF3 quy\u1EC1n truy c\u1EADp ch\u1EE9c n\u0103ng n\xE0y." });
    return null;
  }
  return user;
}
app.get("/api/health", (_req, res) => {
  res.json({
    status: "OK",
    mode: store.state.appMode,
    demoEnabled: store.state.appMode === "PREVIEW_DEMO",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.get("/api/version", (_req, res) => {
  res.json({
    app: "NEXA-LIFE",
    version: "1.0.0-preview",
    mode: store.state.appMode,
    buildDate: "2026-12-30"
  });
});
app.get("/api/readiness", (req, res) => {
  const report = store.getReadiness();
  const mustFailClosed = req.query.strict === "true" || report.appMode !== "PREVIEW_DEMO";
  if (mustFailClosed && !report.readyForProduction) {
    return res.status(503).json(report);
  }
  return res.json(report);
});
app.get("/api/bootstrap", (_req, res) => {
  const approvedShops = store.state.shops.filter((s) => s.status === "APPROVED_DEMO");
  res.json({
    mode: store.state.appMode,
    flags: store.state.flags,
    categories: store.state.categories,
    brands: store.state.brands,
    products: store.state.products.map(sanitizeProductPublic),
    combos: store.state.combos,
    vouchers: store.state.vouchers,
    shops: approvedShops,
    serviceCategories: store.state.serviceCategories,
    serviceProviders: store.state.serviceProviders.filter((p) => p.verificationStatus !== "SUSPENDED"),
    academy: store.state.academy,
    communityEvents: store.state.communityEvents,
    faqs: store.state.faqs,
    demoPersonas: store.state.appMode === "PREVIEW_DEMO" ? store.state.users.filter(isPublicDemoPersona).map((u) => ({
      id: u.id,
      name: u.name,
      roles: u.roles,
      activeRole: u.activeRole,
      isOwnerBootstrap: Boolean(u.isOwnerBootstrap)
    })) : []
  });
});
app.get("/api/products", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  const categorySlug = typeof req.query.category === "string" ? req.query.category.trim() : "";
  const items = store.state.products.filter((p) => {
    if (categorySlug && p.categorySlug !== categorySlug) return false;
    if (!q) return true;
    const hay = `${p.nameVi} ${p.nameEn} ${p.specSummary}`.toLowerCase();
    return hay.includes(q);
  });
  return res.json({
    products: items.map(sanitizeProductPublic),
    total: items.length
  });
});
app.get("/api/products/:id", (req, res) => {
  const product = store.state.products.find((p) => p.id === req.params.id || p.slug === req.params.id);
  if (!product) {
    return res.status(404).json({ error: "PRODUCT_NOT_FOUND", message: "Kh\xF4ng t\xECm th\u1EA5y s\u1EA3n ph\u1EA9m." });
  }
  return res.json({ product: sanitizeProductPublic(product) });
});
app.get("/api/auth/me", (req, res) => {
  const user = getBearerUser(req);
  if (!user) return res.json({ user: null });
  return res.json({ user });
});
app.post("/api/auth/demo-login", (req, res) => {
  if (store.state.appMode !== "PREVIEW_DEMO") {
    return res.status(403).json({ error: "DEMO_DISABLED", message: "Ch\u1EBF \u0111\u1ED9 persona demo \u0111\xE3 t\u1EAFt ngo\xE0i m\xF4i tr\u01B0\u1EDDng preview." });
  }
  const parsed = z.object({ userId: z.string().min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const user = store.state.users.find((u) => u.id === parsed.data.userId && isPublicDemoPersona(u));
  if (!user) return res.status(404).json({ error: "PERSONA_NOT_FOUND" });
  const token = store.createSession(user.id);
  store.recordAudit(user.id, user.name, user.activeRole, "DEMO_LOGIN", "auth", "SUCCESS", "\u0110\u0103ng nh\u1EADp persona m\xF4 ph\u1ECFng PREVIEW_DEMO");
  return res.json({ token, user });
});
app.post("/api/auth/register", (req, res) => {
  if (process.env.VERCEL === "1") {
    return res.status(503).json({ error: "DURABLE_AUTH_REQUIRED", message: "Ch\u01B0a m\u1EDF \u0111\u0103ng k\xFD t\xE0i kho\u1EA3n th\u1EADt tr\xEAn b\u1EA3n xem tr\u01B0\u1EDBc. Vui l\xF2ng d\xF9ng t\xE0i kho\u1EA3n m\u1EABu." });
  }
  const schema = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    password: z.string().min(6).max(100),
    city: z.string().trim().max(50).optional(),
    district: z.string().trim().max(50).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "INVALID_INPUT", message: "Th\xF4ng tin \u0111\u0103ng k\xFD ch\u01B0a h\u1EE3p l\u1EC7 (m\u1EADt kh\u1EA9u t\u1ED1i thi\u1EC3u 6 k\xFD t\u1EF1)." });
  }
  const emailLower = parsed.data.email.toLowerCase();
  if (emailLower === store.getOwnerEmail()) {
    return res.status(403).json({
      error: "OWNER_PROTECTED",
      message: "T\xE0i kho\u1EA3n Owner ch\u1EC9 \u0111\u01B0\u1EE3c x\xE1c minh qua Supabase Auth ph\xEDa m\xE1y ch\u1EE7."
    });
  }
  if (store.state.users.some((u) => u.email.toLowerCase() === emailLower)) {
    return res.status(409).json({ error: "EMAIL_EXISTS", message: "Email \u0111\xE3 \u0111\u01B0\u1EE3c s\u1EED d\u1EE5ng." });
  }
  const id = `usr-${crypto3.randomUUID().slice(0, 8)}`;
  const now = (/* @__PURE__ */ new Date()).toISOString();
  let nexaId = generateNexaId();
  while (store.state.users.some((u) => u.nexaId === nexaId)) {
    nexaId = generateNexaId();
  }
  const newUser = {
    id,
    nexaId,
    name: parsed.data.name,
    email: emailLower,
    phone: "",
    roles: ["customer"],
    // Always least-privilege
    activeRole: "customer",
    isDemo: store.state.appMode === "PREVIEW_DEMO",
    isVerified: false,
    city: parsed.data.city || "TP.HCM",
    district: parsed.data.district || "B\xECnh Th\u1EA1nh",
    onboardingCompleted: false,
    lastLoginMethod: "password",
    linkedIdentities: [],
    referralCode: `NX-${crypto3.randomBytes(3).toString("hex").toUpperCase()}`,
    consents: {
      marketing: false,
      referralAttribution: false,
      analytics: false,
      locationSharing: false,
      reorderReminders: false,
      updatedAt: now
    },
    communicationPrefs: createDefaultCommunicationPrefs(now),
    createdAt: now
  };
  store.state.users.push(newUser);
  store.state.passwordHashes[id] = hashPassword(parsed.data.password);
  const token = store.createSession(id);
  store.recordAudit(id, newUser.name, "customer", "REGISTER", "auth", "SUCCESS", "\u0110\u0103ng k\xFD t\xE0i kho\u1EA3n m\u1EDBi (quy\u1EC1n customer t\u1ED1i thi\u1EC3u)");
  return res.status(201).json({ token, user: newUser });
});
app.post("/api/auth/login", (req, res) => {
  if (process.env.VERCEL === "1") return res.status(503).json({ error: "DURABLE_AUTH_REQUIRED", message: "\u0110\u0103ng nh\u1EADp th\u1EADt ch\u01B0a \u0111\u01B0\u1EE3c k\xEDch ho\u1EA1t." });
  const schema = z.object({ email: z.string().trim().email(), password: z.string().min(1) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const emailLower = parsed.data.email.toLowerCase();
  const user = store.state.users.find((u) => u.email.toLowerCase() === emailLower);
  if (!user) return res.status(401).json({ error: "INVALID_CREDENTIALS", message: "Email ho\u1EB7c m\u1EADt kh\u1EA9u kh\xF4ng \u0111\xFAng." });
  const storedHash = store.state.passwordHashes[user.id];
  if (!storedHash || !verifyPassword(parsed.data.password, storedHash)) {
    return res.status(401).json({ error: "INVALID_CREDENTIALS", message: "Email ho\u1EB7c m\u1EADt kh\u1EA9u kh\xF4ng \u0111\xFAng. Trong b\u1EA3n DEMO, h\xE3y d\xF9ng n\xFAt ch\u1ECDn Persona." });
  }
  const token = store.createSession(user.id);
  return res.json({ token, user });
});
app.post("/api/auth/logout", (req, res) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith("Bearer ")) {
    store.deleteSession(auth.slice(7).trim());
  }
  return res.json({ ok: true });
});
app.post("/api/auth/switch-role", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const parsed = z.object({ role: z.string() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const target = parsed.data.role;
  if (!user.roles.includes(target)) {
    return res.status(403).json({ error: "ROLE_NOT_GRANTED", message: "B\u1EA1n ch\u01B0a \u0111\u01B0\u1EE3c c\u1EA5p vai tr\xF2 n\xE0y." });
  }
  user.activeRole = target;
  return res.json({ user });
});
app.patch("/api/account/consents", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    marketing: z.boolean().optional(),
    referralAttribution: z.boolean().optional(),
    analytics: z.boolean().optional(),
    locationSharing: z.boolean().optional(),
    reorderReminders: z.boolean().optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  user.consents = { ...user.consents, ...parsed.data, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
  store.recordAudit(user.id, user.name, user.activeRole, "CONSENT_UPDATED", "account", "SUCCESS", JSON.stringify(parsed.data));
  return res.json({ user });
});
app.get("/api/auth/providers", (_req, res) => {
  return res.json({
    providers: getAuthProviderStatuses(),
    pkceStorage: "MEMORY_PREVIEW_ONLY",
    note: "C\xE1c d\u1ECBch v\u1EE5 ch\u01B0a c\u1EA5u h\xECnh bi\u1EBFn m\xF4i tr\u01B0\u1EDDng tr\u1EA3 NOT_CONFIGURED trung th\u1EF1c; d\u1ECBch v\u1EE5 c\xF3 env nh\u01B0ng ch\u01B0a x\xE1c minh tr\u1EA3 ENV_CONFIGURED_UNVERIFIED."
  });
});
app.get("/api/auth/zalo/start", (req, res) => {
  if (!isProviderConfigured("zalo")) {
    return res.status(503).json({
      error: "PROVIDER_NOT_CONFIGURED",
      provider: "zalo",
      requiredEnvKeys: getRequiredEnvKeys("zalo"),
      message: "Zalo Login (OAuth v4 + PKCE) ch\u01B0a \u0111\u01B0\u1EE3c c\u1EA5u h\xECnh tr\xEAn m\xE1y ch\u1EE7. Kh\xF4ng gi\u1EA3 l\u1EADp \u0111\u0103ng nh\u1EADp th\xE0nh c\xF4ng."
    });
  }
  const linkUser = getBearerUser(req);
  const { state, codeChallenge } = createPkceState("zalo", linkUser?.id);
  const authorizeUrl = buildZaloAuthorizeUrl(state, codeChallenge);
  return res.json({ provider: "zalo", authorizeUrl, state });
});
app.get("/api/auth/zalo/callback", async (req, res) => {
  if (!isProviderConfigured("zalo")) {
    return res.status(503).json({
      error: "PROVIDER_NOT_CONFIGURED",
      provider: "zalo",
      message: "Zalo Login ch\u01B0a \u0111\u01B0\u1EE3c c\u1EA5u h\xECnh tr\xEAn m\xE1y ch\u1EE7."
    });
  }
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const state = typeof req.query.state === "string" ? req.query.state : "";
  if (!code || !state) {
    return res.status(400).json({ error: "INVALID_CALLBACK", message: "Thi\u1EBFu code ho\u1EB7c state t\u1EEB Zalo OAuth v4." });
  }
  const pkce = consumePkceState(state, "zalo");
  if (!pkce) {
    return res.status(400).json({ error: "INVALID_STATE", message: "Phi\xEAn x\xE1c th\u1EF1c Zalo h\u1EBFt h\u1EA1n ho\u1EB7c kh\xF4ng h\u1EE3p l\u1EC7." });
  }
  try {
    const body = new URLSearchParams({
      app_id: process.env.ZALO_APP_ID || "",
      code,
      grant_type: "authorization_code",
      code_verifier: pkce.codeVerifier
    });
    const tokenRes = await fetch("https://oauth.zaloapp.com/v4/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        secret_key: process.env.ZALO_APP_SECRET || ""
      },
      body
    });
    if (!tokenRes.ok) {
      return res.status(502).json({ error: "ZALO_EXCHANGE_FAILED", message: "Kh\xF4ng th\u1EC3 trao \u0111\u1ED5i m\xE3 x\xE1c th\u1EF1c Zalo OAuth v4." });
    }
    return res.status(501).json({
      error: "SUPABASE_LINK_REQUIRED",
      message: "\u0110\xE3 x\xE1c th\u1EF1c b\u01B0\u1EDBc OAuth v4 PKCE. C\u1EA7n k\u1EBFt n\u1ED1i Supabase Auth \u0111\u1EC3 t\u1EA1o/li\xEAn k\u1EBFt t\xE0i kho\u1EA3n b\u1EC1n v\u1EEFng."
    });
  } catch {
    return res.status(502).json({ error: "ZALO_NETWORK_ERROR", message: "L\u1ED7i k\u1EBFt n\u1ED1i t\u1EDBi Zalo OAuth v4." });
  }
});
app.post("/api/auth/google/start", (_req, res) => {
  if (!isProviderConfigured("google")) {
    return res.status(503).json({
      error: "PROVIDER_NOT_CONFIGURED",
      provider: "google",
      requiredEnvKeys: getRequiredEnvKeys("google"),
      message: "Google One Tap / OAuth ch\u01B0a \u0111\u01B0\u1EE3c c\u1EA5u h\xECnh. Kh\xF4ng gi\u1EA3 l\u1EADp \u0111\u0103ng nh\u1EADp th\xE0nh c\xF4ng."
    });
  }
  return res.status(501).json({
    error: "SUPABASE_LINK_REQUIRED",
    provider: "google",
    message: "C\u1EA7n ho\xE0n t\u1EA5t li\xEAn k\u1EBFt Supabase Google OAuth provider tr\u01B0\u1EDBc khi \u0111\u0103ng nh\u1EADp th\u1EADt."
  });
});
app.post("/api/auth/otp/phone/request", (req, res) => {
  const parsed = z.object({ phone: z.string().trim().min(8).max(20) }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "INVALID_PHONE", message: "Vui l\xF2ng nh\u1EADp s\u1ED1 \u0111i\u1EC7n tho\u1EA1i h\u1EE3p l\u1EC7." });
  }
  if (!isProviderConfigured("phone_otp")) {
    return res.status(503).json({
      error: "PROVIDER_NOT_CONFIGURED",
      provider: "phone_otp",
      requiredEnvKeys: getRequiredEnvKeys("phone_otp"),
      message: "D\u1ECBch v\u1EE5 g\u1EEDi SMS/ZBS OTP ch\u01B0a \u0111\u01B0\u1EE3c c\u1EA5u h\xECnh. Ch\u01B0a g\u1EEDi m\xE3 x\xE1c th\u1EF1c th\u1EADt."
    });
  }
  return res.status(501).json({
    error: "PROVIDER_NOT_CONNECTED",
    provider: "phone_otp",
    message: "C\u1EA7n ho\xE0n t\u1EA5t t\xEDch h\u1EE3p nh\xE0 cung c\u1EA5p OTP \u0111\u01B0\u1EE3c ph\xEA duy\u1EC7t."
  });
});
app.post("/api/auth/otp/email/request", (req, res) => {
  const parsed = z.object({ email: z.string().trim().email() }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "INVALID_EMAIL", message: "Vui l\xF2ng nh\u1EADp email h\u1EE3p l\u1EC7." });
  }
  if (!isProviderConfigured("email_otp")) {
    return res.status(503).json({
      error: "PROVIDER_NOT_CONFIGURED",
      provider: "email_otp",
      requiredEnvKeys: getRequiredEnvKeys("email_otp"),
      message: "D\u1ECBch v\u1EE5 g\u1EEDi Email Magic Link / OTP ch\u01B0a \u0111\u01B0\u1EE3c c\u1EA5u h\xECnh. Ch\u01B0a g\u1EEDi email th\u1EADt."
    });
  }
  return res.status(501).json({
    error: "PROVIDER_NOT_CONNECTED",
    provider: "email_otp",
    message: "C\u1EA7n ho\xE0n t\u1EA5t t\xEDch h\u1EE3p nh\xE0 cung c\u1EA5p Email \u0111\u01B0\u1EE3c ph\xEA duy\u1EC7t."
  });
});
app.patch("/api/account/profile", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    name: z.string().trim().min(2).max(80).optional(),
    city: z.string().trim().min(2).max(50).optional(),
    district: z.string().trim().min(2).max(50).optional(),
    primaryNeed: z.enum(["family", "personal", "office", "student_room"]).optional(),
    preferredCategories: z.array(z.string().max(40)).max(8).optional(),
    onboardingCompleted: z.boolean().optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "INVALID_PROFILE", message: "Th\xF4ng tin h\u1ED3 s\u01A1 ch\u01B0a h\u1EE3p l\u1EC7." });
  }
  store.ensureNexaId(user);
  if (parsed.data.name !== void 0) user.name = parsed.data.name;
  if (parsed.data.city !== void 0) user.city = parsed.data.city;
  if (parsed.data.district !== void 0) user.district = parsed.data.district;
  if (parsed.data.primaryNeed !== void 0) user.primaryNeed = parsed.data.primaryNeed;
  if (parsed.data.preferredCategories !== void 0) user.preferredCategories = parsed.data.preferredCategories;
  if (parsed.data.onboardingCompleted !== void 0) user.onboardingCompleted = parsed.data.onboardingCompleted;
  store.recordAudit(user.id, user.name, user.activeRole, "PROFILE_UPDATED", user.nexaId, "SUCCESS", "C\u1EADp nh\u1EADt h\u1ED3 s\u01A1 & onboarding (kh\xF4ng y\xEAu c\u1EA7u m\u1EADt kh\u1EA9u)");
  return res.json({ user });
});
app.get("/api/account/identities", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  return res.json({
    nexaId: store.ensureNexaId(user),
    linkedIdentities: user.linkedIdentities || [],
    providers: getAuthProviderStatuses()
  });
});
app.post("/api/account/identities/link-request", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const parsed = z.object({ provider: z.enum(["google", "zalo", "phone_otp", "email_otp"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_PROVIDER" });
  if (!isProviderConfigured(parsed.data.provider)) {
    return res.status(503).json({
      error: "PROVIDER_NOT_CONFIGURED",
      provider: parsed.data.provider,
      requiredEnvKeys: getRequiredEnvKeys(parsed.data.provider),
      message: "C\u1EA7n c\u1EA5u h\xECnh d\u1ECBch v\u1EE5 x\xE1c th\u1EF1c tr\u01B0\u1EDBc khi li\xEAn k\u1EBFt ph\u01B0\u01A1ng th\u1EE9c \u0111\u0103ng nh\u1EADp m\u1EDBi. Kh\xF4ng g\u1ED9p t\xE0i kho\u1EA3n khi ch\u01B0a x\xE1c minh quy\u1EC1n s\u1EDF h\u1EEFu."
    });
  }
  return res.status(501).json({
    error: "VERIFICATION_FLOW_REQUIRED",
    provider: parsed.data.provider,
    message: "C\u1EA7n ho\xE0n t\u1EA5t x\xE1c minh quy\u1EC1n s\u1EDF h\u1EEFu qua nh\xE0 cung c\u1EA5p ch\xEDnh th\u1EE9c."
  });
});
app.post("/api/cart/merge", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    items: z.array(z.object({ skuId: z.string(), quantity: z.number().int().min(1).max(99) })).max(50)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_CART" });
  const mergedMap = /* @__PURE__ */ new Map();
  for (const item of parsed.data.items) {
    if (!store.findSku(item.skuId)) continue;
    const prev = mergedMap.get(item.skuId) || 0;
    mergedMap.set(item.skuId, Math.min(99, prev + item.quantity));
  }
  const mergedItems = Array.from(mergedMap.entries()).map(([skuId, quantity]) => ({ skuId, quantity }));
  const quote = store.quoteCart(mergedItems);
  store.recordAudit(user.id, user.name, user.activeRole, "CART_MERGED", user.nexaId, "SUCCESS", `Kh\xF4i ph\u1EE5c ${mergedItems.length} d\xF2ng s\u1EA3n ph\u1EA9m sau \u0111\u0103ng nh\u1EADp`);
  return res.json({ items: mergedItems, quote, restoredCount: mergedItems.reduce((a, i) => a + i.quantity, 0) });
});
app.get("/api/connect/preferences", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  return res.json({
    nexaId: store.ensureNexaId(user),
    preferences: store.ensureCommunicationPrefs(user),
    outboundGateEnabled: store.state.flags.lifecycleOutboundEnabled,
    note: "Cung c\u1EA5p email ho\u1EB7c S\u0110T kh\xF4ng suy di\u1EC5n th\xE0nh \u0111\u1ED3ng \xFD nh\u1EADn tin qu\u1EA3ng c\xE1o qua Zalo OA."
  });
});
app.patch("/api/connect/preferences", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    channels: z.object({
      inApp: z.boolean().optional(),
      email: z.boolean().optional(),
      zaloOa: z.boolean().optional()
    }).optional(),
    topics: z.object({
      welcome: z.boolean().optional(),
      orderUpdates: z.boolean().optional(),
      personalizedOffers: z.boolean().optional(),
      reorderReminders: z.boolean().optional(),
      rewardsUpdates: z.boolean().optional(),
      communityUpdates: z.boolean().optional()
    }).optional(),
    maxMessagesPerWeek: z.number().int().min(0).max(7).optional(),
    unsubscribedAll: z.boolean().optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_PREFERENCES" });
  const current = store.ensureCommunicationPrefs(user);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const nextZalo = parsed.data.channels?.zaloOa ?? current.channels.zaloOa;
  const zaloConsentChangedToTrue = nextZalo && !current.channels.zaloOa;
  user.communicationPrefs = {
    ...current,
    channels: {
      inApp: parsed.data.channels?.inApp ?? current.channels.inApp,
      email: parsed.data.channels?.email ?? current.channels.email,
      zaloOa: nextZalo
    },
    topics: {
      ...current.topics,
      ...parsed.data.topics || {}
    },
    maxMessagesPerWeek: parsed.data.maxMessagesPerWeek ?? current.maxMessagesPerWeek,
    unsubscribedAll: parsed.data.unsubscribedAll ?? (parsed.data.channels || parsed.data.topics ? false : current.unsubscribedAll),
    zaloOaConsentAt: zaloConsentChangedToTrue ? now : nextZalo ? current.zaloOaConsentAt : void 0,
    updatedAt: now
  };
  store.recordAudit(user.id, user.name, user.activeRole, "CONNECT_PREFS_UPDATED", user.nexaId, "SUCCESS", `inApp=${user.communicationPrefs.channels.inApp}, email=${user.communicationPrefs.channels.email}, zaloOa=${user.communicationPrefs.channels.zaloOa}, cap=${user.communicationPrefs.maxMessagesPerWeek}`);
  return res.json({ preferences: user.communicationPrefs });
});
app.post("/api/connect/unsubscribe", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const current = store.ensureCommunicationPrefs(user);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  user.communicationPrefs = {
    ...current,
    channels: { inApp: current.channels.inApp, email: false, zaloOa: false },
    topics: {
      welcome: false,
      orderUpdates: true,
      // Keep essential transactional order status only if user checks app
      personalizedOffers: false,
      reorderReminders: false,
      rewardsUpdates: false,
      communityUpdates: false
    },
    unsubscribedAll: true,
    zaloOaConsentAt: void 0,
    updatedAt: now
  };
  store.recordAudit(user.id, user.name, user.activeRole, "CONNECT_UNSUBSCRIBED_ALL", user.nexaId, "SUCCESS", "Kh\xE1ch h\xE0ng h\u1EE7y \u0111\u0103ng k\xFD nh\u1EADn tin khuy\u1EBFn m\xE3i/CSKH");
  return res.json({ ok: true, preferences: user.communicationPrefs });
});
app.get("/api/connect/messages", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const isStaff = store.hasRole(user, ["superadmin", "admin", "support"]);
  const logs = isStaff && req.query.all === "true" ? store.state.notificationLogs : store.state.notificationLogs.filter((n) => n.userId === user.id);
  return res.json({ messages: logs });
});
app.post("/api/connect/preview", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    channel: z.enum(["in_app", "email", "zalo_oa"]),
    topic: z.enum(["welcome", "orderUpdates", "personalizedOffers", "reorderReminders", "rewardsUpdates", "communityUpdates"]),
    zaloTemplateTag: z.enum(["TRANSACTION", "CUSTOMER_CARE", "PROMOTION"]).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const topicLabels = {
    welcome: "Ch\xE0o m\u1EEBng th\xE0nh vi\xEAn NEXA LIFE",
    orderUpdates: "X\xE1c nh\u1EADn & tr\u1EA1ng th\xE1i \u0111\u01A1n h\xE0ng",
    personalizedOffers: "\u01AFu \u0111\xE3i ph\xF9 h\u1EE3p nhu c\u1EA7u",
    reorderReminders: "Nh\u1EAFc mua l\u1EA1i s\u1EA3n ph\u1EA9m \u0111\u1ECBnh k\u1EF3",
    rewardsUpdates: "\u0110i\u1EC3m th\u01B0\u1EDFng & quy\u1EC1n l\u1EE3i th\xE0nh vi\xEAn",
    communityUpdates: "Th\xF4ng b\xE1o ho\u1EA1t \u0111\u1ED9ng c\u1ED9ng \u0111\u1ED3ng"
  };
  const entry = store.sendConnectNotificationPreview({
    userId: user.id,
    channel: parsed.data.channel,
    topic: parsed.data.topic,
    zaloTemplateTag: parsed.data.zaloTemplateTag,
    title: `[Xem tr\u01B0\u1EDBc] ${topicLabels[parsed.data.topic]}`,
    previewBody: `M\xF4 ph\u1ECFng g\u1EEDi qua ${parsed.data.channel} cho NEXA ID ${store.ensureNexaId(user)} (kh\xF4ng g\u1ECDi API ngo\xE0i).`
  });
  return res.json({ entry });
});
app.post("/api/webhooks/zalo-oa", (req, res) => {
  const rawBody = req.rawBody ?? JSON.stringify(req.body || {});
  const signature = req.header("X-ZEvent-Signature") || req.header("x-zalo-signature");
  const check = verifyZaloWebhookSignature(rawBody, signature);
  if (check.reason === "SECRET_NOT_CONFIGURED") {
    return res.status(503).json({ error: "WEBHOOK_NOT_CONFIGURED", message: "Ch\u01B0a c\u1EA5u h\xECnh ZALO_OA_WEBHOOK_SECRET; t\u1EEB ch\u1ED1i fail-closed." });
  }
  if (!check.ok) {
    return res.status(403).json({ error: "INVALID_SIGNATURE", reason: check.reason });
  }
  return res.json({ ok: true, received: true });
});
app.post("/api/cart/quote", (req, res) => {
  const schema = z.object({
    items: z.array(z.object({ skuId: z.string(), quantity: z.number().int().min(1).max(99) })),
    voucherCode: z.string().optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_CART" });
  return res.json(store.quoteCart(parsed.data.items, parsed.data.voucherCode));
});
app.post("/api/orders", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    items: z.array(z.object({ skuId: z.string(), quantity: z.number().int().min(1).max(99) })).min(1),
    voucherCode: z.string().optional(),
    shopSlug: z.string().optional(),
    shippingAddress: z.object({
      recipient: z.string().trim().min(2).max(80),
      phone: z.string().trim().min(8).max(20),
      street: z.string().trim().min(3).max(150),
      ward: z.string().trim().min(1).max(80),
      district: z.string().trim().min(1).max(80),
      city: z.string().trim().min(1).max(80)
    })
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_ORDER", message: "Vui l\xF2ng \u0111i\u1EC1n \u0111\u1EA7y \u0111\u1EE7 th\xF4ng tin nh\u1EADn h\xE0ng." });
  const quote = store.quoteCart(parsed.data.items, parsed.data.voucherCode);
  if (quote.lines.length === 0) return res.status(400).json({ error: "EMPTY_ORDER" });
  if (quote.lines.some((l) => !l.inStock)) {
    return res.status(409).json({ error: "OUT_OF_STOCK", message: "M\u1ED9t s\u1ED1 s\u1EA3n ph\u1EA9m kh\xF4ng \u0111\u1EE7 t\u1ED3n kho.", warnings: quote.warnings });
  }
  for (const l of quote.lines) {
    const found = store.findSku(l.skuId);
    if (found) found.sku.reservedQty += l.quantity;
  }
  const orderId = `ord-${crypto3.randomUUID().slice(0, 8)}`;
  const orderCode = `NX2612-${Math.floor(1e3 + Math.random() * 8999)}`;
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const order = {
    id: orderId,
    orderCode,
    customerId: user.id,
    customerName: user.name,
    shopSlug: parsed.data.shopSlug,
    items: quote.lines.map((l) => {
      const found = store.findSku(l.skuId);
      return {
        skuId: l.skuId,
        productId: l.productId,
        productName: l.productNameVi,
        skuLabel: l.skuLabel,
        quantity: l.quantity,
        unitPriceVnd: l.unitPriceVnd,
        costVnd: found ? found.sku.costVnd * l.quantity : 0,
        lineTotalVnd: l.lineTotalVnd
      };
    }),
    subtotalVnd: quote.subtotalVnd,
    voucherCode: quote.voucherCode,
    voucherDiscountVnd: quote.voucherDiscountVnd,
    shippingFeeVnd: quote.shippingFeeVnd,
    totalVnd: quote.totalVnd,
    status: "PENDING_PAYMENT",
    paymentStatus: "UNPAID",
    paymentIdempotencyKeys: [],
    shippingAddress: parsed.data.shippingAddress,
    carrierAdapter: "manual_demo",
    createdAt: now,
    updatedAt: now,
    events: [{ at: now, status: "PENDING_PAYMENT", note: "T\u1EA1o \u0111\u01A1n DEMO (\u0111\xE3 gi\u1EEF t\u1ED3n kho)", actor: user.id }],
    isDemo: true
  };
  store.state.orders.unshift(order);
  for (const l of quote.lines) {
    store.state.movements.unshift({
      id: `mv-${crypto3.randomUUID().slice(0, 8)}`,
      skuId: l.skuId,
      skuCode: store.findSku(l.skuId)?.sku.skuCode || l.skuId,
      hubCode: "HUB-HCM-01",
      type: "RESERVE",
      qtyDelta: -l.quantity,
      ref: orderCode,
      actor: user.id,
      createdAt: now
    });
  }
  store.recordAudit(user.id, user.name, user.activeRole, "ORDER_CREATED", orderCode, "SUCCESS", `T\u1ED5ng ti\u1EC1n ${order.totalVnd} \u20AB`);
  return res.status(201).json({ order: sanitizeOrderForUser(order, user) });
});
app.get("/api/orders", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  if (store.hasRole(user, ["superadmin", "admin", "warehouse", "finance", "support"])) {
    return res.json({ orders: store.state.orders.map((o) => sanitizeOrderForUser(o, user)) });
  }
  if (store.hasRole(user, ["nexa_shop"])) {
    const myShopSlugs = store.state.shops.filter((s) => s.ownerUserId === user.id).map((s) => s.slug);
    return res.json({
      orders: store.state.orders.filter((o) => o.customerId === user.id || o.shopSlug && myShopSlugs.includes(o.shopSlug)).map((o) => sanitizeOrderForUser(o, user))
    });
  }
  return res.json({
    orders: store.state.orders.filter((o) => o.customerId === user.id).map((o) => sanitizeOrderForUser(o, user))
  });
});
app.get("/api/orders/:id", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const order = store.state.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "ORDER_NOT_FOUND" });
  const canView = order.customerId === user.id || store.hasRole(user, ["superadmin", "admin", "warehouse", "finance", "support"]) || order.shopSlug && store.state.shops.some((s) => s.slug === order.shopSlug && s.ownerUserId === user.id);
  if (!canView) return res.status(403).json({ error: "FORBIDDEN" });
  return res.json({ order: sanitizeOrderForUser(order, user) });
});
app.post("/api/orders/:id/pay", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const order = store.state.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "ORDER_NOT_FOUND" });
  if (order.customerId !== user.id && !store.hasRole(user, ["superadmin", "admin"])) {
    return res.status(403).json({ error: "FORBIDDEN" });
  }
  const schema = z.object({
    outcome: z.enum(["success", "fail"]),
    idempotencyKey: z.string().min(4).max(120)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  if (order.paymentIdempotencyKeys.includes(parsed.data.idempotencyKey)) {
    return res.json({ order: sanitizeOrderForUser(order, user), replayed: true, message: "B\u1ECF qua giao d\u1ECBch tr\xF9ng (idempotency replay guard)." });
  }
  if (order.paymentStatus === "PAID_SIMULATED") {
    return res.status(409).json({ error: "ALREADY_PAID", message: "\u0110\u01A1n h\xE0ng \u0111\xE3 thanh to\xE1n m\xF4 ph\u1ECFng." });
  }
  order.paymentIdempotencyKeys.push(parsed.data.idempotencyKey);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  if (parsed.data.outcome === "fail") {
    order.paymentStatus = "FAILED_SIMULATED";
    order.updatedAt = now;
    order.events.push({ at: now, status: order.status, note: "Thanh to\xE1n m\xF4 ph\u1ECFng TH\u1EA4T B\u1EA0I (ch\u01B0a tr\u1EEB ti\u1EC1n th\u1EADt)", actor: "payment_simulator" });
    return res.json({ order: sanitizeOrderForUser(order, user), replayed: false });
  }
  order.paymentStatus = "PAID_SIMULATED";
  order.status = "PAID_SIMULATED";
  order.updatedAt = now;
  order.events.push({ at: now, status: "PAID_SIMULATED", note: "Thanh to\xE1n m\xF4 ph\u1ECFng TH\xC0NH C\xD4NG (sandbox)", actor: "payment_simulator" });
  const rwKey = `rw:${order.id}:consumer`;
  if (!store.state.rewardLedger.some((e) => e.idempotencyKey === rwKey)) {
    const pts = Math.max(1, Math.floor(order.subtotalVnd / 1e3));
    store.state.rewardLedger.unshift({
      id: `rl-${crypto3.randomUUID().slice(0, 8)}`,
      eventId: `evt-${order.id}`,
      idempotencyKey: rwKey,
      userId: order.customerId,
      unit: "POINT",
      direction: "CREDIT",
      amount: pts,
      status: "PENDING",
      sourceType: "PURCHASE_SIM",
      sourceRef: order.orderCode,
      policyVersion: "DRAFT-SIM-0.1",
      reasonVi: "\u0110i\u1EC3m m\xF4 ph\u1ECFng ch\u1EDD ho\xE0n t\u1EA5t giao nh\u1EADn (ch\u01B0a c\xF3 gi\xE1 tr\u1ECB ti\u1EC1n m\u1EB7t).",
      reasonEn: "Simulated pending points awaiting completed delivery.",
      createdAt: now
    });
  }
  store.recordAudit(user.id, user.name, user.activeRole, "ORDER_PAID_SIM", order.orderCode, "SUCCESS", "Thanh to\xE1n m\xF4 ph\u1ECFng idempotent");
  return res.json({ order: sanitizeOrderForUser(order, user), replayed: false });
});
app.post("/api/orders/:id/cancel", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const order = store.state.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "ORDER_NOT_FOUND" });
  if (order.customerId !== user.id && !store.hasRole(user, ["superadmin", "admin", "support"])) {
    return res.status(403).json({ error: "FORBIDDEN" });
  }
  if (order.status === "COMPLETED" || order.status === "CANCELLED") {
    return res.status(409).json({ error: "INVALID_TRANSITION" });
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  for (const item of order.items) {
    const found = store.findSku(item.skuId);
    if (found) found.sku.reservedQty = Math.max(0, found.sku.reservedQty - item.quantity);
    store.state.movements.unshift({
      id: `mv-${crypto3.randomUUID().slice(0, 8)}`,
      skuId: item.skuId,
      skuCode: found?.sku.skuCode || item.skuId,
      hubCode: "HUB-HCM-01",
      type: "RELEASE",
      qtyDelta: item.quantity,
      ref: order.orderCode,
      actor: user.id,
      createdAt: now
    });
  }
  const origRw = store.state.rewardLedger.find((e) => e.idempotencyKey === `rw:${order.id}:consumer`);
  const revKey = `rw:${order.id}:reversal`;
  if (origRw && !store.state.rewardLedger.some((e) => e.idempotencyKey === revKey)) {
    store.state.rewardLedger.unshift({
      id: `rl-${crypto3.randomUUID().slice(0, 8)}`,
      eventId: `evt-rev-${order.id}`,
      idempotencyKey: revKey,
      userId: order.customerId,
      unit: "POINT",
      direction: "DEBIT",
      amount: origRw.amount,
      status: "REVERSED",
      sourceType: "REVERSAL",
      sourceRef: order.orderCode,
      policyVersion: origRw.policyVersion,
      reasonVi: "Thu h\u1ED3i \u0111i\u1EC3m m\xF4 ph\u1ECFng do h\u1EE7y \u0111\u01A1n h\xE0ng.",
      reasonEn: "Reversed simulated points due to order cancellation.",
      createdAt: now
    });
  }
  order.status = order.paymentStatus === "PAID_SIMULATED" ? "REFUNDED" : "CANCELLED";
  if (order.paymentStatus === "PAID_SIMULATED") order.paymentStatus = "REFUNDED_SIMULATED";
  order.updatedAt = now;
  order.events.push({ at: now, status: order.status, note: "H\u1EE7y \u0111\u01A1n & gi\u1EA3i ph\xF3ng t\u1ED3n kho + \u0111\u1EA3o \u0111i\u1EC3m m\xF4 ph\u1ECFng", actor: user.id });
  return res.json({ order: sanitizeOrderForUser(order, user) });
});
app.post("/api/orders/:id/status", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin", "warehouse"]);
  if (!user) return;
  const order = store.state.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "ORDER_NOT_FOUND" });
  const parsed = z.object({ status: z.enum(["PREPARING", "SHIPPED", "DELIVERED", "COMPLETED"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_STATUS" });
  const now = (/* @__PURE__ */ new Date()).toISOString();
  order.status = parsed.data.status;
  order.updatedAt = now;
  if (parsed.data.status === "SHIPPED" && !order.trackingCode) {
    order.trackingCode = `3PL-DEMO-${order.orderCode.slice(-4)}`;
    for (const item of order.items) {
      const found = store.findSku(item.skuId);
      if (found) {
        found.sku.reservedQty = Math.max(0, found.sku.reservedQty - item.quantity);
        found.sku.stockQty = Math.max(0, found.sku.stockQty - item.quantity);
      }
    }
  }
  if (parsed.data.status === "COMPLETED") {
    const rw = store.state.rewardLedger.find((e) => e.idempotencyKey === `rw:${order.id}:consumer` && e.status === "PENDING");
    if (rw) rw.status = "AVAILABLE";
  }
  order.events.push({ at: now, status: parsed.data.status, note: `C\u1EADp nh\u1EADt tr\u1EA1ng th\xE1i b\u1EDFi ${user.name}`, actor: user.id });
  return res.json({ order: sanitizeOrderForUser(order, user) });
});
app.get("/api/rewards/ledger", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  return res.json({
    ...store.getRewardSummary(user.id),
    policies: store.state.rewardPolicies,
    flags: {
      f1RewardEnabled: store.state.flags.f1RewardEnabled,
      f2RewardEnabled: store.state.flags.f2RewardEnabled,
      coinConversionEnabled: store.state.flags.coinConversionEnabled,
      cashWithdrawalEnabled: store.state.flags.cashWithdrawalEnabled,
      tokenEnabled: store.state.flags.tokenEnabled
    }
  });
});
app.post("/api/rewards/simulate", (req, res) => {
  const schema = z.object({
    orderVnd: z.number().int().min(0).max(5e8),
    consumerRatePct: z.number().min(0).max(15),
    f1RatePct: z.number().min(0).max(10),
    f2RatePct: z.number().min(0).max(5),
    cogsPct: z.number().min(40).max(95)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const { orderVnd, consumerRatePct, f1RatePct, f2RatePct, cogsPct } = parsed.data;
  const cogs = Math.round(orderVnd * cogsPct / 100);
  const feeAndLogistics = Math.round(orderVnd * 0.08);
  const reserve = Math.round(orderVnd * 0.03);
  const consumerSim = Math.round(orderVnd * consumerRatePct / 100);
  const f1Sim = Math.round(orderVnd * f1RatePct / 100);
  const f2Sim = Math.round(orderVnd * f2RatePct / 100);
  const totalRewardObligation = consumerSim + f1Sim + f2Sim;
  const contributionMargin = orderVnd - cogs - feeAndLogistics - reserve - totalRewardObligation;
  return res.json({
    label: "MINH H\u1ECCA SANDBOX \u2014 CH\u01AFA \xC1P D\u1EE4NG (KH\xD4NG GHI S\u1ED0 D\u01AF TH\u1EACT)",
    orderVnd,
    cogs,
    feeAndLogistics,
    reserve,
    consumerSim,
    f1Sim,
    f2Sim,
    totalRewardObligation,
    contributionMargin,
    budgetWarning: contributionMargin < 0 ? "C\u1EA3nh b\xE1o: v\u01B0\u1EE3t bi\xEAn \u0111\xF3ng g\xF3p (contribution margin \xE2m)!" : null
  });
});
app.post("/api/referrals/attribute", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const parsed = z.object({ referralCode: z.string().trim().min(3).max(40) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const result = store.attributeReferral(user.id, parsed.data.referralCode);
  if (!result.ok) return res.status(400).json({ error: "ATTRIBUTION_REJECTED", message: result.error });
  return res.json(result);
});
app.get("/api/services", (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : void 0;
  const district = typeof req.query.district === "string" ? req.query.district : void 0;
  const lat = req.query.lat ? Number(req.query.lat) : void 0;
  const lng = req.query.lng ? Number(req.query.lng) : void 0;
  const radiusKm = req.query.radiusKm ? Number(req.query.radiusKm) : 20;
  let list = store.state.serviceProviders.filter((p) => p.verificationStatus !== "SUSPENDED");
  if (category && category !== "all") list = list.filter((p) => p.categorySlug === category);
  if (district && district !== "all") list = list.filter((p) => p.district === district);
  const enriched = list.map((p) => {
    const distanceKm = lat !== void 0 && lng !== void 0 && Number.isFinite(lat) && Number.isFinite(lng) ? haversineKm(lat, lng, p.lat, p.lng) : null;
    return { ...p, distanceKm };
  });
  const filtered = lat !== void 0 && lng !== void 0 ? enriched.filter((p) => p.distanceKm === null || p.distanceKm <= radiusKm).sort((a, b) => (a.distanceKm ?? 99) - (b.distanceKm ?? 99)) : enriched;
  return res.json({ categories: store.state.serviceCategories, providers: filtered, note: "Kho\u1EA3ng c\xE1ch \u0111\u01B0\u1EDDng chim bay t\u1EEB t\u1ECDa \u0111\u1ED9 DEMO t\u1ED5ng h\u1EE3p." });
});
app.get("/api/bookings", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  if (store.hasRole(user, ["superadmin", "admin", "support"])) {
    return res.json({ bookings: store.state.bookings });
  }
  return res.json({ bookings: store.state.bookings.filter((b) => b.customerId === user.id) });
});
app.post("/api/bookings", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    providerId: z.string(),
    offeringId: z.string(),
    requestedSlot: z.string().min(2).max(100),
    areaLabel: z.string().min(2).max(120),
    note: z.string().max(400).optional(),
    consentShared: z.boolean()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_BOOKING" });
  if (!parsed.data.consentShared) {
    return res.status(400).json({ error: "CONSENT_REQUIRED", message: "C\u1EA7n x\xE1c nh\u1EADn chia s\u1EBB khu v\u1EF1c/th\xF4ng tin y\xEAu c\u1EA7u cho \u0111\u1ED1i t\xE1c DEMO." });
  }
  const provider = store.state.serviceProviders.find((p) => p.id === parsed.data.providerId);
  const offering = provider?.offerings.find((o) => o.id === parsed.data.offeringId);
  if (!provider || !offering) return res.status(404).json({ error: "SERVICE_NOT_FOUND" });
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const booking = {
    id: `bk-${crypto3.randomUUID().slice(0, 8)}`,
    bookingCode: `SV2612-${Math.floor(10 + Math.random() * 89)}`,
    customerId: user.id,
    customerName: user.name,
    providerId: provider.id,
    providerName: provider.name,
    offeringId: offering.id,
    offeringTitle: offering.titleVi,
    txnType: offering.txnType,
    status: offering.pricingMode === "FIXED" ? "REQUESTED" : "REQUESTED",
    requestedSlot: parsed.data.requestedSlot,
    areaLabel: parsed.data.areaLabel,
    note: parsed.data.note || "",
    consentShared: true,
    quoteVersions: offering.priceVnd !== void 0 ? [{ version: 1, amountVnd: offering.priceVnd, note: "Gi\xE1 tham kh\u1EA3o DEMO", createdAt: now }] : [],
    createdAt: now,
    updatedAt: now,
    isDemo: true
  };
  store.state.bookings.unshift(booking);
  store.recordAudit(user.id, user.name, user.activeRole, "BOOKING_REQUESTED", booking.bookingCode, "SUCCESS", offering.titleVi);
  return res.status(201).json({ booking });
});
app.post("/api/bookings/:id/accept-quote", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const booking = store.state.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: "NOT_FOUND" });
  if (booking.customerId !== user.id && !store.hasRole(user, ["superadmin", "admin"])) {
    return res.status(403).json({ error: "FORBIDDEN" });
  }
  const latest = booking.quoteVersions[booking.quoteVersions.length - 1];
  if (!latest) return res.status(400).json({ error: "NO_QUOTE" });
  latest.acceptedAt = (/* @__PURE__ */ new Date()).toISOString();
  booking.status = "CONFIRMED_DEMO";
  booking.updatedAt = latest.acceptedAt;
  return res.json({ booking });
});
app.post("/api/bookings/:id/review", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const booking = store.state.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: "NOT_FOUND" });
  if (booking.customerId !== user.id) return res.status(403).json({ error: "FORBIDDEN" });
  const parsed = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().min(2).max(300) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  booking.status = "COMPLETED_DEMO";
  booking.review = { ...parsed.data, createdAt: (/* @__PURE__ */ new Date()).toISOString() };
  booking.updatedAt = booking.review.createdAt;
  return res.json({ booking });
});
app.get("/api/shops/:slug", (req, res) => {
  const user = getBearerUser(req);
  const shop = store.state.shops.find((s) => s.slug === req.params.slug);
  if (!shop) return res.status(404).json({ error: "SHOP_NOT_FOUND" });
  if (shop.status !== "APPROVED_DEMO") {
    const canSeeDraft = user && (user.id === shop.ownerUserId || store.hasRole(user, ["superadmin", "admin"]));
    if (!canSeeDraft) {
      return res.status(403).json({ error: "SHOP_NOT_PUBLIC", message: "Gian h\xE0ng \u0111ang \u1EDF tr\u1EA1ng th\xE1i b\u1EA3n nh\xE1p / ch\u1EDD duy\u1EC7t." });
    }
  }
  return res.json({ shop });
});
app.get("/api/shops", (req, res) => {
  const user = getBearerUser(req);
  if (user && store.hasRole(user, ["superadmin", "admin"])) {
    return res.json({ shops: store.state.shops });
  }
  return res.json({
    shops: store.state.shops.filter(
      (s) => s.status === "APPROVED_DEMO" || user && s.ownerUserId === user.id
    )
  });
});
app.post("/api/shops/draft", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    name: z.string().trim().min(3).max(80),
    shopType: z.enum(["grocery", "office", "personal", "community"]),
    district: z.string().trim().min(2).max(60),
    city: z.string().trim().min(2).max(60),
    categories: z.array(z.string()).min(1)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_SHOP_DRAFT" });
  const slugBase = parsed.data.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
  const slug = `${slugBase || "nexa-shop"}-${crypto3.randomBytes(2).toString("hex")}`;
  const shop = {
    id: `sh-${crypto3.randomUUID().slice(0, 8)}`,
    slug,
    ownerUserId: user.id,
    name: parsed.data.name,
    shopType: parsed.data.shopType,
    district: parsed.data.district,
    city: parsed.data.city,
    ward: "Khu v\u1EF1c m\u1EABu",
    lat: 10.79 + (Math.random() - 0.5) * 0.04,
    lng: 106.7 + (Math.random() - 0.5) * 0.04,
    addressLabel: `${parsed.data.district}, ${parsed.data.city} (B\u1EA3n nh\xE1p ch\u1EDD duy\u1EC7t)`,
    status: "PENDING_REVIEW",
    // Never auto-approve!
    categories: parsed.data.categories,
    featuredProductIds: store.state.products.slice(0, 3).map((p) => p.id),
    phoneMask: "\u1EA8n \u0111\u1EBFn khi duy\u1EC7t",
    ordersCountDemo: 0,
    returningRatePctDemo: null,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    isDemo: true
  };
  store.state.shops.unshift(shop);
  store.recordAudit(user.id, user.name, user.activeRole, "SHOP_DRAFT_CREATED", slug, "SUCCESS", "T\u1EA1o b\u1EA3n nh\xE1p NEXA Shop ch\u1EDD duy\u1EC7t (kh\xF4ng t\u1EF1 publish)");
  return res.status(201).json({ shop });
});
app.post("/api/shops/:id/review", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin"]);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id);
  if (!shop) return res.status(404).json({ error: "NOT_FOUND" });
  if (shop.ownerUserId === user.id && !user.roles.includes("superadmin")) {
    return res.status(403).json({ error: "SELF_APPROVAL_BLOCKED", message: "Kh\xF4ng \u0111\u01B0\u1EE3c t\u1EF1 duy\u1EC7t gian h\xE0ng c\u1EE7a ch\xEDnh m\xECnh." });
  }
  const parsed = z.object({ decision: z.enum(["APPROVE", "SUSPEND"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  shop.status = parsed.data.decision === "APPROVE" ? "APPROVED_DEMO" : "SUSPENDED";
  store.recordAudit(user.id, user.name, user.activeRole, `SHOP_${parsed.data.decision}`, shop.slug, "SUCCESS", "Ki\u1EC3m duy\u1EC7t gian h\xE0ng");
  return res.json({ shop });
});
app.get("/api/partners/applications", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  if (store.hasRole(user, ["superadmin", "admin"])) {
    return res.json({ applications: store.state.partnerApplications });
  }
  return res.json({ applications: store.state.partnerApplications.filter((a) => a.applicantUserId === user.id) });
});
app.post("/api/partners/apply", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    partnerType: z.enum(["nexa_shop_grocery", "nexa_shop_office", "creator_ctv", "supplier", "local_service", "logistics_3pl"]),
    organizationName: z.string().trim().min(2).max(100),
    district: z.string().trim().min(2).max(60),
    city: z.string().trim().min(2).max(60),
    note: z.string().max(400).optional(),
    consentGiven: z.boolean()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  if (!parsed.data.consentGiven) return res.status(400).json({ error: "CONSENT_REQUIRED" });
  const appItem = {
    id: `pa-${crypto3.randomUUID().slice(0, 8)}`,
    applicantUserId: user.id,
    applicantName: user.name,
    ...parsed.data,
    note: parsed.data.note || "",
    status: "PENDING_REVIEW",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  store.state.partnerApplications.unshift(appItem);
  store.recordAudit(user.id, user.name, user.activeRole, "PARTNER_APPLIED", appItem.id, "SUCCESS", appItem.partnerType);
  return res.status(201).json({ application: appItem });
});
app.post("/api/partners/:id/review", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin"]);
  if (!user) return;
  const item = store.state.partnerApplications.find((a) => a.id === req.params.id);
  if (!item) return res.status(404).json({ error: "NOT_FOUND" });
  const parsed = z.object({ decision: z.enum(["APPROVE", "REJECT"]), reason: z.string().max(200).optional() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  item.status = parsed.data.decision === "APPROVE" ? "APPROVED_DEMO" : "REJECTED";
  item.reviewReason = parsed.data.reason || (parsed.data.decision === "APPROVE" ? "Duy\u1EC7t h\u1ED3 s\u01A1 DEMO" : "C\u1EA7n b\u1ED5 sung minh ch\u1EE9ng");
  item.reviewedAt = (/* @__PURE__ */ new Date()).toISOString();
  store.recordAudit(user.id, user.name, user.activeRole, `PARTNER_${parsed.data.decision}`, item.id, "SUCCESS", item.reviewReason);
  return res.json({ application: item });
});
app.get("/api/supply/overview", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin", "supplier", "warehouse"]);
  if (!user) return;
  return res.json({
    suppliers: store.state.suppliers,
    warehouses: store.state.warehouses,
    movements: store.state.movements.slice(0, 40),
    skus: store.state.products.flatMap(
      (p) => p.skus.map(({ costVnd, ...publicSku }) => ({
        productName: p.nameVi,
        supplierId: p.supplierId,
        ...publicSku,
        ...canViewCostPrice(user) ? { costVnd } : {}
      }))
    )
  });
});
app.post("/api/warehouse/movement", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin", "warehouse"]);
  if (!user) return;
  const schema = z.object({
    skuId: z.string(),
    hubCode: z.string(),
    type: z.enum(["INBOUND", "ADJUST", "RETURN_RMA"]),
    qtyDelta: z.number().int().min(-500).max(500),
    ref: z.string().min(2).max(60)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const found = store.findSku(parsed.data.skuId);
  if (!found) return res.status(404).json({ error: "SKU_NOT_FOUND" });
  if (found.sku.stockQty + parsed.data.qtyDelta < found.sku.reservedQty) {
    return res.status(409).json({ error: "INSUFFICIENT_STOCK", message: "Kh\xF4ng th\u1EC3 gi\u1EA3m t\u1ED3n kho th\u1EA5p h\u01A1n s\u1ED1 l\u01B0\u1EE3ng \u0111ang gi\u1EEF." });
  }
  found.sku.stockQty += parsed.data.qtyDelta;
  const mv = {
    id: `mv-${crypto3.randomUUID().slice(0, 8)}`,
    skuId: found.sku.id,
    skuCode: found.sku.skuCode,
    hubCode: parsed.data.hubCode,
    type: parsed.data.type,
    qtyDelta: parsed.data.qtyDelta,
    ref: parsed.data.ref,
    actor: user.name,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  store.state.movements.unshift(mv);
  store.recordAudit(user.id, user.name, user.activeRole, "INVENTORY_MOVEMENT", found.sku.skuCode, "SUCCESS", `${mv.type} ${mv.qtyDelta}`);
  return res.status(201).json({ movement: mv, sku: found.sku });
});
app.post("/api/community/events/:id/register", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const ev = store.state.communityEvents.find((e) => e.id === req.params.id);
  if (!ev) return res.status(404).json({ error: "NOT_FOUND" });
  if (store.state.eventRegistrations.some((r) => r.eventId === ev.id && r.userId === user.id)) {
    return res.json({ alreadyRegistered: true, event: ev });
  }
  if (ev.registeredCountDemo >= ev.capacity) {
    return res.status(409).json({ error: "EVENT_FULL" });
  }
  store.state.eventRegistrations.push({ eventId: ev.id, userId: user.id, createdAt: (/* @__PURE__ */ new Date()).toISOString() });
  ev.registeredCountDemo += 1;
  return res.json({ ok: true, event: ev });
});
app.get("/api/community/fund", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin", "finance", "community_manager"]);
  if (!user) return;
  return res.json({
    balance: store.computeFundBalance(),
    ledger: store.state.fundLedger,
    requests: store.state.fundRequests,
    accrualFlag: store.state.flags.communityFundAccrualEnabled,
    disbursementFlag: store.state.flags.communityDisbursementEnabled,
    policyNote: "T\u1EF7 l\u1EC7 tr\xEDch l\u1EADp t\u1EEB l\u1EE3i nhu\u1EADn th\u01B0\u01A1ng m\u1EA1i th\u1EF1c t\u1EBF ch\u01B0a \u0111\u01B0\u1EE3c TIM ch\u1ED1t. M\u1ECDi s\u1ED1 li\u1EC7u d\u01B0\u1EDBi \u0111\xE2y l\xE0 m\xF4 ph\u1ECFng sandbox."
  });
});
app.post("/api/community/fund/requests", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin", "community_manager"]);
  if (!user) return;
  const schema = z.object({
    title: z.string().trim().min(4).max(120),
    programType: z.string().min(2).max(40),
    requestedVnd: z.number().int().min(1e5).max(1e8),
    period: z.string().min(4).max(20),
    note: z.string().max(300).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const item = {
    id: `fr-${crypto3.randomUUID().slice(0, 8)}`,
    title: parsed.data.title,
    programType: parsed.data.programType,
    requestedVnd: parsed.data.requestedVnd,
    period: parsed.data.period,
    makerId: user.id,
    makerName: user.name,
    status: "PENDING_CHECKER",
    note: parsed.data.note || "",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  store.state.fundRequests.unshift(item);
  return res.status(201).json({ request: item });
});
app.post("/api/community/fund/requests/:id/review", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "finance"]);
  if (!user) return;
  const item = store.state.fundRequests.find((r) => r.id === req.params.id);
  if (!item) return res.status(404).json({ error: "NOT_FOUND" });
  if (item.makerId === user.id) {
    return res.status(403).json({
      error: "MAKER_CHECKER_REQUIRED",
      message: "Nguy\xEAn t\u1EAFc maker/checker: ng\u01B0\u1EDDi \u0111\u1EC1 xu\u1EA5t kh\xF4ng \u0111\u01B0\u1EE3c t\u1EF1 duy\u1EC7t chi qu\u1EF9."
    });
  }
  const parsed = z.object({ decision: z.enum(["APPROVE", "REJECT"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  if (parsed.data.decision === "REJECT") {
    item.status = "REJECTED";
    item.checkerId = user.id;
    return res.json({ request: item, balance: store.computeFundBalance() });
  }
  const bal = store.computeFundBalance();
  if (item.requestedVnd > bal.available) {
    item.status = "REJECTED";
    item.checkerId = user.id;
    store.state.fundLedger.unshift({
      id: `fl-${crypto3.randomUUID().slice(0, 8)}`,
      eventId: `rej-${item.id}`,
      period: item.period,
      type: "REJECTED_LOCK",
      amountVnd: 0,
      policyVersion: "DRAFT-FUND-0.1",
      actor: user.name,
      reason: `Ch\u1EB7n chi v\u01B0\u1EE3t ng\xE2n s\xE1ch: \u0111\u1EC1 xu\u1EA5t ${item.requestedVnd.toLocaleString("vi-VN")} \u20AB > kh\u1EA3 d\u1EE5ng ${bal.available.toLocaleString("vi-VN")} \u20AB`,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    return res.status(409).json({ error: "OVER_BUDGET", message: "V\u01B0\u1EE3t ng\xE2n s\xE1ch kh\u1EA3 d\u1EE5ng c\u1EE7a qu\u1EF9 m\xF4 ph\u1ECFng." });
  }
  item.status = "APPROVED_SIM";
  item.checkerId = user.id;
  store.state.fundLedger.unshift({
    id: `fl-${crypto3.randomUUID().slice(0, 8)}`,
    eventId: `cmt-${item.id}`,
    period: item.period,
    type: "COMMITMENT_SIM",
    amountVnd: item.requestedVnd,
    policyVersion: "DRAFT-FUND-0.1",
    actor: item.makerName,
    approver: user.name,
    reason: `T\u1EA1m gi\u1EEF ng\xE2n s\xE1ch m\xF4 ph\u1ECFng: ${item.title}`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  });
  return res.json({ request: item, balance: store.computeFundBalance() });
});
app.get("/api/support/tickets", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  if (store.hasRole(user, ["superadmin", "admin", "support"])) {
    return res.json({ tickets: store.state.tickets });
  }
  return res.json({ tickets: store.state.tickets.filter((t) => t.userId === user.id) });
});
app.post("/api/support/tickets", (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    category: z.enum(["order", "reward", "service", "shop", "passport", "privacy", "other"]),
    refCode: z.string().max(60).optional(),
    subject: z.string().trim().min(4).max(150),
    message: z.string().trim().min(4).max(600)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const ticket = {
    id: `tk-${crypto3.randomUUID().slice(0, 8)}`,
    code: `CS-2612-${Math.floor(10 + Math.random() * 89)}`,
    userId: user.id,
    userName: user.name,
    category: parsed.data.category,
    refCode: parsed.data.refCode,
    subject: parsed.data.subject,
    status: "OPEN",
    priority: "normal",
    messages: [{ sender: user.name, role: user.activeRole, text: parsed.data.message, at: now }],
    createdAt: now
  };
  store.state.tickets.unshift(ticket);
  return res.status(201).json({ ticket });
});
app.get("/api/admin/overview", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin", "finance", "compliance", "catalog_manager", "community_manager", "support"]);
  if (!user) return;
  const completedOrders = store.state.orders.filter((o) => o.status !== "CANCELLED" && o.status !== "REFUNDED");
  const gmvDemo = completedOrders.reduce((acc, o) => acc + o.totalVnd, 0);
  const cogsDemo = completedOrders.reduce((acc, o) => acc + o.items.reduce((s, i) => s + i.costVnd, 0), 0);
  return res.json({
    mode: store.state.appMode,
    kpiDemo: {
      totalSkus: store.state.products.reduce((a, p) => a + p.skus.length, 0),
      ordersCount: store.state.orders.length,
      gmvVnd: gmvDemo,
      cogsVnd: cogsDemo,
      grossMarginPct: gmvDemo > 0 ? Math.round((gmvDemo - cogsDemo) / gmvDemo * 1e3) / 10 : null,
      pendingShops: store.state.shops.filter((s) => s.status === "PENDING_REVIEW").length,
      pendingPartnerApps: store.state.partnerApplications.filter((a) => a.status === "PENDING_REVIEW").length,
      openTickets: store.state.tickets.filter((t) => t.status !== "RESOLVED").length
    },
    flags: store.state.flags,
    auditEvents: store.state.auditEvents.slice(0, 40),
    shops: store.state.shops,
    partnerApplications: store.state.partnerApplications,
    rewardPolicies: store.state.rewardPolicies,
    tickets: store.state.tickets
  });
});
app.get("/api/admin/growth", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin", "finance", "community_manager"]);
  if (!user) return;
  return res.json({
    metrics: store.state.growthMetrics,
    campaigns: store.state.growthCampaigns,
    fundBalance: store.computeFundBalance(),
    connectAnalytics: store.getConnectAnalytics(),
    modeLabel: 'DEMO_ONLY \u2014 D\u1EEF li\u1EC7u th\u1EF1c (REAL) \u0111ang hi\u1EC3n th\u1ECB "Ch\u01B0a k\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u th\u1EADt" cho \u0111\u1EBFn khi c\u1EA5u h\xECnh backend b\u1EC1n v\u1EEFng.'
  });
});
app.get("/api/admin/token-lab", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin", "finance", "compliance"]);
  if (!user) return;
  return res.json(store.state.tokenLab);
});
app.post("/api/admin/token-lab/simulate", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "finance"]);
  if (!user) return;
  const schema = z.object({
    type: z.enum(["ALLOCATE_POOL", "SIM_MINT", "SIM_REDEEM", "SIM_BURN"]),
    poolName: z.string(),
    amount: z.number().int().positive().max(1e8),
    idempotencyKey: z.string().min(3).max(120),
    note: z.string().max(200).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
  const result = store.simulateTokenAction(
    parsed.data.type,
    parsed.data.poolName,
    parsed.data.amount,
    parsed.data.idempotencyKey,
    parsed.data.note || "",
    user
  );
  if (!result.ok) return res.status(409).json({ error: "INVARIANT_VIOLATION", message: result.error, state: result.state });
  return res.json({ state: result.state });
});
app.get("/api/admin/setup", (req, res) => {
  const user = requireRole(req, res, ["superadmin"]);
  if (!user) return;
  return res.json(store.getReadiness());
});
app.post("/api/admin/setup/check", (req, res) => {
  const user = requireRole(req, res, ["superadmin"]);
  if (!user) return;
  store.recordAudit(user.id, user.name, user.activeRole, "READINESS_CHECK", "system", "SUCCESS", "Ki\u1EC3m tra tr\u1EA1ng th\xE1i kh\xF4ng ph\xE1 h\u1EE7y (non-destructive).");
  return res.json(store.getReadiness());
});
app.post("/api/admin/flags", (req, res) => {
  const user = requireRole(req, res, ["superadmin"]);
  if (!user) return;
  return res.status(403).json({
    error: "GATE_LOCKED",
    message: "Kh\xF4ng th\u1EC3 b\u1EADt c\u1EDD th\u01B0\u01A1ng m\u1EA1i/t\xE0i ch\xEDnh/token trong b\u1EA3n PREVIEW_DEMO tr\u01B0\u1EDBc khi TIM k\xFD duy\u1EC7t v\xE0 ho\xE0n t\u1EA5t c\u1ED5ng Readiness."
  });
});
app.get("/api/export/growth.csv", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin", "finance"]);
  if (!user) return;
  const rows = [
    ["key", "group", "label", "demo_value", "target_value", "real_value", "owner"].join(","),
    ...store.state.growthMetrics.map(
      (m) => [m.key, m.group, `"${m.labelVi}"`, m.demoValue ?? "N/A", m.targetValue ?? "N/A", `"${m.realValueNote}"`, m.owner].join(",")
    )
  ];
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="nexa-growth-metrics-demo.csv"');
  return res.send(rows.join("\n"));
});
app.post("/api/assistant/query", (req, res) => {
  const parsed = z.object({ query: z.string().max(240) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_QUERY" });
  return res.json(store.queryAssistant(parsed.data.query));
});
app.post("/api/events", (req, res) => {
  const schema = z.object({
    dedupKey: z.string().min(3).max(120),
    name: z.string().min(2).max(60),
    consentGiven: z.boolean(),
    meta: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_EVENT" });
  if (!parsed.data.consentGiven) return res.json({ recorded: false, reason: "NO_CONSENT" });
  if (store.state.analyticsDedup.has(parsed.data.dedupKey)) return res.json({ recorded: false, reason: "DEDUPLICATED" });
  store.state.analyticsDedup.add(parsed.data.dedupKey);
  const user = getBearerUser(req);
  store.state.analyticsEvents.push({ key: parsed.data.dedupKey, name: parsed.data.name, userId: user?.id, at: (/* @__PURE__ */ new Date()).toISOString(), meta: parsed.data.meta });
  return res.json({ recorded: true });
});
app.post("/api/demo/reset", (req, res) => {
  const user = requireRole(req, res, ["superadmin", "admin"]);
  if (!user) return;
  if (store.state.appMode !== "PREVIEW_DEMO") {
    return res.status(403).json({ error: "FORBIDDEN_IN_PROD" });
  }
  const parsed = z.object({ confirm: z.literal("RESET_DEMO") }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "CONFIRMATION_REQUIRED" });
  store.resetDemo();
  return res.json({ ok: true, message: "\u0110\xE3 reset to\xE0n b\u1ED9 d\u1EEF li\u1EC7u m\u1EABu DEMO." });
});
app.all("/api/*", (_req, res) => {
  res.status(404).json({ error: "API_NOT_FOUND" });
});
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed" || err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({ error: "INVALID_JSON", message: "D\u1EEF li\u1EC7u JSON g\u1EEDi l\xEAn kh\xF4ng h\u1EE3p l\u1EC7." });
  }
  console.error("[NEXA Server Error]", err.message);
  return res.status(500).json({ error: "INTERNAL_ERROR", message: "\u0110\xE3 x\u1EA3y ra l\u1ED7i h\u1EC7 th\u1ED1ng. Vui l\xF2ng th\u1EED l\u1EA1i." });
});
var app_default = app;

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT || 3e3);
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  const httpServer = http.createServer(app_default);
  if (!isProd) {
    const disableHmr = process.env.DISABLE_HMR === "true";
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : void 0
      },
      appType: "spa"
    });
    app_default.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "..", "dist");
    const fallbackDist = path.resolve(__dirname, "dist");
    const staticDir = fs.existsSync(distPath) ? distPath : fallbackDist;
    app_default.use(express2.static(staticDir));
    app_default.get("*", (_req, res) => {
      res.sendFile(path.join(staticDir, "index.html"));
    });
  }
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`NEXA LIFE Server running on http://localhost:${PORT} [${store.state.appMode}]`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start NEXA server:", err);
  process.exit(1);
});
