

## Plan: Fix edge function deploy errors

The publish failure is caused by edge function deployment errors. Several functions have issues that can cause deploy failures:

### Issue 1: Untyped catch variables
Four edge functions use `e.message` or `error.message` in catch blocks without type checking. Deno's strict mode treats caught errors as `unknown`, not `Error`, causing compilation failures.

**Affected files and fixes:**
- `supabase/functions/crm-webhook-inbound/index.ts` (line 224): Change `e.message` to `(e instanceof Error ? e.message : "Unknown error")`
- `supabase/functions/crm-webhook-outbound/index.ts` (lines 68, 91): Same fix for `e.message`
- `supabase/functions/erp-webhook-inbound/index.ts` (line 186): Change `error.message` to `(error instanceof Error ? error.message : "Unknown error")`
- `supabase/functions/erp-webhook-outbound/index.ts` (lines 85, 109): Same fix for `e.message`

### Issue 2: Inconsistent serve API
Some functions use the deprecated `serve` import from `https://deno.land/std@0.168.0/http/server.ts`, while others use the native `Deno.serve`. This inconsistency can cause deploy issues. Will standardize all functions to use `Deno.serve` (the modern, recommended approach) and remove the unnecessary import.

**Affected files:**
- `supabase/functions/optimize-route/index.ts`
- `supabase/functions/analytics-insights/index.ts`
- `supabase/functions/predict-maintenance/index.ts`
- `supabase/functions/referral-signup/index.ts`
- `supabase/functions/support-chat/index.ts`

These five files import `serve` from deno std; the other five already use `Deno.serve`.

### Summary
- Fix 5 catch blocks with proper error type checking
- Migrate 5 functions from `serve()` to `Deno.serve()`
- No functional changes; all request/response logic stays the same

