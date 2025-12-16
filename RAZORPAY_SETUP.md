# Razorpay Payment Gateway - Setup Instructions

## ✅ Integration Complete!

All Razorpay integration code has been added to your application. Follow these steps to activate it:

## Step 1: Get Razorpay API Keys

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up/Login (complete KYC for live mode)
3. Navigate to **Settings** → **API Keys**
4. Copy your **Key ID** and **Key Secret**
   - Use **Test Keys** for development
   - Use **Live Keys** for production

## Step 2: Configure Environment Variables

### Backend (.env)
Add to `VegOre/Backend/.env`:
```env
RAZORPAY_KEY_ID=your_key_id_here
RAZORPAY_KEY_SECRET=your_key_secret_here
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here  # Optional, for webhooks
```

### Frontend (.env)
Add to `VegOre/frontend/.env`:
```env
VITE_BACKEND_URL=http://localhost:4000
VITE_GOOGLE_CLIENT_ID=422497219490-odkr8ugviu4o7hc3749mnb21914e61r8.apps.googleusercontent.com
VITE_RAZORPAY_KEY_ID=your_key_id_here
```

## Step 3: Restart Servers

After adding the keys, restart both servers:

```bash
# Backend
cd VegOre/Backend
npm run server

# Frontend (new terminal)
cd VegOre/frontend
npm run dev
```

## Step 4: Test Payment Flow

### Test Cards (Razorpay Test Mode)
- **Success:** `4111 1111 1111 1111`
- **Failure:** `4000 0000 0000 0002`
- **CVV:** Any 3 digits
- **Expiry:** Any future date

### Test Flow
1. Add items to cart
2. Click "Checkout"
3. Fill in address details
4. Click "Place Order"
5. Razorpay checkout modal opens
6. Use test card details
7. Payment completes → Order created

## Features Integrated

✅ **One-time Payments** (Orders)
- Credit/Debit Cards
- UPI
- Net Banking
- Wallets

✅ **Subscription Payments**
- Same payment methods
- Recurring billing support

✅ **Security**
- Payment signature verification
- Webhook support for payment confirmations
- PCI-DSS compliant (Razorpay handles card data)

## Payment Flow

### For Orders:
1. User clicks "Place Order"
2. Frontend creates Razorpay order → Gets order ID
3. Razorpay checkout modal opens
4. User completes payment
5. Payment verified on backend
6. Order created in database with payment status "paid"

### For Subscriptions:
1. User selects subscription plan
2. Razorpay order created
3. Payment completed
4. Subscription activated in database

## Webhook Setup (Optional but Recommended)

For production, set up webhooks to handle payment confirmations:

1. Go to Razorpay Dashboard → **Settings** → **Webhooks**
2. Add webhook URL: `https://yourdomain.com/api/payment/webhook`
3. Select events:
   - `payment.captured`
   - `payment.failed`
   - `subscription.charged`
4. Copy webhook secret and add to backend `.env`

## Troubleshooting

### "Razorpay is not defined"
- Make sure Razorpay script is loaded in `index.html`
- Check browser console for script loading errors

### "Invalid key_id"
- Verify `VITE_RAZORPAY_KEY_ID` in frontend `.env`
- Restart frontend dev server after adding env variable

### "Payment verification failed"
- Check `RAZORPAY_KEY_SECRET` in backend `.env`
- Ensure backend server is running

### Payment modal doesn't open
- Check browser console for errors
- Verify Razorpay script is loaded
- Check network tab for API calls

## Files Modified/Created

### Backend:
- ✅ `controllers/paymentController.js` - Payment logic
- ✅ `routes/paymentRoutes.js` - Payment routes
- ✅ `server.js` - Added payment routes

### Frontend:
- ✅ `components/CheckoutModal.jsx` - Integrated Razorpay checkout
- ✅ `pages/Subscription/Payment.jsx` - Integrated Razorpay for subscriptions
- ✅ `index.html` - Added Razorpay script

## Next Steps

1. Add Razorpay keys to `.env` files
2. Restart servers
3. Test with test cards
4. Complete KYC for live mode
5. Switch to live keys for production

## Support

- [Razorpay Documentation](https://razorpay.com/docs/)
- [Razorpay Test Cards](https://razorpay.com/docs/payments/test-cards/)
- [Razorpay Dashboard](https://dashboard.razorpay.com/)

---

**Note:** Never commit API keys to git. They're already in `.gitignore`.


