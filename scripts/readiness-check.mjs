const supabaseEnvPresent = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
const payosEnvPresent = Boolean(
  process.env.PAYOS_CLIENT_ID && process.env.PAYOS_API_KEY && process.env.PAYOS_CHECKSUM_KEY,
);
const zaloEnvPresent = Boolean(
  process.env.ZALO_APP_ID && process.env.ZALO_APP_SECRET && process.env.ZALO_CALLBACK_URL,
);

const report = {
  app: 'NEXA-LIFE',
  checkedAt: new Date().toISOString(),
  mode: process.env.APP_MODE || 'PREVIEW_DEMO',
  storageMode: 'MEMORY_PREVIEW_ONLY',
  verifiedRead: false,
  verifiedWrite: false,
  readyForProduction: false,
  envOnlyChecks: {
    supabaseEnvPresent,
    payosEnvPresent,
    zaloEnvPresent,
    commercialActivated: process.env.COMMERCIAL_ACTIVATED === 'true',
    indexingEnabled: process.env.INDEXING_ENABLED === 'true',
    lifecycleOutboundEnabled: process.env.LIFECYCLE_OUTBOUND_ENABLED === 'true',
  },
  statusSummary: {
    configured: {
      supabase: supabaseEnvPresent,
      payos: payosEnvPresent,
      zalo: zaloEnvPresent,
      ownerEmailEnv: Boolean(process.env.NEXA_OWNER_EMAIL),
    },
    verifiedRead: false,
    verifiedWrite: false,
    approved: false,
  },
  ownerEmailConfigured: Boolean(process.env.NEXA_OWNER_EMAIL),
  note: 'CONFIGURED env presence does NOT equal VERIFIED_READ, VERIFIED_WRITE, or APPROVED. Owner email stays server-side only. Production stays locked until live DB read/write checks, Owner UUID verification, and policy sign-off complete.',
};

console.log(JSON.stringify(report, null, 2));
