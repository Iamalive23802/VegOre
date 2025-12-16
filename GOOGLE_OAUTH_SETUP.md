# Google OAuth Setup Guide

## Step-by-Step Instructions

### 1. Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Name it (e.g., "VegOre App")

### 2. Configure OAuth Consent Screen
1. Navigate to **APIs & Services** → **OAuth consent screen**
2. Choose **External** (or Internal if only for your organization)
3. Fill in required fields:
   - **App name**: VegOre
   - **User support email**: Your email
   - **Developer contact**: Your email
4. Click **Save and continue** through all steps

### 3. Create OAuth 2.0 Client ID
1. Navigate to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Select **Web application**
4. Configure:
   - **Name**: VegOre Web Client
   - **Authorized JavaScript origins**:
     - `http://localhost:5173` (Frontend local)
     - `http://localhost:5174` (Admin local, if needed)
     - Your production URL (e.g., `https://yourdomain.com`)
   - **Authorized redirect URIs**:
     - `http://localhost:5173` (Frontend local)
     - Your production URL (e.g., `https://yourdomain.com`)
5. Click **Create**
6. **Copy the Client ID** (you'll need this)

### 4. Update Environment Variables

#### Frontend (.env)
Add to `VegOre/frontend/.env`:
```
VITE_BACKEND_URL=http://localhost:4000
VITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
```

#### Backend (.env)
Update `VegOre/Backend/.env`:
```
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
```

### 5. Restart Servers
After updating `.env` files:
```bash
# Restart frontend
cd VegOre/frontend
npm run dev

# Restart backend (if running)
cd VegOre/Backend
npm run server
```

## Important Notes

- The **Client ID** is public and safe to use in frontend code
- The **Client Secret** is NOT needed for this implementation (we use ID token verification)
- Make sure authorized origins match your actual URLs exactly
- For production, add your production URLs to authorized origins

## Troubleshooting

- **Error 400: invalid_request**: Check that Client ID is correct and origins are configured
- **Access blocked**: Verify OAuth consent screen is published (or add test users)
- **Redirect URI mismatch**: Ensure redirect URIs in Google Console match your app URLs exactly


