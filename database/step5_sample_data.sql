-- STEP 5: Sample policy holders for testing
INSERT INTO public.policy_holders (
  full_name, email, phone_number, date_of_birth, gender,
  policy_number, policy_type, policy_status,
  policy_start_date, policy_end_date,
  vehicle_name, vehicle_registration_number,
  vehicle_make, vehicle_model, vehicle_year,
  sum_insured, premium_amount
) VALUES
  ('Rahul Sharma', 'rahul@test.com', '9876543210', '1990-05-15', 'male',
   'PN-00001-AC', 'comprehensive', 'active', '2024-01-01', '2025-12-31',
   'Maruti Swift', 'MH01AB1234', 'Maruti', 'Swift', 2021, 500000, 12000),

  ('Priya Patel', 'priya@test.com', '9876543211', '1992-08-22', 'female',
   'PN-00002-AC', 'comprehensive', 'active', '2024-01-01', '2025-12-31',
   'Honda City', 'MH02CD5678', 'Honda', 'City', 2022, 800000, 18000),

  ('Amit Kumar', 'amit@test.com', '9876543212', '1988-03-10', 'male',
   'PN-00003-TP', 'third_party', 'active', '2024-01-01', '2025-12-31',
   'Hyundai i20', 'MH03EF9012', 'Hyundai', 'i20', 2020, 300000, 8000),

  ('Sneha Joshi', 'sneha@test.com', '9876543213', '1995-11-30', 'female',
   'PN-00004-AC', 'comprehensive', 'active', '2024-01-01', '2025-12-31',
   'Tata Nexon', 'MH04GH3456', 'Tata', 'Nexon', 2023, 900000, 20000),

  ('Vikram Singh', 'vikram@test.com', '9876543214', '1985-07-18', 'male',
   'PN-00005-AC', 'comprehensive', 'active', '2024-01-01', '2025-12-31',
   'Toyota Innova', 'MH05IJ7890', 'Toyota', 'Innova', 2021, 1200000, 25000)
ON CONFLICT DO NOTHING;

SELECT 'Step 5 done - sample data inserted' AS status;
SELECT full_name, phone_number, policy_number, vehicle_name FROM public.policy_holders;
