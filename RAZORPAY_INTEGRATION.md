# Razorpay Payment Gateway Integration Guide

## Overview
This guide covers integrating Razorpay for both one-time orders and subscription payments.

## Prerequisites

### 1. Create Razorpay Account
1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up/Login
3. Complete KYC verification (required for live payments)
4. Go to **Settings** → **API Keys**
5. Copy your **Key ID** and **Key Secret**

### 2. Environment Variables

#### Backend (.env)
```env
RAZORPAY_KEY_ID=your_key_id_here
RAZORPAY_KEY_SECRET=your_key_secret_here
```

#### Frontend (.env)
```env
VITE_RAZORPAY_KEY_ID=your_key_id_here
```

**Important:** 
- Use **Test Keys** for development
- Use **Live Keys** for production
- Never commit keys to git (already in .gitignore)

## Payment Flow

### For Orders (One-time payments):
1. User clicks "Place Order"
2. Frontend creates order on backend → gets order ID
3. Frontend initializes Razorpay checkout with order details
4. User completes payment
5. Razorpay webhook/redirect confirms payment
6. Backend verifies payment signature
7. Order status updated to "paid"

### For Subscriptions:
1. User selects subscription plan
2. Frontend creates subscription order
3. Razorpay subscription checkout initialized
4. User completes payment
5. Webhook confirms recurring payment setup
6. Subscription activated

## Features Supported

✅ Credit/Debit Cards  
✅ UPI (all apps)  
✅ Net Banking  
✅ Wallets (Paytm, PhonePe, etc.)  
✅ EMI  
✅ Razorpay Subscriptions (for recurring payments)

## Security

- Payment signature verification on backend
- Webhook verification for payment confirmations
- PCI-DSS compliant (Razorpay handles card data)
- No sensitive payment data stored

## Testing

Use Razorpay test cards:
- **Success:** 4111 1111 1111 1111
- **Failure:** 4000 0000 0000 0002
- CVV: Any 3 digits
- Expiry: Any future date

## Next Steps

1. Install Razorpay SDKs
2. Create payment routes
3. Update frontend components
4. Add webhook handlers
5. Test with test keys


