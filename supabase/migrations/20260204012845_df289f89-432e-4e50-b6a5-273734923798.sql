-- Create expense categories table with provider-specific templates
CREATE TABLE public.expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  provider_type TEXT, -- 'group_home', 'nemt', 'home_health', 'day_program', 'general'
  tax_deductible BOOLEAN DEFAULT true,
  tts_guidance TEXT, -- Natural voice guidance for this category
  audit_notes TEXT, -- Compliance notes for audits
  parent_category_id UUID REFERENCES public.expense_categories(id),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create expense receipts table
CREATE TABLE public.expense_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  
  -- File storage
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT, -- 'image/jpeg', 'image/png', 'application/pdf'
  file_size INTEGER,
  
  -- Extracted/parsed data
  vendor_name TEXT,
  amount DECIMAL(10,2),
  tax_amount DECIMAL(10,2),
  total_amount DECIMAL(10,2),
  receipt_date DATE,
  payment_method TEXT, -- 'cash', 'credit_card', 'debit_card', 'check', 'ach'
  
  -- Categorization
  category_id UUID REFERENCES public.expense_categories(id),
  subcategory TEXT,
  
  -- AI extraction metadata
  raw_extracted_data JSONB, -- Full AI response
  confidence_score DECIMAL(3,2), -- 0.00 to 1.00
  extraction_model TEXT, -- Which AI model was used
  
  -- User verification
  user_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMP WITH TIME ZONE,
  user_notes TEXT,
  
  -- Business context
  provider_type TEXT, -- Agency type for categorization logic
  is_billable BOOLEAN DEFAULT false, -- Can be billed to clients
  client_id UUID REFERENCES public.evv_clients(id), -- If billable to specific client
  
  -- Tax/compliance
  is_tax_deductible BOOLEAN DEFAULT true,
  tax_year INTEGER,
  
  -- Status
  status TEXT DEFAULT 'pending', -- 'pending', 'processed', 'verified', 'archived'
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create financial reports table for saved reports
CREATE TABLE public.financial_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  report_type TEXT NOT NULL, -- 'profit_loss', 'cash_flow', 'expense_summary', 'tax_summary'
  report_name TEXT NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  provider_type TEXT,
  report_data JSONB NOT NULL, -- The actual report data
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_reports ENABLE ROW LEVEL SECURITY;

-- RLS Policies for expense_categories (public read, admin write)
CREATE POLICY "Anyone can view expense categories"
  ON public.expense_categories FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage expense categories"
  ON public.expense_categories FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for expense_receipts (user owns their receipts)
CREATE POLICY "Users can view their own receipts"
  ON public.expense_receipts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own receipts"
  ON public.expense_receipts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own receipts"
  ON public.expense_receipts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own receipts"
  ON public.expense_receipts FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for financial_reports
CREATE POLICY "Users can view their own reports"
  ON public.financial_reports FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own reports"
  ON public.financial_reports FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reports"
  ON public.financial_reports FOR DELETE
  USING (auth.uid() = user_id);

-- Triggers for updated_at
CREATE TRIGGER update_expense_categories_updated_at
  BEFORE UPDATE ON public.expense_categories
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_expense_receipts_updated_at
  BEFORE UPDATE ON public.expense_receipts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for receipts
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('receipts', 'receipts', false, 10485760); -- 10MB limit

