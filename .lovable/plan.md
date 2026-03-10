

# Plan: Seed Demo Data

Insert sample data into the 5 core operational tables so the dashboard and pages show meaningful content for demo users.

## Data to Insert

### 1. Vehicles (6 records)
Mix of vans, trucks, and box trucks with varying statuses (available, in_use, maintenance), mileage, and upcoming maintenance dates.

### 2. Drivers (5 records)
Sample drivers with different statuses (available, on_route, offline), no `user_id` (demo-only drivers).

### 3. Shipments (8 records)
Various shipment statuses (pending, picked_up, in_transit, delivered), priorities (normal, high, urgent), realistic Chicago-area addresses with lat/lng coordinates.

### 4. Routes (4 records)
Routes linking to vehicles and drivers, with waypoints, distances, durations, cost estimates, and CO2 savings. Mix of statuses (draft, optimized, active, completed).

### 5. Deliveries (6 records)
Deliveries linking shipments to drivers/routes with various statuses (assigned, picked_up, in_transit, delivered).

## Approach
- Use the database insert tool to run INSERT statements
- Use `gen_random_uuid()` for IDs where needed, or generate fixed UUIDs for cross-referencing between tables
- Insert in dependency order: vehicles → drivers → shipments → routes → deliveries

