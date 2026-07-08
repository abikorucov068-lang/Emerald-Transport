import { integer, pgTable, serial, text, timestamp, doublePrecision } from 'drizzle-orm/pg-core';

// Freight quotes requested by guest clients via the calculator
export const quotes = pgTable('quotes', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  origin: text('origin').notNull(),
  destination: text('destination').notNull(),
  weight: doublePrecision('weight').notNull(), // in kg
  volume: doublePrecision('volume').notNull(), // in m³
  transportMode: text('transport_mode').notNull(), // 'road', 'air', 'ocean', 'rail'
  estimatedCost: integer('estimated_cost').notNull(), // in USD or AZN
  status: text('status').notNull().default('pending'), // 'pending', 'approved', 'declined'
  createdAt: timestamp('created_at').defaultNow(),
});
