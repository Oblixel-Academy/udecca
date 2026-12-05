const axios = require('axios');
const crypto = require('crypto');

const BASE_URL = process.env.LINKWA_BASE_URL || 'https://linkwa.co.zw/api/v1/third-party';

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.LINKWA_API_KEY}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

// ---- Cached /statement to respect Linkwa's 10/hour rate limit ----
let _stmtCache = { data: null, expiresAt: 0 };
const STMT_CACHE_MS = 15 * 60 * 1000; // 15 minutes
async function getStatementCached(opts = {}) {
  if (_stmtCache.data && _stmtCache.expiresAt > Date.now()) {
    return _stmtCache.data;
  }
  const result = await getStatement(opts);
  if (result.success) {
    _stmtCache.data = result;
    _stmtCache.expiresAt = Date.now() + STMT_CACHE_MS;
  }
  return result;
}
async function createPaymentLink({
  amount, name, description,
  returnUrl, cancelUrl, failureUrl,
  phone, email, imageUrl
}) {
  try {
    const body = {
      amount: Number(amount),
      currency_code: 'USD',
      payment_link_name: name,
      description: description || '',
      return_url: returnUrl,
      stock: 1,
    };
    if (cancelUrl)  body.cancel_url  = cancelUrl;
    if (failureUrl) body.failure_url = failureUrl;
    if (imageUrl)   body.image_url   = imageUrl;
    if (phone || email) {
      body.autofill_contact_details = {};
      if (phone) body.autofill_contact_details.phone_number = phone;
      if (email) body.autofill_contact_details.email = email;
    }
    const res = await axios.post(`${BASE_URL}/payment-links`, body, {
      headers: authHeaders(),
      timeout: 20000,
    });
    const product = res.data?.product || res.data?.payment_link || res.data || {};
    return {
      success: true,
      checkoutUrl: product.checkout_url || product.checkoutUrl,
      externalPaymentLinkId: product.external_payment_link_id || product.externalPaymentLinkId,
      shortUrl: product.short_url || product.shortUrl,
      raw: res.data,
    };
  } catch (error) {
    const body = error?.response?.data || {};
    console.error('[Linkwa] createPaymentLink error:', error.message, body);
    return { success: false, message: body.message || error.message, raw: body };
  }
}

async function getPaymentStatus(shortUrl, paymentReference) {
  try {
    const res = await axios.get(
      `${BASE_URL}/payment-links/${shortUrl}/payments/${paymentReference}/status`,
      { headers: authHeaders(), timeout: 20000 }
    );
    return { success: true, ...res.data };
  } catch (error) {
    const body = error?.response?.data || {};
    return { success: false, message: body.message || error.message, raw: body };
  }
}

async function getPaymentLinkStatus(shortUrl) {
  try {
    const url = BASE_URL + '/payment-links/' + shortUrl;
    const res = await axios.get(url, {
      headers: authHeaders(),
      timeout: 20000,
    });
    const product = res.data?.product || res.data?.payment_link || res.data || {};
    return { success: true, status: product.status, raw: res.data };
  } catch (error) {
    const body = error?.response?.data || {};
    return { success: false, message: body.message || error.message, raw: body };
  }
}

async function getBalance() {
  try {
    const res = await axios.get(`${BASE_URL}/balance`, {
      headers: authHeaders(),
      timeout: 20000,
    });
    return { success: true, ...res.data };
  } catch (error) {
    const body = error?.response?.data || {};
    return { success: false, message: body.message || error.message, raw: body };
  }
}

async function getStatement({ currencyCode = 'USD', perPage = 25, page = 1 } = {}) {
  try {
    const res = await axios.get(
      `${BASE_URL}/statement?currency_code=${currencyCode}&per_page=${perPage}&page=${page}`,
      { headers: authHeaders(), timeout: 20000 }
    );
    return { success: true, ...res.data };
  } catch (error) {
    const body = error?.response?.data || {};
    return { success: false, message: body.message || error.message, raw: body };
  }
}

function verifySignature(rawBody, signature) {
  const secretRaw = process.env.LINKWA_WEBHOOK_SECRET || '';
  const secret = secretRaw.trim();
  console.log('[Linkwa] verify - secret first6:', secret.substring(0,6), '| len:', secret.length, '| sigLen:', (signature||'').length);
  if (!secret) { console.warn('[Linkwa] No webhook secret'); return true; }
  if (!signature) return false;
  const bodyStr = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody);
  const sig = String(signature).trim();
  const tries = [];
  tries.push(['hex-plain', crypto.createHmac('sha256', secret).update(bodyStr).digest('hex')]);
  tries.push(['b64-plain', crypto.createHmac('sha256', secret).update(bodyStr).digest('base64')]);
  try { const dec = Buffer.from(secret, 'base64'); if (dec.length>0) tries.push(['hex-b64secret', crypto.createHmac('sha256', dec).update(bodyStr).digest('hex')]); } catch(e) {}
  for (let [name, exp] of tries) {
    console.log('[Linkwa] try', name, 'recv:', sig.slice(0,8), 'exp:', exp.slice(0,8), 'match:', sig===exp);
    if (sig===exp) return true;
  }
  return false;
}
module.exports = {
  createPaymentLink,
  getPaymentStatus,
  getPaymentLinkStatus,
  getBalance,
  getStatement,
  verifySignature,
  getStatementCached,
};
