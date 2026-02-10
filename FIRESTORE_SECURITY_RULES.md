# Firestore Security Rules Setup

## ⚠️ Important: You Must Configure These Rules in Your Firebase Console

The current errors "Missing or insufficient permissions" occur because your Firestore Database doesn't have the proper security rules configured.

## How to Apply Security Rules

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Firestore Database** → **Rules** tab
4. Replace the existing rules with the code below
5. Click **Publish**

## Security Rules (Copy & Paste This)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Allow authenticated users to read/write their own profile
    match /userProfiles/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Allow authenticated users to create and manage their nutrition plans
    match /nutritionPlans/{document=**} {
      allow create: if request.auth != null;
      allow read, update, delete: if request.auth.uid == resource.data.userId;
    }
    
    // Allow authenticated users to log and view their progress
    match /progress/{document=**} {
      allow create: if request.auth != null;
      allow read: if request.auth.uid == resource.data.userId;
      allow update, delete: if request.auth.uid == resource.data.userId;
    }
  }
}
```

## What These Rules Do

- ✅ **userProfiles**: Only the authenticated user can read/write their own profile
- ✅ **nutritionPlans**: Users can create plans; only owner can view, edit, delete
- ✅ **progress**: Users can log progress; only owner can view/manage their entries
- 🔒 All other access is denied by default

## Testing the Rules

After applying, test by:
1. Login to the app
2. Complete onboarding (saves preferences)
3. Check if preferences appear in Firestore Console
4. Try editing profile settings

## Troubleshooting

If you still see permission errors:
1. Verify rules are published (not in draft)
2. Check that Firebase Authentication is enabled
3. Ensure email/password auth provider is enabled
4. Clear browser cache and refresh

## Production Considerations

⚠️ **Before deploying to production:**
- Review these rules for your specific use case
- Consider adding Firestore index if queries become complex
- Implement additional validation rules if needed
- Monitor Firebase quota usage

## Alternative: Development Rules (Testing Only)

For local development testing ONLY (⚠️ NOT SECURE):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Never use the above rules in production!**
