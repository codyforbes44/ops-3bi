

# On-Demand AI Logistics Platform - MVP Plan

## Overview
A B2B logistics optimization platform with a professional dashboard, AI-ready route planning, fleet management, analytics, and Stripe-powered subscriptions. Built as a web app with native mobile support via Capacitor for drivers.

---

## 1. Foundation & Authentication
- Set up Supabase with Lovable Cloud for backend
- Role-based authentication system with three roles: **Admin**, **Dispatcher**, **Driver**
- Secure login/signup with email and password
- User profiles table linked to auth, plus a separate `user_roles` table for role-based access control
- Password reset flow
- Route guards so each role only sees their relevant pages

## 2. Database Schema
- **profiles** – user info (name, company, avatar, phone)
- **user_roles** – role assignments (admin, dispatcher, driver)
- **vehicles** – fleet data (type, capacity, status, license plate)
- **drivers** – driver details linked to vehicles and user accounts
- **shipments** – booking records (origin, destination, cargo type, weight, time windows, status)
- **routes** – optimized route data (waypoints, distance, ETA, assigned vehicle/driver)
- **deliveries** – active delivery tracking (status updates, timestamps, proof-of-delivery)
- **analytics_logs** – historical performance data for reporting

## 3. User Dashboard (Role-Based)
- **Admin Dashboard**: Company-wide fleet overview, KPI widgets (fuel savings, on-time rate, cost per delivery, active deliveries), team management, subscription management
- **Dispatcher Dashboard**: Real-time delivery board, map view of active routes, shipment booking interface, driver assignment panel
- **Driver Dashboard** (mobile-optimized): Current route with turn-by-turn display, delivery checklist, status updates, proof-of-delivery photo upload
- Customizable widget layout for KPI cards
- Real-time notifications via toast/alerts for delivery status changes

## 4. AI Route Optimization (External API Ready)
- **Shipment Booking Form**: Origin/destination input with address fields, cargo type selector, weight/dimensions, time window constraints, priority level
- **Route Display**: Interactive map showing optimized routes (using a map component), waypoint markers, estimated times
- **Optimization Interface**: "Optimize Route" button that calls a backend edge function — this edge function is structured to forward requests to an external optimization API (plug in OR-Tools, Google Routes API, or any VRP solver later)
- **Manual Override**: Dispatchers can drag waypoints, reorder stops, and adjust routes manually
- **Multi-stop Support**: Handle multiple deliveries per vehicle with capacity constraints shown in the UI
- Mock/sample optimization responses built in so the app is fully demo-able before connecting a real API

## 5. Fleet & Driver Management
- Vehicle registry: add/edit/remove vehicles with type, capacity, and status
- Driver profiles with assignment to vehicles
- Status tracking: available, en-route, on-break, offline
- Vehicle utilization metrics
- Assignment workflow: dispatchers assign drivers to routes

## 6. Analytics & Reporting
- **Cost Savings Dashboard**: Charts showing cost reduction over time, fuel efficiency trends
- **Delivery Performance**: On-time delivery rate, average delivery time, deliveries per day
- **Sustainability Metrics**: Estimated CO2 savings, "green routing" efficiency score
- **Fleet Utilization**: Vehicle usage rates, idle time, capacity utilization
- Date range filtering and exportable report views
- Built with Recharts for professional visualizations

## 7. Stripe Subscriptions & Monetization
- **Freemium Tier**: Basic routing (limited optimizations per month)
- **Pro Tier ($99/month)**: Unlimited optimizations, analytics, up to 10 vehicles
- **Enterprise Tier ($999/month)**: Advanced AI features, custom integrations, unlimited fleet, API access, priority support
- Stripe Checkout for subscription management
- Billing portal for plan changes and invoice history
- Usage tracking to enforce tier limits
- Subscription status checks on premium features

## 8. Design & UX
- Professional logistics theme: deep blues and greens color palette
- Clean, minimalist interface with clear data hierarchy
- Responsive design that works on desktop and tablets
- Card-based layout for KPIs, table views for deliveries and fleet
- Map integration placeholder ready for Google Maps API when you have a key
- Real-time status indicators with color-coded badges

## 9. Native Mobile App (Capacitor)
- Capacitor setup for iOS and Android builds
- Driver-focused mobile experience with simplified navigation
- Photo capture for proof-of-delivery
- Push notification readiness
- Instructions provided for building and deploying to devices

## 10. Integration Architecture
- Edge functions structured with clean API interfaces for future external connections
- Webhook endpoint ready for receiving real-time updates from external systems
- API structure documented for ERP/inventory system integration
- Map, weather, and traffic API connection points clearly defined in the codebase

---

## Implementation Order
1. Foundation, auth & database schema
2. Admin & Dispatcher dashboards with fleet management
3. Shipment booking & route optimization UI (with mock data)
4. Driver mobile view & delivery workflows
5. Analytics & reporting
6. Stripe subscriptions & tier enforcement
7. Capacitor native mobile setup
8. Polish, notifications & integration hooks

