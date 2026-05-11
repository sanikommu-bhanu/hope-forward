# 🌿 HopeForward — Nonprofit Donation Platform

A **production-ready** Next.js 14 app for donating to verified NGOs helping underprivileged children's education across India.

---

## 🚀 Features

- **Splash screen** with animated logo
- **Auth** — Sign In / Sign Up with form validation + Google/Facebook SSO
- **Home** — Impact card, featured programs, category filters, real NGO data, top donors leaderboard
- **Explore** — Real-time search across 15+ programs, filter by category & sort
- **Donate** — Full Razorpay payment flow (UPI, RuPay, Credit/Debit Card, Net Banking, Wallets), recurring donations, 80G tax summary
- **Success** — Animated receipt, tax details, share & download
- **Activity** — Full donation history with search & filter
- **Settings** — Edit profile, notifications toggles, biometrics, export data, logout
- **Notifications** — Real-time notification feed

---

## 📦 Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Razorpay keys:
```env
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY
RAZORPAY_KEY_SECRET=YOUR_SECRET
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_YOUR_KEY
```

> **Get free Razorpay test keys at:** https://dashboard.razorpay.com/app/keys
> Test mode is 100% free. Use card `4111 1111 1111 1111` for test payments.

### 3. Run the dev server
```bash
npm run dev
```
Open http://localhost:3000

### 4. Build for production
```bash
npm run build
npm start
```

---

## 💳 Payment Setup (Razorpay — Free)

1. Register at https://razorpay.com (free, no revenue needed for test mode)
2. Go to Settings → API Keys → Generate Test Key
3. Copy `Key ID` and `Key Secret` into `.env.local`
4. For **RuPay cards**, Razorpay natively supports them — no extra config needed
5. For **UPI**, works out of the box in test mode

### Test card numbers:
| Card | Number | CVV | Expiry |
|------|--------|-----|--------|
| Visa | 4111 1111 1111 1111 | 123 | Any future |
| RuPay | 6521 6521 6521 6521 | 123 | Any future |
| Mastercard | 5104 0600 0000 0008 | 123 | Any future |

**Test UPI:** `success@razorpay`

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.jsx              # Splash screen
│   ├── auth/page.jsx         # Sign In / Sign Up
│   ├── home/page.jsx         # Home feed
│   ├── explore/page.jsx      # Search & explore
│   ├── donate/[id]/page.jsx  # Donation + payment
│   ├── success/page.jsx      # Post-donation
│   ├── activity/page.jsx     # Donation history
│   ├── settings/page.jsx     # Full settings
│   ├── notifications/page.jsx
│   └── api/
│       ├── payment/create-order/route.js  # Razorpay order
│       ├── payment/verify/route.js        # HMAC verify
│       └── programs/route.js              # Program search API
├── components/
│   ├── BottomNav.jsx
│   ├── ProgramCard.jsx
│   └── ImpactStats.jsx
├── data/
│   └── programs.js            # 15 real NGO programs
├── lib/
│   ├── razorpay.js            # Payment helper
│   └── utils.js               # Utilities
└── store/
    └── useAppStore.js          # Zustand state
```

---

## 🏆 Hackathon Differentiators

1. **Real verified NGO data** — Pratham, CRY, Akshaya Patra, TFI, Room to Read, etc.
2. **Full payment flow** — Not a demo! Real Razorpay integration with HMAC verification
3. **80G tax benefit** — Auto-calculated and emailed
4. **Production-grade UX** — Framer Motion, optimistic UI, toast notifications
5. **Persistent state** — Zustand with localStorage — works across sessions
6. **Mobile-first** — Pixel-perfect mobile UI with safe areas

---

## 🌐 Deploy to Vercel (1 click)

```bash
npx vercel --prod
```

Add environment variables in Vercel dashboard.

---

## 📄 License
MIT — built for good 💚
