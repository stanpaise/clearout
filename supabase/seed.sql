-- Seed data for development and testing
-- This creates realistic sample subscriptions for a test user

-- Insert test user (replace with your test user ID from Supabase Auth)
-- You'll need to sign up through the app first, then replace the UUID below
INSERT INTO public.users (id, email, plan, reminder_lead_days)
VALUES 
  ('00000000-0000-0000-0000-000000000000', 'test@example.com', 'free', 3)
ON CONFLICT (id) DO NOTHING;

-- Insert sample subscriptions
INSERT INTO public.subscriptions (
  user_id, 
  name, 
  cost, 
  currency, 
  billing_cycle, 
  next_renewal_date, 
  category, 
  cancel_url, 
  cancel_method, 
  status
) VALUES
  (
    '00000000-0000-0000-0000-000000000000',
    'Netflix Premium',
    19.99,
    'USD',
    'monthly',
    '2026-10-15',
    'Entertainment',
    'https://www.netflix.com/cancelplan',
    'web',
    'active'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'Spotify Family',
    16.99,
    'USD',
    'monthly',
    '2026-10-03',
    'Entertainment',
    'https://www.spotify.com/account/subscription',
    'web',
    'active'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'Adobe Creative Cloud',
    54.99,
    'USD',
    'monthly',
    '2026-10-28',
    'Software',
    'https://account.adobe.com/plans',
    'web',
    'active'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'Amazon Prime',
    139.00,
    'USD',
    'yearly',
    '2027-03-15',
    'Shopping',
    'https://www.amazon.com/gp/primecentral',
    'web',
    'active'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'ChatGPT Plus',
    20.00,
    'USD',
    'monthly',
    '2026-10-05',
    'Software',
    'https://platform.openai.com/account/billing',
    'web',
    'active'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'Planet Fitness',
    24.99,
    'USD',
    'monthly',
    '2026-10-01',
    'Health & Fitness',
    NULL,
    'phone',
    'active'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'New York Times Digital',
    17.00,
    'USD',
    'monthly',
    '2026-10-12',
    'News',
    'https://myaccount.nytimes.com/seg/subscription',
    'web',
    'active'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'Notion Personal Pro',
    96.00,
    'USD',
    'yearly',
    '2027-01-20',
    'Productivity',
    'https://www.notion.so/my-account',
    'web',
    'trial'
  );

-- Note: Replace '00000000-0000-0000-0000-000000000000' with your actual test user UUID
-- You can find this by signing up in the app, then running:
-- SELECT id FROM auth.users WHERE email = 'your-test-email@example.com';
