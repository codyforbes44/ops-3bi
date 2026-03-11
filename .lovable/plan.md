

## Plan: Assign admin role to c@3bi.io

The user `c@3bi.io` exists in the system but currently has no role in the `user_roles` table. 

### Steps

1. **Run a database migration** to insert an `admin` role for user `8422cbfc-df96-429b-aec1-9757caefd0d1` into the `user_roles` table.

```sql
INSERT INTO public.user_roles (user_id, role)
VALUES ('8422cbfc-df96-429b-aec1-9757caefd0d1', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;
```

This is a single, safe operation using `ON CONFLICT` to prevent duplicates. No code changes needed.

