

# Plan: Open Demo Access — Remove All Auth Guards

Since this is a fully functional demo, we need to make every page accessible without authentication while keeping the app functional for both logged-in and anonymous users.

## Changes Required

### 1. Update `AuthContext.tsx` — Make auth optional/graceful
- Provide sensible defaults when no user is logged in (empty roles, null user/profile)
- Make `hasRole` return `true` for all roles when no user is logged in (demo mode)
- Add a `isDemoMode` flag that's true when no session exists

### 2. Update `ProtectedRoute.tsx` — Remove auth enforcement
- Remove the redirect to `/auth` when no session exists
- Remove role-based access checks
- Simply render children always

### 3. Update `App.tsx` — Remove ProtectedRoute wrappers
- Remove all `<ProtectedRoute>` and `allowedRoles` wrappers from routes
- Keep the `DashboardLayout` wrapper (handled by each page internally)

### 4. Update `AppSidebar.tsx` — Show all nav items
- Remove role-based filtering on nav items (set all `show: true`)
- Handle null user/profile gracefully for display

### 5. Update `useEngagementTracking.ts` — Skip tracking for anonymous users
- Already guards with `if (!user) return;` — no change needed

### 6. Update `SupportChat.tsx` — Allow anonymous chat or hide gracefully
- Make chat work without auth, or show it without requiring login

### 7. Update `Dashboard.tsx` — Default to admin-like view for anonymous users
- When no roles exist, show full dashboard (treat as admin for demo)

### 8. Guard all Supabase mutations across pages
- Components that call `supabase.from(...).insert/update/delete` with `user.id` need null checks so they don't crash for anonymous users
- Pages: `Shipments.tsx`, `Settings.tsx`, `ERP.tsx`, `CRM.tsx`, and their sub-components (`CRMSetupWizard`, `ERPSetupWizard`, `ReferralCard`, `OnboardingWizard`, etc.)

## Files to modify
- `src/components/ProtectedRoute.tsx` — passthrough only
- `src/App.tsx` — unwrap ProtectedRoute from all routes
- `src/contexts/AuthContext.tsx` — graceful anonymous defaults
- `src/components/layout/AppSidebar.tsx` — show all items, handle null user
- `src/pages/Dashboard.tsx` — default to full view
- `src/components/chat/SupportChat.tsx` — handle anonymous
- Various page/component files — null-safe user references

