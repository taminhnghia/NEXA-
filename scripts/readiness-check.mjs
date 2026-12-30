const report = {
  app: 'NEXA-LIFE',
  checkedAt: new Date().toISOString(),
  mode: process.env.APP_MODE || 'PREVIEW_DEMO',
  readyForProduction: false,
  checks: {
    supabaseConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY),
    payosConfigured: Boolean(process.env.PAYOS_CLIENT_ID && process.env.PAYOS_API_KEY && process.env.PAYOS_CHECKSUM_KEY),
    commercialActivated: process.env.COMMERCIAL_ACTIVATED === 'true',
    indexingEnabled: process.env.INDEXING_ENABLED === 'true',
  },
  ownerEmailTarget: process.env.NEXA_OWNER_EMAIL || 'taminhnghia.com@gmail.com',
  note: 'Production remains locked until TIM completes service setup, verifies Owner privileges, and approves policies.',
};

console.log(JSON.stringify(report, null, 2));
