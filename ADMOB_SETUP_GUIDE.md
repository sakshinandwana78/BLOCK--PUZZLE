 # Google AdMob Setup Guide

## Step 1: Create Google AdMob Account

1. Go to [Google AdMob](https://admob.google.com/)
2. Sign in with your Google account
3. Click "Get Started" and follow the setup process

## Step 2: Create Your App in AdMob

1. In AdMob dashboard, click "Apps" in the left sidebar
2. Click "Add App"
3. Choose "No" if your app is not published yet, or "Yes" if it's already on app stores
4. Enter your app details:
   - App name: "BLOCK--PUZZLE"
   - Platform: Android and/or iOS
   - Category: Games

## Step 3: Get Your App ID

After creating your app, you'll get an App ID that looks like:
- Android: `ca-app-pub-1234567890123456~1234567890`
- iOS: `ca-app-pub-1234567890123456~0987654321`

## Step 4: Create Ad Units

1. In your app dashboard, click "Ad units"
2. Click "Add ad unit"
3. Choose "Banner" ad format
4. Configure your banner ad:
   - Ad unit name: "Game Banner"
   - Ad size: Banner (320x50)
5. Click "Create ad unit"
6. Copy the Ad Unit ID (looks like: `ca-app-pub-1234567890123456/1234567890`)

## Step 5: Update Your App Configuration

### Update app.json
Replace the placeholder App IDs in `app.json` with your real App IDs:

```json
"android": {
  "config": {
    "googleMobileAdsAppId": "ca-app-pub-YOUR-ANDROID-APP-ID"
  }
},
"ios": {
  "config": {
    "googleMobileAdsAppId": "ca-app-pub-YOUR-IOS-APP-ID"
  }
}
```

### Update MiniGameScreen.js
Replace the test Ad Unit ID in `MiniGameScreen.js` with your real Ad Unit ID:

```javascript
<AdMobBanner
  bannerSize="fullBanner"
  adUnitID="ca-app-pub-YOUR-AD-UNIT-ID" // Replace with your real Ad Unit ID
  servePersonalizedAds={true}
  onDidFailToReceiveAdWithError={(error) => console.log('Banner ad failed to load:', error)}
/>
```

## Step 6: Test Your Ads

### For Development/Testing:
- Keep using test Ad Unit IDs during development
- Test Ad Unit ID for Banner: `ca-app-pub-3940256099942544/6300978111`

### For Production:
- Only use your real Ad Unit IDs when publishing to app stores
- Never use test Ad Unit IDs in production builds

## Step 7: App Store Requirements

### For Google Play Store:
- Add your AdMob App ID to the app
- Ensure your app complies with Google Play policies
- Add privacy policy if collecting user data

### For Apple App Store:
- Add your AdMob App ID to the app
- Configure App Tracking Transparency (ATT) if targeting iOS 14.5+
- Add privacy policy

## Important Notes

1. **Revenue Threshold**: You need to earn at least $100 before AdMob pays out
2. **Ad Policies**: Follow Google AdMob policies to avoid account suspension
3. **Testing**: Always test with test Ad Unit IDs during development
4. **Privacy**: Implement proper privacy controls and user consent
5. **Performance**: Monitor ad performance and user experience

## Troubleshooting

- **Ads not showing**: Check your Ad Unit ID and App ID are correct
- **"Ad failed to load"**: This is normal during development with test IDs
- **Account suspended**: Review AdMob policies and contact support

## Next Steps After Setup

1. Replace placeholder IDs with your real AdMob IDs
2. Test the app thoroughly
3. Build and publish your app
4. Monitor ad performance in AdMob dashboard
5. Optimize ad placement based on user behavior

Remember to keep your AdMob account information secure and never share your App IDs publicly in code repositories!