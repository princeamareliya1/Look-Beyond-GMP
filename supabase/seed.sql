-- Seed all 13 mainboard IPOs into Supabase (safe to re-run)
insert into public.ipos (name, open_date, close_date, points, total, red_flag, inputs, calc)
values
  (
    'Anjali Labtech',
    '2026-12-18',
    '2026-12-22',
    '{"qib": 28, "valuation": 10, "financials": 18, "anchor": 9, "governance": 7, "market": 7}'::jsonb,
    79,
    'Top 10 customers = 59.37% of FY26 revenue; ~29% P/E premium vs peers; past ''Issuer Not Cooperating'' rating',
    '{"open": "2026-12-18", "close": "2026-12-22", "price": "539", "lot": "27", "q1": "0.01", "q2": "0.23", "q3": "238.53", "n1": "7.12", "n2": "46.01", "n3": "127.41", "r1": "3.12", "r2": "11.99", "r3": "26.53", "t1": "3.09", "t2": "15.92", "t3": "108.72", "rev0": "472.50", "rev": "615.51", "pat0": "146.79", "pat": "200.92", "ebitda": "264.22", "ebit": "251.33", "cfo": "306.95", "debt": "137.83", "eq0": "318.56", "eq": "518.96", "cap": "543.65", "shares": "16.72", "eps": "12.02", "pe1": "40.25", "pe2": "29.03", "pe3": "", "peer": "34.64", "qib": "28", "valuation": "10", "financials": "18", "anchor": "9", "governance": "7", "market": "7", "flag": "Top 10 customers = 59.37% of FY26 revenue; ~29% P/E premium vs peers; past ''Issuer Not Cooperating'' rating", "listing": ""}'::jsonb,
    '{"Amount for one lot": "14553.00 ₹", "Revenue growth": "30.27%", "Profit growth": "36.88%", "EBITDA margin": "42.93%", "Net margin": "32.64%", "Cash flow ÷ profit": "1.53 times", "Debt-to-equity": "0.27", "ROE": "47.98%", "ROCE": "46.23%", "EPS": "12.02 ₹", "P/E": "44.85 times", "Peer average P/E": "34.64 times", "Discount to peers": "-29.49%", "Listing gain": "–"}'::jsonb
  ),
  ('Oswal Cables', '2026-12-28', '2026-12-30', '{}'::jsonb, null, '', '{"open": "2026-12-28", "close": "2026-12-30"}'::jsonb, '{}'::jsonb),
  ('Shriram Food Industry', '2026-12-28', '2026-12-30', '{}'::jsonb, null, '', '{"open": "2026-12-28", "close": "2026-12-30"}'::jsonb, '{}'::jsonb),
  ('Transline Technologies', '2026-12-28', '2026-12-30', '{}'::jsonb, null, '', '{"open": "2026-12-28", "close": "2026-12-30"}'::jsonb, '{}'::jsonb),
  ('Sagar Defence Engineering', '2026-12-22', '2026-12-24', '{}'::jsonb, null, '', '{"open": "2026-12-22", "close": "2026-12-24"}'::jsonb, '{}'::jsonb),
  ('Krishna Buildspace', '2026-12-22', '2026-12-24', '{}'::jsonb, null, '', '{"open": "2026-12-22", "close": "2026-12-24"}'::jsonb, '{}'::jsonb),
  ('Supreet Chemicals', '2026-12-22', '2026-12-24', '{}'::jsonb, null, '', '{"open": "2026-12-22", "close": "2026-12-24"}'::jsonb, '{}'::jsonb),
  ('Carlsberg India', '2026-12-17', '2026-12-21', '{}'::jsonb, null, '', '{"open": "2026-12-17", "close": "2026-12-21"}'::jsonb, '{}'::jsonb),
  ('Ujin Pharma', '2026-12-17', '2026-12-21', '{}'::jsonb, null, '', '{"open": "2026-12-17", "close": "2026-12-21"}'::jsonb, '{}'::jsonb),
  ('Hotel Polo Towers', '2026-12-17', '2026-12-21', '{}'::jsonb, null, '', '{"open": "2026-12-17", "close": "2026-12-21"}'::jsonb, '{}'::jsonb),
  ('Appl Containers', '2026-12-17', '2026-12-21', '{}'::jsonb, null, '', '{"open": "2026-12-17", "close": "2026-12-21"}'::jsonb, '{}'::jsonb),
  ('Svatantra Microfin', '2026-12-16', '2026-12-18', '{}'::jsonb, null, '', '{"open": "2026-12-16", "close": "2026-12-18"}'::jsonb, '{}'::jsonb),
  ('Sillverton Industries', '2026-12-16', '2026-12-18', '{}'::jsonb, null, '', '{"open": "2026-12-16", "close": "2026-12-18"}'::jsonb, '{}'::jsonb)
on conflict (name) do update set
  open_date = excluded.open_date,
  close_date = excluded.close_date,
  points = excluded.points,
  total = excluded.total,
  red_flag = excluded.red_flag,
  inputs = excluded.inputs,
  calc = excluded.calc,
  updated_at = now();
