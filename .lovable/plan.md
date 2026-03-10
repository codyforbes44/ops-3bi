

## UX Refactor Plan — Mobile-First Across All Pages

### Issues Found

1. **ResponsiveTable bug**: Desktop mode filters columns by `hideOnMobile`, hiding columns that should only be hidden on mobile.
2. **Auth page**: Still references "3BI.AI (Sandbox)" branding in multiple places.
3. **Demo page**: References "3BI.AI" branding, has a "Start Free Trial" button linking to `/auth`, and pie chart labels overflow on mobile.
4. **Footer on Index**: Still says "© 2026 3BI.AI".
5. **Analytics share text**: Hardcoded "3BI.AI" reference.
6. **Dashboard KPI rows**: Horizontally scrollable on mobile but no visual scroll indicator.
7. **Settings page**: `max-w-2xl` constrains width unnecessarily — works fine but could use full width on mobile for breathing room (already does via responsive padding).
8. **KPICard**: Value text size (`text-2xl`) can be too large in tight horizontal scroll containers on small phones.

### Changes

#### 1. Fix ResponsiveTable — Desktop column filtering bug
**File**: `src/components/ui/responsive-table.tsx`
- Desktop table currently filters with `.filter((c) => !c.hideOnMobile)` — this incorrectly hides columns on desktop too.
- Change desktop rendering to show ALL columns (remove the filter on desktop).

#### 2. Update branding references to "Logistics Platform"
**Files**: `src/pages/Auth.tsx`, `src/pages/Demo.tsx`, `src/pages/Index.tsx`, `src/pages/Analytics.tsx`
- Replace all "3BI.AI (Sandbox)" and "3BI.AI" text with "Logistics Platform".
- Update footer copyright, auth branding panel, demo header, demo description text, share text, and signup card description.

#### 3. Demo page mobile polish
**File**: `src/pages/Demo.tsx`
- Remove pie chart labels on mobile (they already overflow).
- Change "Start Free Trial" to "Get Started" pointing to `/dashboard`.

#### 4. Add scroll fade hint for horizontal KPI scrolls
**File**: `src/pages/Dashboard.tsx`
- Add a subtle right-fade gradient mask on the horizontally scrollable KPI rows on mobile to hint at scrollability. This is a CSS-only approach using a wrapper with `mask-image` gradient.

#### 5. KPICard minor mobile refinement
**File**: `src/components/dashboard/KPICard.tsx`
- Reduce value font size on mobile: `text-xl sm:text-2xl`.

### Technical Details

- **ResponsiveTable fix** (lines 84-98): Remove `.filter((c) => !c.hideOnMobile)` from both `TableHeader` and `TableBody` desktop rendering. The `hideOnMobile` prop should only affect mobile card rendering, not desktop tables.
- **Branding**: Simple string replacements across 4 files.
- **Scroll hint**: Wrap KPI scroll containers in a div with CSS `mask-image: linear-gradient(to right, black 90%, transparent)` applied only on mobile via a conditional class.

### Scope
- 7 files modified
- No database changes
- No new dependencies

