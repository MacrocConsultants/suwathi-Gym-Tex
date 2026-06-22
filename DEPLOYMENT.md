# Deployment Guide — Swathi Gudiyattam Textiles

This Next.js 15 app can be deployed on **Vercel** (recommended, fully serverless) or **Render** (Node Web Service). Both deployments use the same codebase — only the env vars differ.

---

## 1. Prerequisites

### MongoDB (REQUIRED)
Free-tier Atlas cluster works perfectly.
1. Go to https://www.mongodb.com/cloud/atlas → create a free M0 cluster.
2. Database Access → add a user (e.g. `sgt_user` / strong password).
3. Network Access → add IP `0.0.0.0/0` (or restrict to Vercel/Render egress IPs).
4. Connect → `Drivers` → copy the URI — looks like `mongodb+srv://USER:PASS@cluster.xxxx.mongodb.net/?retryWrites=true&w=majority`.
5. Append `&appName=swathi` if you wish. Replace `USER`/`PASS` with your credentials.

### Resend (for customer OTP emails)
1. Sign up at https://resend.com
2. **API Keys** → create a key. It starts with `re_`. Copy it.
3. **Domains** → either:
   - **Quick start**: use `onboarding@resend.dev` as the sender (Resend's shared sandbox).
   - **Production**: add and verify your own domain (DKIM, SPF, return-path records). Then use `no-reply@yourdomain.com`.
4. Free tier: 3,000 emails/month, 100/day.

### Cloudinary (optional, for admin image uploads)
1. https://cloudinary.com → dashboard → copy **Cloud Name**, **API Key**, **API Secret**.
2. Settings → Upload → Add upload preset → set to **Unsigned** → copy the preset name.

### Generate JWT secret
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Copy the 96-char hex output.

---

## 2. Environment variables

Every host needs these set (see `.env.example` for the full list):

| Key | Required | Example |
|---|---|---|
| `MONGO_URL` | ✅ | `mongodb+srv://user:pass@cluster.mongodb.net/?retryWrites=true&w=majority` |
| `DB_NAME` | ✅ | `swathi_textiles` |
| `NEXT_PUBLIC_BASE_URL` | ✅ | `https://your-domain.com` (no trailing slash) |
| `ADMIN_PASSWORD` | ✅ | strong password |
| `ADMIN_TOKEN` | ✅ | random string |
| `JWT_SECRET` | ✅ | 96-char hex from above |
| `RESEND_API_KEY` | ✅ | `re_xxx...` |
| `RESEND_FROM_EMAIL` | ✅ | `onboarding@resend.dev` or `no-reply@yourdomain.com` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | optional | `your_cloud` |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | optional | `unsigned_preset_name` |
| `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | optional | from Cloudinary dashboard |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | optional | from Razorpay dashboard |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | optional | `919876543210` (digits only, with country code) |

---

## 3. Deploy to Vercel

1. Push your code to GitHub.
2. https://vercel.com/new → import your repo. Vercel auto-detects Next.js.
3. Build command: `yarn build` · Install command: `yarn install --frozen-lockfile` · Output: `.next` (defaults).
4. **Environment Variables** → paste every key from the table above.
5. Click **Deploy**. First build takes ~2 min.
6. Once deployed, **set `NEXT_PUBLIC_BASE_URL` to the final `https://<project>.vercel.app`** (or your custom domain) and redeploy so SEO meta + sitemap use the right URL.

Vercel preview deploys per branch are supported — add `MONGO_URL` and other env vars to the **Preview** scope too (or duplicate from Production).

---

## 4. Deploy to Render

`render.yaml` is already in the repo — one-click setup:

1. Push your code to GitHub.
2. https://dashboard.render.com → **New** → **Blueprint** → select your repo. Render reads `render.yaml`.
3. Render will prompt for the secrets marked `sync: false`. Paste them from the table above.
4. Click **Apply**. First build ~3-4 min.
5. Once deployed, update `NEXT_PUBLIC_BASE_URL` in the Render dashboard to your `https://<name>.onrender.com` URL and trigger a redeploy.

Manual setup (if you don't want Blueprint):
- Type: **Web Service** · Runtime: **Node** · Branch: `main`
- Build: `yarn install --frozen-lockfile && yarn build`
- Start: `yarn start`
- Health check: `/`
- Add all env vars in the dashboard.

> Render free tier sleeps after 15 min of inactivity. First request after sleep takes ~30s. Upgrade to Starter ($7/mo) for always-on.

---

## 5. Custom domain

- **Vercel**: Project → Domains → Add. Follow DNS instructions.
- **Render**: Service → Settings → Custom Domains → Add. Follow DNS instructions.
- Update `NEXT_PUBLIC_BASE_URL` and the **Canonical Base URL** in `/admin` → Settings → Branding to your final URL so SEO meta uses it.

---

## 6. Post-deploy checklist

- [ ] Visit `/sitemap.xml` — should list all product/category URLs with your domain.
- [ ] Visit `/robots.txt` — should reference your sitemap.
- [ ] Sign in at `/login` with your real email — you should receive the OTP email.
- [ ] Place a test COD order at `/checkout` and confirm it shows in `/admin` → Orders.
- [ ] Open `/admin` → Settings → customize site name, contact, social, GA ID.
- [ ] Submit your sitemap to Google Search Console.

## 7. Going to production checklist

- [ ] Change `ADMIN_PASSWORD` and `ADMIN_TOKEN` from defaults.
- [ ] Set a strong unique `JWT_SECRET`.
- [ ] Verify your sending domain in Resend (avoid using `onboarding@resend.dev` for real customers).
- [ ] Restrict MongoDB Atlas Network Access to your host's egress IPs.
- [ ] Add Google Analytics ID via Admin → Settings → Social & Analytics.
- [ ] Add Razorpay live keys when ready to accept online payments.
