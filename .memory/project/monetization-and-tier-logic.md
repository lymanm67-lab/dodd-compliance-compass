# Memory: project/monetization-and-tier-logic
Updated: 2026-02-01

## Subscription Tier Structure

The subscription tier structure is organized into five paid levels with the following feature access:

### Free Tier
- Operations Assessment
- Daily/Weekly checklists
- Warning Indicators
- **Loan Provider Integration** (lead magnet)
- **DSP Compensation Survey Submission** (lead capture)

### Starter ($29/mo)
- Monthly Checklist
- Loan Provider Integration

### Growth ($69/mo)
- Quarterly/Annual cycles
- Weekly Huddle Agendas
- Compliance Reminders
- **County Board Tracker**
- **Mobile Clock-In (EVV)**
- **Provider Health Score** (weekly pulse check)
- **Peer Benchmarking** (Ohio rankings)
- **ROI Calculator**
- **DSP Compensation Basic Reports**

### Professional ($99/mo)
- Audit Scenarios
- Basic HR Hub topics
- PDF/Print exports
- **Staff Retention Dashboard**
- **MCO Claim Submission**
- **DSP Compensation Full Analytics** (regional comparisons, exports)

### Agency ($179/mo)
- Full HR Hub access
- Networking Resources
- Assessment History
- **Revenue Forecasting**
- **Legal Document Templates**
- **Family Portal**

### Enterprise ($349/mo)
- Total platform access
- **Buyer Marketplace**
- **Payroll Integration**
- **Churn Prediction Alerts** (AI-powered)

## New Enhancement Features (2026-02-01)

| Feature | Tier | Feature Key | Rationale |
|---------|------|-------------|-----------|
| Loan Provider Integration | Free | `loan_provider_integration` | Lead generation tool |
| DSP Survey Submission | Free | `dsp_survey_submit` | Lead capture via data moat |
| County Board Tracker | Growth | `county_board_tracker` | Operational value |
| Mobile Clock-In | Growth | `mobile_clock_in` | Competitive parity |
| Provider Health Score | Growth | `provider_health_score` | Retention tool |
| Peer Benchmarking | Growth | `peer_benchmarking` | Self-qualification |
| ROI Calculator | Growth | `roi_calculator` | Value demonstration |
| DSP Basic Reports | Growth | `dsp_compensation_basic` | Survey incentive |
| Staff Retention Dashboard | Professional | `staff_retention_dashboard` | Analytics premium |
| MCO Claim Submission | Professional | `mco_claim_submission` | Revenue impact |
| DSP Full Analytics | Professional | `dsp_compensation_full` | Data moat premium |
| Revenue Forecasting | Agency | `revenue_forecasting` | Business intelligence |
| Legal Document Templates | Agency | `legal_document_templates` | Reduces legal costs |
| Family Portal | Agency | `family_portal` | Multi-stakeholder |
| Buyer Marketplace | Enterprise | `buyer_marketplace` | High-stakes transactions |
| Payroll Integration | Enterprise | `payroll_integration` | Complex integration |
| Churn Prediction Alerts | Enterprise | `churn_prediction_alerts` | AI-powered retention |

## 99-Score Enablers (Implemented 2026-02-01)

### DSP Compensation Survey & Benchmarks
- **Route**: `/industry-analytics`
- **Free**: Anonymous survey submission → captured lead
- **Growth**: Basic benchmark reports for submitted region
- **Professional**: Full regional analytics, benefits data, turnover correlation, board exports
- **Component**: `src/components/analytics/DSPCompensationSurvey.tsx`

### Provider Health Score
- **Weekly compliance "pulse check" across 5 domains**:
  1. Compliance (incident reports, background checks, policies)
  2. Training (certifications, orientations)
  3. Documentation (ISPs, progress notes, signatures)
  4. Billing (claim submission, denials, EVV)
  5. Staffing (ratios, overtime, coverage)
- **Component**: `src/components/analytics/ProviderHealthScore.tsx`

### Peer Benchmarking
- "You're in top X% of Ohio providers"
- Compares across 6 key metrics with state median and top 25%
- Shows improvement path to reach top 25%
- **Component**: `src/components/analytics/PeerBenchmarking.tsx`

### ROI Calculator
- Quantifies platform savings: time, turnover costs, recovered revenue
- Industry benchmarks for efficiency multipliers
- Exportable board reports
- **Component**: `src/components/analytics/ROICalculator.tsx`

### Churn Prediction Alerts (Enterprise/Admin)
- AI-powered risk scoring with 87% model accuracy
- Risk factors identification
- Recommended intervention actions
- **Component**: `src/components/analytics/ChurnPredictionAlerts.tsx`

## Key Files
- `src/hooks/useSubscription.tsx` - TIER_FEATURES configuration
- `src/components/InPageUpgradeCTA.tsx` - Upgrade prompts
- `src/pages/AnalyticsDashboard.tsx` - Main analytics hub
- `src/components/analytics/` - All 99-score enabler components
