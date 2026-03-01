

# RouteFlow Growth & Retention Enhancement Plan

## Scope Assessment

Several requests require external services or native capabilities beyond the platform. This plan focuses on high-impact, buildable features while noting what needs external integration.

### Out of Scope (Needs External Services)
- **Retention emails via SendGrid/Mailchimp**: Requires third-party email service integration -- not supported for marketing emails
- **Hugging Face NLP fine-tuning**: Requires ML infrastructure outside the platform
- **New Relic / APM monitoring**: External service, cannot be embedded
- **App Store metadata / ASO**: Requires native app build pipeline
- **Tableau / Power BI native connectors**: These tools connect via data export; we can provide the data formats they consume (CSV, JSON API)
- **Push notifications**: Requires native app or service worker + push service
- **A/B testing framework with statistical significance**: Would need a dedicated service like LaunchDarkly

---

## Phase 1: In-App AI Support Chat (Module 1)

### Database
- New `chat_conversations` table: id, user_id, created_at, status (open/closed)
- New `chat_messages` table: id, conversation_id, role (user/assistant), content, created_at
- RLS: users can only access their own conversations/messages
- Enable Realtime on `chat_messages`

### Backend
- New edge function `support-chat` using Lovable AI with streaming
- System prompt trained on RouteFlow features: route optimization, fleet management, shipment disputes, billing questions
- Handles common logistics queries automatically (route disputes, delivery status, billing)

### Frontend
- New `src/components/chat/SupportChat.tsx` -- floating chat bubble in bottom-right corner
- Opens a slide-out panel with conversation history and message input
- Streaming AI responses rendered with markdown support
- Available on all dashboard pages via `DashboardLayout`
- Conversation persistence across sessions

---

## Phase 2: Referral Program + Growth Hooks (Module 2)

### Database
- New `referrals` table: id, referrer_id, referred_email, referral_code (unique), status (pending/completed/rewarded), credits_earned, created_at
- New `referral_credits` table: id, user_id, credits (integer, default 0), updated_at
- Add unique referral_code generation via database function
- RLS: users can see their own referrals and credits

### Backend
- New edge function `referral-signup` that checks referral codes during registration and credits both parties
- Credits = free optimization count added to usage_tracking allowance

### Frontend
- New "Referral Program" card in Settings page
  - Shows unique referral link (copy to clipboard)
  - Tracks referrals: pending, completed, credits earned
  - "Share" buttons for X/LinkedIn with pre-filled branded text
- Social sharing buttons on Analytics page for sharing report summaries
  - "Share on X" and "Share on LinkedIn" with branded templates like "We saved $X with RouteFlow AI routing!"

---

## Phase 3: Churn Prediction + AI Recommendations (Modules 1.3 + 3.1)

### Backend
- New edge function `churn-prediction` using Lovable AI
  - Analyzes: last login date, optimization frequency, feature adoption (which pages visited), usage trend (increasing/decreasing)
  - Returns risk score (low/medium/high) and recommended action (e.g., offer discount, suggest feature, send re-engagement)
- Enhance existing `analytics-insights` edge function to include personalized AI recommendations based on historical data
  - E.g., "Switch to EV routes for 12% savings" based on vehicle fleet composition and route patterns

### Database
- New `engagement_events` table: id, user_id, event_type (page_view, feature_use, optimization_run), metadata (jsonb), created_at
- Track key engagement events from the frontend for churn analysis
- Admin-only churn dashboard view

### Frontend
- Admin Dashboard: new "User Health" card showing at-risk users with churn scores
- Analytics page: enhanced AI insights now include personalized recommendations
- Track engagement events silently (page views, feature clicks) via a lightweight hook

---

## Phase 4: Custom Dashboards + Advanced Analytics (Module 3)

### Frontend
- Analytics page: add date range picker using existing react-day-picker
- Pull real aggregated data from database instead of mock data
- "Predictive Forecast" card using AI to project next month's metrics based on trends
- Export to JSON format (compatible with Tableau/Power BI import)
- Customizable KPI widget order via drag-and-drop (save preference to user_settings)

### Backend
- Database function for aggregated analytics queries (monthly shipment counts, avg delivery times, cost trends)
- Enhance `analytics-insights` to accept date range parameters

---

## Phase 5: SEO + Landing Page + Compliance (Modules 2.2 + 4)

### Frontend -- Landing Page Enhancements
- Add proper meta tags, structured data (JSON-LD for SoftwareApplication), and Open Graph tags
- Add testimonial section with placeholder quotes
- Add "How it Works" section with 3-step flow
- Add FAQ section for SEO keyword targeting ("AI logistics optimization", "B2B delivery platform")
- Add cookie consent banner (GDPR compliance)

### Backend -- Enhanced Audit Logging
- Extend audit_logs to capture login events via a new edge function `log-auth-event`
- Add data anonymization utility function for shared analytics exports (strip user PII)
- Add retention policy metadata to audit_logs (configurable retention period in user_settings)

---

## Technical Details

### New Database Tables
1. `chat_conversations` -- AI support chat sessions
2. `chat_messages` -- individual chat messages with Realtime
3. `referrals` -- referral tracking with unique codes
4. `referral_credits` -- credit balances for referral rewards
5. `engagement_events` -- user activity tracking for churn analysis

### New Edge Functions
1. `support-chat` -- streaming AI support chat
2. `referral-signup` -- referral code validation and credit assignment
3. `churn-prediction` -- AI-powered churn risk scoring

### Modified Files
- `DashboardLayout.tsx` -- add floating chat bubble
- `Settings.tsx` -- add referral program card
- `Analytics.tsx` -- date picker, real data, forecast card, JSON export, social sharing
- `Dashboard.tsx` -- admin user health widget
- `Index.tsx` -- SEO meta, testimonials, FAQ, how-it-works sections
- `AuthContext.tsx` -- track engagement events
- `index.html` -- structured data, enhanced meta tags

### New Components
- `src/components/chat/SupportChat.tsx`
- `src/components/chat/ChatMessage.tsx`
- `src/components/growth/ReferralCard.tsx`
- `src/components/growth/SocialShareButtons.tsx`
- `src/components/analytics/DateRangePicker.tsx`
- `src/components/analytics/ForecastCard.tsx`
- `src/hooks/useEngagementTracking.ts`

### Implementation Order
1. Phase 1 (AI Support Chat) -- highest retention impact
2. Phase 2 (Referral Program) -- growth loop
3. Phase 3 (Churn Prediction) -- proactive retention
4. Phase 4 (Advanced Analytics) -- user value
5. Phase 5 (SEO + Compliance) -- acquisition and trust

