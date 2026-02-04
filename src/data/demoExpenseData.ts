/**
 * Demo data for Expense Tracker page
 */

import { addDays, subDays, format } from "date-fns";

const today = new Date();

export interface DemoExpense {
  id: string;
  vendor: string;
  amount: number;
  date: string;
  category: string;
  description: string;
  status: "verified" | "pending" | "flagged";
  taxDeductible: boolean;
  receiptPath?: string;
}

export const demoExpenses: DemoExpense[] = [
  {
    id: "exp-demo-1",
    vendor: "Office Depot",
    amount: 247.85,
    date: format(subDays(today, 3), "yyyy-MM-dd"),
    category: "Office Supplies",
    description: "Printer paper, ink cartridges, folders",
    status: "verified",
    taxDeductible: true,
  },
  {
    id: "exp-demo-2",
    vendor: "Verizon Wireless",
    amount: 189.99,
    date: format(subDays(today, 7), "yyyy-MM-dd"),
    category: "Telecommunications",
    description: "Monthly cell phone plan - 3 lines",
    status: "verified",
    taxDeductible: true,
  },
  {
    id: "exp-demo-3",
    vendor: "Shell Gas Station",
    amount: 62.45,
    date: format(subDays(today, 2), "yyyy-MM-dd"),
    category: "Vehicle Expenses",
    description: "Fuel for agency van",
    status: "pending",
    taxDeductible: true,
  },
  {
    id: "exp-demo-4",
    vendor: "Costco Business Center",
    amount: 412.67,
    date: format(subDays(today, 10), "yyyy-MM-dd"),
    category: "Program Supplies",
    description: "Bulk food and cleaning supplies",
    status: "verified",
    taxDeductible: true,
  },
  {
    id: "exp-demo-5",
    vendor: "State Farm Insurance",
    amount: 875.00,
    date: format(subDays(today, 15), "yyyy-MM-dd"),
    category: "Insurance",
    description: "Monthly liability insurance premium",
    status: "verified",
    taxDeductible: true,
  },
  {
    id: "exp-demo-6",
    vendor: "Therap Services",
    amount: 450.00,
    date: format(subDays(today, 12), "yyyy-MM-dd"),
    category: "Software & Technology",
    description: "Monthly EHR subscription",
    status: "verified",
    taxDeductible: true,
  },
  {
    id: "exp-demo-7",
    vendor: "Amazon Business",
    amount: 156.32,
    date: format(subDays(today, 5), "yyyy-MM-dd"),
    category: "Office Supplies",
    description: "Webcam, headset, office organizers",
    status: "pending",
    taxDeductible: true,
  },
  {
    id: "exp-demo-8",
    vendor: "Red Cross Training",
    amount: 325.00,
    date: format(subDays(today, 20), "yyyy-MM-dd"),
    category: "Training & Education",
    description: "CPR/First Aid certification - 5 staff",
    status: "verified",
    taxDeductible: true,
  },
  {
    id: "exp-demo-9",
    vendor: "Unknown Vendor",
    amount: 89.50,
    date: format(subDays(today, 8), "yyyy-MM-dd"),
    category: "Uncategorized",
    description: "Receipt unclear - needs review",
    status: "flagged",
    taxDeductible: false,
  },
];

export const demoExpenseCategories = [
  { name: "Office Supplies", count: 2, total: 404.17 },
  { name: "Vehicle Expenses", count: 1, total: 62.45 },
  { name: "Insurance", count: 1, total: 875.00 },
  { name: "Software & Technology", count: 1, total: 450.00 },
  { name: "Training & Education", count: 1, total: 325.00 },
  { name: "Telecommunications", count: 1, total: 189.99 },
  { name: "Program Supplies", count: 1, total: 412.67 },
];

export const demoExpenseSummary = {
  totalExpenses: 2808.78,
  verifiedExpenses: 2500.51,
  pendingExpenses: 218.77,
  flaggedExpenses: 89.50,
  taxDeductibleTotal: 2719.28,
  monthlyBudget: 5000,
  budgetUsed: 56.2,
};
