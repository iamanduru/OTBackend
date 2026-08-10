import fetch from 'node-fetch';
import dayjs from 'dayjs';


function getMpesaConfig() {
  const {
    MPESA_CONSUMER_KEY,
    MPESA_CONSUMER_SECRET,
    MPESA_SHORTCODE,
    MPESA_PASSKEY,
    MPESA_CALLBACK_URL
  } = process.env;

  if (
    !MPESA_CONSUMER_KEY ||
    !MPESA_CONSUMER_SECRET ||
    !MPESA_SHORTCODE ||
    !MPESA_PASSKEY ||
    !MPESA_CALLBACK_URL
  ) {
    throw new Error('M-Pesa is not configured');
  }

  return {
    consumerKey: MPESA_CONSUMER_KEY,
    consumerSecret: MPESA_CONSUMER_SECRET,
    shortcode: MPESA_SHORTCODE,
    passkey: MPESA_PASSKEY,
    callbackUrl: MPESA_CALLBACK_URL
  };
}

const authUrl = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials';
const stkPushUrl = 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest';

let tokenCache = null;
let tokenExpiry = 0;

async function getAccessToken(){
  const now = Date.now();
  if(tokenCache && now < tokenExpiry) return tokenCache;

  const credentials = Buffer.from(
    `${config.consumerKey}:${config.consumerSecret}`
  ).toString('base64');

  const res = await fetch(authUrl, {
    headers: { Authorization: `Basic ${credentials}` }
  });

  const data = await res.json();

  if (!data.access_token) {
    throw new Error('Failed to obtain M-Pesa access token');
  }

  tokenCache = data.access_token;
  tokenExpiry = now + ((data.expires_in || 3600) -60) * 1000;

  return tokenCache;
}

function getTimestamp() {
  return dayjs().format('YYYYMMDDHHmmss'); // NOTE: HH (24h)
}

function getPassword(config, timestamp) {
  const value = `${config.shortcode}${config.passkey}${timestamp}`;
  return Buffer.from(value).toString('base64');
}

export async function initiateStkPush({
  amount,
  phoneNumber,
  accountReference,
  transactionDesc
}) {
  const config = getMpesaConfig();
  const accessToken = await getAccessToken(config);
  const timestamp = getTimestamp();
  const password = getPassword(config, timestamp);

  const normalizedPhone = phoneNumber.replace(/\+/g, '');

  const payload = {
    BusinessShortCode: config.shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.round(amount),
    PartyA: normalizedPhone,
    PartyB: config.shortcode,
    PhoneNumber: normalizedPhone,
    CallBackURL: config.callbackUrl,
    AccountReference: accountReference,
    TransactionDesc: transactionDesc
  };

  const res = await fetch(stkPushUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json();

  if (data.ResponseCode !== '0') {
    throw new Error(`STK Push initiation failed: ${JSON.stringify(data)}`);
  }

  return data;
}
