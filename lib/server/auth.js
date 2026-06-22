import { Resend } from 'resend';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '@/lib/server/db';
import { getSettings } from '@/lib/server/settings';

// ---------- Config helpers ----------
export const OTP_TTL_MIN = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_SEC = 60;

export function getJwtSecret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) throw new Error('JWT_SECRET must be at least 16 chars; set it in .env');
  return s;
}

export function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export function getFromEmail() {
  return process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
}

// ---------- OTP ----------
function generateOtp() {
  // 6-digit zero-padded code
  const n = crypto.randomInt(0, 1_000_000);
  return n.toString().padStart(6, '0');
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export async function requestOtp({ email, name, purpose = 'signin' }) {
  const e = normalizeEmail(email);
  if (!e || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) {
    return { ok: false, status: 400, error: 'Invalid email address' };
  }
  const db = await getDb();
  // Cooldown check
  const last = await db.collection('otps').findOne({ email: e }, { sort: { created_at: -1 } });
  if (last && (Date.now() - new Date(last.created_at).getTime()) < OTP_RESEND_COOLDOWN_SEC * 1000) {
    const wait = OTP_RESEND_COOLDOWN_SEC - Math.floor((Date.now() - new Date(last.created_at).getTime()) / 1000);
    return { ok: false, status: 429, error: `Please wait ${wait}s before requesting another code.` };
  }

  const code = generateOtp();
  const code_hash = await bcrypt.hash(code, 10);
  const expires_at = new Date(Date.now() + OTP_TTL_MIN * 60_000);
  await db.collection('otps').deleteMany({ email: e }); // only one active per email
  await db.collection('otps').insertOne({
    email: e, code_hash, purpose, name: name || null,
    attempts: 0, created_at: new Date(), expires_at,
  });

  // Send via Resend if configured; in dev print to console too
  const resend = getResend();
  const settings = await getSettings();
  const subject = `${code} is your verification code – ${settings.site_name || 'Swathi Gudiyattam Textiles'}`;
  const html = buildOtpEmail({ code, name, settings });
  let delivered = false;
  let provider_error = null;
  if (resend) {
    try {
      const r = await resend.emails.send({ from: getFromEmail(), to: e, subject, html });
      delivered = !!r?.data?.id;
      if (r?.error) provider_error = r.error?.message || String(r.error);
    } catch (err) {
      provider_error = err.message;
    }
  } else {
    provider_error = 'RESEND_API_KEY not configured';
  }
  // Always log OTP for development visibility
  console.log(`[OTP] ${e} -> ${code} (${purpose}) | delivered=${delivered} provider=${provider_error || 'ok'}`);
  return {
    ok: true, status: 200,
    email: e,
    delivered,
    dev_otp: process.env.NODE_ENV !== 'production' ? code : undefined,
    provider_error,
    cooldown_sec: OTP_RESEND_COOLDOWN_SEC,
    expires_in_min: OTP_TTL_MIN,
  };
}

export async function verifyOtp({ email, code }) {
  const e = normalizeEmail(email);
  if (!e || !code) return { ok: false, status: 400, error: 'Missing email or code' };
  const db = await getDb();
  const row = await db.collection('otps').findOne({ email: e });
  if (!row) return { ok: false, status: 400, error: 'No code found. Request a new one.' };
  if (new Date(row.expires_at) < new Date()) {
    await db.collection('otps').deleteOne({ _id: row._id });
    return { ok: false, status: 400, error: 'Code expired. Request a new one.' };
  }
  if (row.attempts >= OTP_MAX_ATTEMPTS) {
    await db.collection('otps').deleteOne({ _id: row._id });
    return { ok: false, status: 429, error: 'Too many failed attempts. Request a new code.' };
  }
  const ok = await bcrypt.compare(String(code).trim(), row.code_hash);
  if (!ok) {
    await db.collection('otps').updateOne({ _id: row._id }, { $inc: { attempts: 1 } });
    return { ok: false, status: 400, error: 'Invalid code', attempts_left: OTP_MAX_ATTEMPTS - (row.attempts + 1) };
  }
  // Success: consume the OTP
  await db.collection('otps').deleteOne({ _id: row._id });

  // Upsert user
  let user = await db.collection('users').findOne({ email: e });
  if (!user) {
    const newUser = {
      id: crypto.randomUUID(),
      email: e,
      name: row.name || e.split('@')[0],
      phone: null,
      role: 'customer',
      email_verified: true,
      created_at: new Date(),
    };
    await db.collection('users').insertOne(newUser);
    user = newUser;
  } else if (!user.email_verified) {
    await db.collection('users').updateOne({ _id: user._id }, { $set: { email_verified: true } });
    user.email_verified = true;
  }
  const { _id, ...userClean } = user;
  const token = signSession(userClean);
  return { ok: true, status: 200, user: userClean, token };
}

export function signSession(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name, role: user.role || 'customer' },
    getJwtSecret(),
    { expiresIn: '30d' }
  );
}

