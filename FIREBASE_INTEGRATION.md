# Firebase Integration Guide

## Overview

This document provides a comprehensive guide to the Firebase Authentication and Firestore integration in the TaskWise application.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Application                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Auth      │  │  Firestore     │  │  Components  │    │
│  │   Service    │  │  Service      │  │              │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
│         │                  │                  │            │
└─────────┼──────────────────┼──────────────────┼──────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    Firebase Services                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │  Firebase    │  │  Firestore   │  │  Analytics   │    │
│  │  Auth        │  │  Database    │  │              │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Authentication Flow:**
   - User signs up/signs in → Firebase Auth
   - Auth state change detected → User profile created/fetched from Firestore
   - User profile loaded → Role-based routing

2. **Data Synchronization:**
   - User actions → Firestore operations
   - Firestore updates → React state updates
   - Real-time listeners (optional) → UI updates

## File Structure

```
src/
├── lib/
│   └── firebase/
│       ├── config.ts          # Firebase initialization
│       ├── auth.ts             # Authentication service
│       └── firestore.ts        # Firestore service
├── hooks/
│   └── useAuth.tsx             # Authentication hook/context
├── components/
│   └── auth/
│       └── ProtectedRoute.tsx  # Route protection component
└── pages/
    ├── Auth.tsx                # Login/signup page
    └── RoleSelect.tsx          # Role selection page
```

## Firestore Data Structure

### Collections

#### 1. `userProfiles`
- **Document ID:** User UID (from Firebase Auth)
- **Fields:**
  ```typescript
  {
    uid: string;
    email: string;
    displayName: string;
    role: "admin" | "employee" | "client" | null;
    avatar?: string;
    phone?: string;
    department?: string;
    company?: string;
    status?: "Active" | "Inactive" | "Pending";
    createdAt: string;
    updatedAt: string;
  }
  ```

#### 2. `roles`
- **Document ID:** Auto-generated
- **Fields:**
  ```typescript
  {
    id: string;
    name: "admin" | "employee" | "client";
    permissions: string[];
    description: string;
    createdAt: string;
  }
  ```

#### 3. `appSettings`
- **Document ID:** Auto-generated
- **Fields:**
  ```typescript
  {
    id: string;
    key: string;
    value: any;
    updatedAt: Timestamp;
  }
  ```

#### 4. `employees`
- **Document ID:** Auto-generated or Employee ID
- **Fields:** (matches existing Employee interface)

#### 5. `clients`
- **Document ID:** Auto-generated or Client ID
- **Fields:** (matches existing Client interface)

#### 6. `projects`
- **Document ID:** Auto-generated or Project ID
- **Fields:** (matches existing Project interface)

#### 7. `tasks`
- **Document ID:** Auto-generated or Task ID
- **Fields:** (matches existing Task interface)

#### 8. `messages`
- **Document ID:** Auto-generated or Message ID
- **Fields:** (matches existing Message interface)

#### 9. `notifications`
- **Document ID:** Auto-generated or Notification ID
- **Fields:** (matches existing Notification interface)

## Integration Steps

### 1. Environment Setup

1. Create a `.env` file in the project root:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

2. Install dependencies:
   ```bash
   npm install firebase
   ```

### 2. Firebase Console Setup

1. Enable Authentication:
   - Go to Firebase Console → Authentication
   - Enable "Email/Password" sign-in method

2. Enable Firestore:
   - Go to Firebase Console → Firestore Database
   - Create database in production mode
   - Set location (choose closest to your users)

3. Deploy Security Rules:
   - Go to Firebase Console → Firestore Database → Rules
   - Copy contents from `firestore.rules`
   - Publish rules

### 3. Application Initialization

The app automatically initializes Firestore collections on startup via `AppInitializer` component in `App.tsx`.

### 4. Authentication Flow

1. **Sign Up:**
   - User fills form → `signUp()` called
   - Firebase Auth creates user
   - User profile created in Firestore
   - Redirect to role selection

