import { z } from "zod";

// Feature list for the model
export const FEATURE_COLUMNS = [
  'Age', 'Study_Hours', 'Sleep_Hours', 'Screen_Hours', 'Outdoor_Acts',
  'Gender_Male', 'Gender_Female', 'Gender_PNTS',
  'Acad_HighSchool', 'Acad_Undergrad', 'Acad_Postgrad', 'Acad_Other',
  'Talk_Family', 'Talk_Friends', 'Talk_Counselor', 'Talk_None',
  'Open_Yes', 'Open_Maybe', 'Open_No',
  'Acad_Pressure_1', 'Acad_Pressure_2', 'Acad_Pressure_3', 'Acad_Pressure_4', 'Acad_Pressure_5',
  'Sleep_Issue_1', 'Sleep_Issue_2', 'Sleep_Issue_3', 'Sleep_Issue_4', 'Sleep_Issue_5',
  'Stress_Level_1', 'Stress_Level_2', 'Stress_Level_3', 'Stress_Level_4', 'Stress_Level_5',
  'Hopelessness_1', 'Hopelessness_2', 'Hopelessness_3', 'Hopelessness_4', 'Hopelessness_5',
  'Finance_Comfort_1', 'Finance_Comfort_2', 'Finance_Comfort_3', 'Finance_Comfort_4', 'Finance_Comfort_5',
  'Inst_Support_1', 'Inst_Support_2', 'Inst_Support_3', 'Inst_Support_4', 'Inst_Support_5',
  'Risk_3Level', 'Risk_Bin'
] as const;

// Population means for comparison charts
export const POPULATION_MEANS = {
  Age: 18.5,
  Study_Hours: 5,
  Sleep_Hours: 6.5,
  Screen_Hours: 7,
  Outdoor_Acts: 3.5,
  Acad_Pressure: 3,
  Sleep_Issue: 3,
  Stress_Level: 3,
  Hopelessness: 3,
  Finance_Comfort: 3,
  Inst_Support: 3
};

// User-friendly input form schema
export const predictionInputSchema = z.object({
  // Numerical inputs
  age: z.number().min(10).max(80),
  studyHours: z.number().min(0).max(24),
  sleepHours: z.number().min(0).max(24),
  screenHours: z.number().min(0).max(24),
  outdoorActs: z.number().min(0).max(10),
  
  // Categorical selections (single choice)
  gender: z.enum(['Male', 'Female', 'PNTS']),
  academicLevel: z.enum(['HighSchool', 'Undergrad', 'Postgrad', 'Other']),
  talkTo: z.enum(['Family', 'Friends', 'Counselor', 'None']),
  openToTalk: z.enum(['Yes', 'Maybe', 'No']),
  
  // Rating scales (1-5)
  academicPressure: z.number().min(1).max(5),
  sleepIssue: z.number().min(1).max(5),
  stressLevel: z.number().min(1).max(5),
  hopelessness: z.number().min(1).max(5),
  financeComfort: z.number().min(1).max(5),
  instSupport: z.number().min(1).max(5),
});

export type PredictionInput = z.infer<typeof predictionInputSchema>;

// Prediction result from the model
export interface PredictionResult {
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  riskBinary: 0 | 1;
  confidence: number;
  featureContributions: FeatureContribution[];
}

export interface FeatureContribution {
  feature: string;
  contribution: number;
  value: number;
}

// Model coefficients
export interface ModelCoefficients {
  intercept: number;
  coefficients: Record<string, number>;
}

// API response types
export interface PredictResponse {
  success: boolean;
  result?: PredictionResult;
  error?: string;
}

export interface CoefficientsResponse {
  success: boolean;
  data?: ModelCoefficients;
  error?: string;
}

export interface FeaturesResponse {
  success: boolean;
  features?: string[];
  error?: string;
}

// Helper function to convert user input to model features
export function convertToModelFeatures(input: PredictionInput): Record<string, number> {
  const features: Record<string, number> = {};
  
  // Numerical features
  features['Age'] = input.age;
  features['Study_Hours'] = input.studyHours;
  features['Sleep_Hours'] = input.sleepHours;
  features['Screen_Hours'] = input.screenHours;
  features['Outdoor_Acts'] = input.outdoorActs;
  
  // Gender one-hot encoding
  features['Gender_Male'] = input.gender === 'Male' ? 1 : 0;
  features['Gender_Female'] = input.gender === 'Female' ? 1 : 0;
  features['Gender_PNTS'] = input.gender === 'PNTS' ? 1 : 0;
  
  // Academic level one-hot encoding
  features['Acad_HighSchool'] = input.academicLevel === 'HighSchool' ? 1 : 0;
  features['Acad_Undergrad'] = input.academicLevel === 'Undergrad' ? 1 : 0;
  features['Acad_Postgrad'] = input.academicLevel === 'Postgrad' ? 1 : 0;
  features['Acad_Other'] = input.academicLevel === 'Other' ? 1 : 0;
  
  // Talk to one-hot encoding
  features['Talk_Family'] = input.talkTo === 'Family' ? 1 : 0;
  features['Talk_Friends'] = input.talkTo === 'Friends' ? 1 : 0;
  features['Talk_Counselor'] = input.talkTo === 'Counselor' ? 1 : 0;
  features['Talk_None'] = input.talkTo === 'None' ? 1 : 0;
  
  // Open to talk one-hot encoding
  features['Open_Yes'] = input.openToTalk === 'Yes' ? 1 : 0;
  features['Open_Maybe'] = input.openToTalk === 'Maybe' ? 1 : 0;
  features['Open_No'] = input.openToTalk === 'No' ? 1 : 0;
  
  // Rating scales one-hot encoding
  for (let i = 1; i <= 5; i++) {
    features[`Acad_Pressure_${i}`] = input.academicPressure === i ? 1 : 0;
    features[`Sleep_Issue_${i}`] = input.sleepIssue === i ? 1 : 0;
    features[`Stress_Level_${i}`] = input.stressLevel === i ? 1 : 0;
    features[`Hopelessness_${i}`] = input.hopelessness === i ? 1 : 0;
    features[`Finance_Comfort_${i}`] = input.financeComfort === i ? 1 : 0;
    features[`Inst_Support_${i}`] = input.instSupport === i ? 1 : 0;
  }
  
  // Default values for target variables (not used in prediction)
  features['Risk_3Level'] = 1;
  features['Risk_Bin'] = 0;
  
  return features;
}