export function verifySessionToken(token) {
  try { return jwt.verify(token, getJwtSecret()); } catch { return null; }
}

export function getSessionCookie(token) {
  // Returns Set-Cookie value for HTTP-only session cookie
  const isProd = process.env.NODE_ENV === 'production';
  const maxAge = 60 * 60 * 24 * 30; // 30 days
  return [
    `sgt_session=${token}`,
    `Path=/`,
    `Max-Age=${maxAge}`,
    `HttpOnly`,
    `SameSite=Lax`,
    isProd ? 'Secure' : '',
  ].filter(Boolean).join('; ');
}

export function clearedSessionCookie() {
  return `sgt_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`;
}

export function getSessionFromRequest(request) {
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)sgt_session=([^;]+)/);
  if (!match) return null;
  return verifySessionToken(decodeURIComponent(match[1]));
}

// ---------- Email template ----------
function buildOtpEmail({ code, name, settings }) {
  const brand = settings.site_name || 'Swathi Gudiyattam Textiles';
  const tagline = settings.tagline || 'Premium South Indian Sarees';
  const phone = settings.business_phone || '';
  const greet = name ? `Hi ${escapeHtml(name)},` : 'Hello,';
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#faf6f1;font-family:Helvetica,Arial,sans-serif;color:#2a1a1f;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background:#faf6f1;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="560" style="background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #efe5d6;">
        <tr><td style="background:linear-gradient(135deg,#5a131e,#7a1f2e);padding:32px 28px;text-align:center;color:#f7e9c8;">
          <div style="font-family:Georgia,'Playfair Display',serif;font-size:30px;letter-spacing:0.5px;color:#f0c95a;">${escapeHtml(brand)}</div>
          <div style="font-size:11px;letter-spacing:6px;margin-top:6px;text-transform:uppercase;color:#f3d97a;">${escapeHtml(tagline)}</div>
        </td></tr>
        <tr><td style="padding:30px 32px;">
          <p style="margin:0 0 12px;font-size:15px;">${greet}</p>
          <p style="margin:0 0 16px;font-size:15px;color:#4b3641;">Use the verification code below to sign in to your account. This code is valid for <b>${OTP_TTL_MIN} minutes</b>.</p>
          <div style="text-align:center;margin:24px 0;">
            <div style="display:inline-block;background:#faf2e3;border:1px dashed #d6b772;color:#5a131e;font-size:30px;letter-spacing:14px;padding:18px 28px;border-radius:10px;font-weight:700;font-family:'Courier New',monospace;">${escapeHtml(code)}</div>
          </div>
          <p style="margin:0 0 8px;font-size:13px;color:#7a6772;">If you didn't request this, you can safely ignore this email.</p>
          <p style="margin:20px 0 0;font-size:13px;color:#7a6772;">— Team ${escapeHtml(brand)}${phone ? `<br/>${escapeHtml(phone)}` : ''}</p>
        </td></tr>
        <tr><td style="background:#faf2e3;text-align:center;padding:14px;font-size:11px;color:#8a7361;">
          © ${new Date().getFullYear()} ${escapeHtml(brand)}. Crafted with ❤ in Tamil Nadu.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
function escapeHtml(s) { return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
