# Memory: features/ai-expense-tracker
Updated: 2026-02-04

## Overview
The AI Expense Tracker provides automated financial intelligence for HCBS providers, using Gemini multimodal OCR via a Supabase Edge Function ('parse-receipt') to extract vendor, amount, and date from uploaded images or live desktop webcam captures.

## Tiered Access Model (Updated 2026-02-04)
| Capability | Free/Starter | Growth ($149/mo) | Professional ($249/mo) |
|------------|--------------|------------------|------------------------|
| Manual entry | ✅ | ✅ | ✅ |
| AI Receipt Scan | ❌ | ✅ | ✅ |
| Financial Reports | ❌ | ✅ | ✅ |
| CSV Export | ❌ | ❌ | ✅ |
| Client-Billable Tracking | ❌ | ❌ | ✅ |

## Feature Keys
- `expense_tracker_basic` - Free: Manual entry only
- `expense_tracker_ai` - Growth: AI OCR scanning
- `expense_tracker_reports` - Growth: P&L, Cash Flow views
- `expense_tracker_exports` - Professional: CSV export
- `expense_tracker_billable` - Professional: Client-billable tracking

## Technical Details
- Expenses are automatically categorized using 23 provider-specific templates (e.g., Group Home, NEMT)
- Integrated natural TTS guidance on tax deductions and audit risks
- Supported by a dedicated SEO landing page (/receipt-scanning)

## Key Files
- `src/pages/ExpenseTrackerPage.tsx` - Main page with tier gating
- `src/components/expenses/ReceiptUploader.tsx` - AI-powered scanner (Growth+)
- `src/components/expenses/FinancialReports.tsx` - Reports with export gating
- `src/hooks/useSubscription.tsx` - Feature access configuration
