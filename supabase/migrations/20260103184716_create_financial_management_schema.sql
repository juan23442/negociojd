/*
  # Financial Management System Schema

  ## Overview
  This migration creates a complete financial management system for small businesses
  to track daily income, bills to pay, and accounts receivable.

  ## New Tables

  ### 1. `daily_income`
  Tracks daily business revenue/income
  - `id` (uuid, primary key)
  - `date` (date) - Date of the income
  - `amount` (decimal) - Amount earned
  - `description` (text) - Description of the income
  - `created_at` (timestamptz) - Record creation timestamp

  ### 2. `bills`
  Manages bills and invoices to pay
  - `id` (uuid, primary key)
  - `description` (text) - Bill description
  - `amount` (decimal) - Bill amount
  - `due_date` (date) - Payment deadline
  - `is_paid` (boolean) - Payment status
  - `paid_date` (date, nullable) - Date when paid
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. `accounts_receivable`
  Tracks money owed by customers/clients
  - `id` (uuid, primary key)
  - `customer_name` (text) - Name of the person/entity that owes
  - `amount` (decimal) - Amount owed
  - `description` (text) - Description of the debt
  - `due_date` (date, nullable) - Expected payment date
  - `is_paid` (boolean) - Payment status
  - `paid_date` (date, nullable) - Date when paid
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable Row Level Security (RLS) on all tables
  - Add policies to allow public access for demo purposes
  - In production, these should be restricted to authenticated users

  ## Important Notes
  1. All monetary amounts use DECIMAL type for precision
  2. All tables have RLS enabled with permissive policies for demo
  3. Timestamps use timestamptz for timezone awareness
  4. Boolean fields default to false for unpaid status
*/

CREATE TABLE IF NOT EXISTS daily_income (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  amount decimal(12, 2) NOT NULL CHECK (amount >= 0),
  description text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  description text NOT NULL,
  amount decimal(12, 2) NOT NULL CHECK (amount >= 0),
  due_date date NOT NULL,
  is_paid boolean DEFAULT false,
  paid_date date,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS accounts_receivable (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  amount decimal(12, 2) NOT NULL CHECK (amount >= 0),
  description text NOT NULL,
  due_date date,
  is_paid boolean DEFAULT false,
  paid_date date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE daily_income ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts_receivable ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to daily_income"
  ON daily_income FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to daily_income"
  ON daily_income FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to daily_income"
  ON daily_income FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from daily_income"
  ON daily_income FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to bills"
  ON bills FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to bills"
  ON bills FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to bills"
  ON bills FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from bills"
  ON bills FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to accounts_receivable"
  ON accounts_receivable FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to accounts_receivable"
  ON accounts_receivable FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to accounts_receivable"
  ON accounts_receivable FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from accounts_receivable"
  ON accounts_receivable FOR DELETE
  USING (true);