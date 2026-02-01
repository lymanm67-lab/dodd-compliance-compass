# Memory: project/monetization-and-tier-logic
Updated: 2026-02-01

## Subscription Tier Structure

The subscription tier structure is organized into five paid levels with the following feature access:

### Free Tier
- Operations Assessment
- Daily/Weekly checklists
- Warning Indicators
- **Loan Provider Integration** (lead magnet)

### Starter ($29/mo)
- Monthly Checklist
- Loan Provider Integration

### Growth ($69/mo)
- Quarterly/Annual cycles
- Weekly Huddle Agendas
- Compliance Reminders
- **County Board Tracker**
- **Mobile Clock-In (EVV)**

### Professional ($99/mo)
- Audit Scenarios
- Basic HR Hub topics
- PDF/Print exports
- **Staff Retention Dashboard**
- **MCO Claim Submission**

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

## New Enhancement Features (2026-02-01)

| Feature | Tier | Feature Key | Rationale |
|---------|------|-------------|-----------|
| Loan Provider Integration | Free | `loan_provider_integration` | Lead generation tool |
| County Board Tracker | Growth | `county_board_tracker` | Operational value |
| Mobile Clock-In | Growth | `mobile_clock_in` | Competitive parity |
| Staff Retention Dashboard | Professional | `staff_retention_dashboard` | Analytics premium |
| MCO Claim Submission | Professional | `mco_claim_submission` | Revenue impact |
| Revenue Forecasting | Agency | `revenue_forecasting` | Business intelligence |
| Legal Document Templates | Agency | `legal_document_templates` | Reduces legal costs |
| Family Portal | Agency | `family_portal` | Multi-stakeholder |
| Buyer Marketplace | Enterprise | `buyer_marketplace` | High-stakes transactions |
| Payroll Integration | Enterprise | `payroll_integration` | Complex integration |

## Key Files
- `src/hooks/useSubscription.tsx` - TIER_FEATURES configuration
- `src/components/InPageUpgradeCTA.tsx` - Upgrade prompts (now supports enterprise tier)
- `src/components/agency-lifecycle/LoanProviderIntegration.tsx` - Free
- `src/components/agency-lifecycle/CountyBoardTracker.tsx` - Growth
- `src/components/agency-lifecycle/StaffRetentionDashboard.tsx` - Professional
- `src/components/agency-lifecycle/RevenueForecastingDashboard.tsx` - Agency
- `src/components/succession/BuyerMarketplace.tsx` - Enterprise
- `src/components/succession/LegalDocumentTemplates.tsx` - Agency
