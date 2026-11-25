export type PlanTier = { id: number; days: number; price: number; maxJobs: number };
export type Plan = {
  id: number;
  code: string;
  name: string;
  description: string;
  features: string[];
  tiers: PlanTier[];
};
