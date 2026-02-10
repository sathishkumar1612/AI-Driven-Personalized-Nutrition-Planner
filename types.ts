
export type Gender = 'Male' | 'Female' | 'Other';
export type ActivityLevel = 'Sedentary' | 'Moderate' | 'Active';
export type Goal = 'Weight Loss' | 'Muscle Gain' | 'Maintenance' | 'Fat Loss' | 'Medical Diet';
export type DietType = 'Vegetarian' | 'Non-vegetarian' | 'Vegan' | 'Eggetarian' | 'Keto' | 'Paleo' | 'Jain' | 'Mediterranean';
export type Budget = 'Low' | 'Medium' | 'Premium';
export type CookingTime = 'Quick meals' | 'Detailed cooking';
export type Role = 'Office worker' | 'Student' | 'Athlete';

export interface UserPreferences {
  age: number;
  gender: Gender;
  height: number;
  weight: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  dietType: DietType;
  allergies: string[];
  medicalConditions: string[];
  mealsPerDay: number;
  intermittentFasting: boolean;
  budget: Budget;
  cookingTime: CookingTime;
  role: Role;
  region: string;
  highProtein: boolean;
  lowCarb: boolean;
  lowFat: boolean;
  highFiber: boolean;
  calorieDeficit: number;
  waterIntake: number;
  sleepHours: number;
  snackOften: boolean;
  lateNightEating: boolean;
}

export enum AppView {
  LANDING = 'LANDING',
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  PROFILE = 'PROFILE',
  PROGRESS = 'PROGRESS',
  HELP = 'HELP',
  ABOUT = 'ABOUT',
  CONTACT = 'CONTACT',
  PRIVACY = 'PRIVACY',
  TERMS = 'TERMS',
  COOKIES = 'COOKIES'
}