-- Storage policies for receipts bucket
CREATE POLICY "Users can upload their own receipts"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'receipts' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own receipts"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'receipts' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own receipts"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'receipts' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Insert default expense categories with TTS guidance
INSERT INTO public.expense_categories (name, description, provider_type, tax_deductible, tts_guidance, audit_notes, sort_order) VALUES
-- General categories
('Payroll & Wages', 'Employee salaries, wages, and related expenses', 'general', true, 'Payroll is typically your largest expense. Make sure to track wages separately from payroll taxes and benefits for accurate reporting.', 'Keep W-2s and payroll records for 4 years minimum', 1),
('Payroll Taxes', 'Employer portion of Social Security, Medicare, FUTA, SUTA', 'general', true, 'Payroll taxes typically add 7.65% to 15% on top of wages. These are separate from the wages themselves.', 'Keep 941 filings and tax payment records', 2),
('Employee Benefits', 'Health insurance, retirement contributions, PTO accruals', 'general', true, 'Benefits are a key retention tool. Track health insurance, retirement matches, and paid time off separately.', 'Document benefit plan details and employee elections', 3),
('Rent & Facilities', 'Office rent, facility leases, property expenses', 'general', true, 'Facility costs are often the second largest expense after payroll. Include utilities in this category or track separately.', 'Keep lease agreements and payment records', 4),
('Utilities', 'Electric, gas, water, internet, phone services', 'general', true, 'Utility expenses are fully deductible for business locations. Track each utility type for budgeting purposes.', 'Keep utility bills for verification', 5),
('Vehicle & Transportation', 'Gas, maintenance, insurance, mileage reimbursement', 'general', true, 'Vehicle expenses are closely scrutinized by auditors. Keep detailed mileage logs and fuel receipts.', 'Maintain mileage logs with purpose of each trip', 6),
('Office Supplies', 'Paper, pens, printer supplies, general office materials', 'general', true, 'Office supplies are straightforward deductions. Save all receipts even for small purchases.', 'Receipts required for amounts over $75', 7),
('Professional Services', 'Accounting, legal, consulting, HR services', 'general', true, 'Professional services help you stay compliant. These are fully deductible business expenses.', 'Keep contracts and invoices', 8),
('Insurance', 'Liability, professional, workers comp, property insurance', 'general', true, 'Insurance is essential and fully deductible. Track each policy type separately for renewal planning.', 'Keep policy documents and payment records', 9),
('Training & Education', 'Staff training, certifications, continuing education', 'general', true, 'Training expenses are deductible and often required by DODD. Track who attended and the certification gained.', 'Document training completion and certificates', 10),
('Software & Technology', 'EHR systems, billing software, computers, tech equipment', 'general', true, 'Technology investments improve efficiency. Some may be depreciated rather than expensed immediately.', 'Keep receipts and license agreements', 11),
('Marketing & Advertising', 'Website, business cards, promotional materials', 'general', true, 'Marketing helps grow your client base. All reasonable advertising expenses are deductible.', 'Keep copies of all marketing materials', 12),
('Meals & Entertainment', 'Business meals, client meals, team events', 'general', false, 'Meals are only 50% deductible. Document who attended and the business purpose for each meal.', 'Must document attendees and business purpose', 13),
('Medical Supplies', 'Gloves, first aid, PPE, medical equipment', 'general', true, 'Medical supplies for client care are fully deductible. Track usage by location if you have multiple sites.', 'Keep invoices and inventory records', 14),
('Client Activities', 'Outings, recreational activities, program supplies', 'general', true, 'Client activities support quality of life goals. These are legitimate program expenses.', 'Document activities and participants', 15),

-- Group Home specific
('Food & Groceries', 'Client meals, groceries, dietary supplies', 'group_home', true, 'Food costs for group homes are fully deductible. Keep receipts organized by home location.', 'Track per-home for cost allocation', 16),
('Household Supplies', 'Cleaning supplies, linens, household items', 'group_home', true, 'Household supplies for client care are business expenses. Track by location for budgeting.', 'Receipts should note which home', 17),
('Home Maintenance', 'Repairs, lawn care, pest control, home upkeep', 'group_home', true, 'Maintenance keeps homes safe and compliant. Major repairs may need to be depreciated.', 'Keep contractor invoices and work descriptions', 18),

-- NEMT specific  
('Fuel Costs', 'Gasoline, diesel for transport vehicles', 'nemt', true, 'Fuel is a major NEMT expense. Track by vehicle for efficiency analysis and audits.', 'Keep fuel receipts with vehicle ID noted', 19),
('Vehicle Maintenance', 'Oil changes, repairs, tires, inspections', 'nemt', true, 'Regular maintenance ensures safety and compliance. Track by vehicle for replacement planning.', 'Keep maintenance records by vehicle', 20),
('Vehicle Insurance', 'Commercial auto insurance for transport fleet', 'nemt', true, 'Commercial vehicle insurance is required and fully deductible. Track each vehicle separately.', 'Keep insurance cards and policy documents', 21),

-- Home Health specific
('Medical Equipment', 'Blood pressure cuffs, scales, medical devices', 'home_health', true, 'Medical equipment for client care is deductible. Track warranty and replacement dates.', 'Keep purchase records and maintenance logs', 22),
('Travel Reimbursement', 'Mileage reimbursement for home visits', 'home_health', true, 'Track every trip with date, destination, and purpose. Use the IRS standard mileage rate.', 'Maintain detailed mileage logs', 23);