2. **Sign In:**
   - User fills form → `signIn()` called
   - Firebase Auth authenticates
   - User profile loaded from Firestore
   - Redirect based on role

3. **Role Selection:**
   - User selects role → `updateUserRole()` called
   - User profile updated in Firestore
   - Redirect to role-specific dashboard

### 5. Protected Routes

All dashboard routes are wrapped with `<ProtectedRoute>` component:
- Checks authentication status
- Verifies user role
- Redirects unauthorized users

## Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env` file to version control
- ✅ Use `.env.example` as template
- ✅ Use environment variables for all sensitive data

### 2. Firestore Security Rules
- ✅ Implemented in `firestore.rules`
- ✅ Role-based access control
- ✅ User ownership validation
- ✅ Field-level validation

### 3. Authentication
- ✅ Password requirements enforced (min 8 characters)
- ✅ Email verification (optional, can be enabled)
- ✅ Password reset functionality
- ✅ Session management via Firebase Auth

### 4. Data Validation
- ✅ TypeScript interfaces for type safety
- ✅ Firestore rules for server-side validation
- ✅ Client-side validation in forms

## API Reference

### Authentication Methods

#### `signUp(email, password, displayName)`
Creates a new user account and profile.

#### `signIn(email, password)`
Authenticates an existing user.

#### `logout()`
Signs out the current user.

#### `resetPassword(email)`
Sends password reset email.

#### `updateUserRole(role)`
Updates user's role in Firestore.

### Firestore Methods

#### `getUserProfile(uid)`
Retrieves user profile by UID.

#### `updateUserProfile(uid, updates)`
Updates user profile fields.

#### `createDocument(collection, data, docId?)`
Creates a new document in a collection.

#### `getDocument(collection, docId)`
Retrieves a document by ID.

#### `updateDocument(collection, docId, updates)`
Updates document fields.

#### `deleteDocument(collection, docId)`
Deletes a document.

## Error Handling

All Firebase operations include error handling:
- Auth errors converted to user-friendly messages
- Firestore errors logged and displayed
- Network errors handled gracefully
- Loading states managed in UI

## Migration from Local State

The existing Zustand store (`src/lib/store.ts`) can be gradually migrated:

1. **Phase 1:** Keep Zustand for UI state, use Firestore for persistence
2. **Phase 2:** Replace Zustand operations with Firestore operations
3. **Phase 3:** Remove Zustand, use Firestore + React Query for state management

## Testing Checklist

- [ ] User can sign up with email/password
- [ ] User can sign in with email/password
- [ ] User can reset password
- [ ] User profile created in Firestore on signup
- [ ] User can select role
- [ ] Role selection updates Firestore
- [ ] Protected routes redirect unauthenticated users
- [ ] Role-based access control works
- [ ] Firestore collections initialize on app start
- [ ] Security rules prevent unauthorized access

## Troubleshooting

### Common Issues

1. **"Missing required Firebase environment variables"**
   - Check `.env` file exists and has all required variables
   - Restart dev server after creating/updating `.env`

2. **"Permission denied" errors**
   - Check Firestore security rules are deployed
   - Verify user is authenticated
   - Check user role matches required permissions

3. **Collections not initializing**
   - Check browser console for errors
   - Verify Firestore is enabled in Firebase Console
   - Check network connectivity

4. **Auth state not persisting**
   - This is normal - Firebase Auth handles session persistence
   - Check browser localStorage for auth tokens

## Next Steps

1. **Real-time Updates:** Add Firestore listeners for real-time data sync
2. **File Storage:** Integrate Firebase Storage for document uploads
3. **Offline Support:** Enable Firestore offline persistence
4. **Analytics:** Implement Firebase Analytics tracking
5. **Performance:** Add Firestore indexes for complex queries

## Support

For issues or questions:
1. Check Firebase Console for errors
2. Review browser console logs
3. Check Firestore security rules
4. Verify environment variables

