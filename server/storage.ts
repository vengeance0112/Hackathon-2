import { 
  type PredictionInput, 
  type PredictionResult, 
  type ModelCoefficients,
  type FeatureContribution,
  FEATURE_COLUMNS,
  convertToModelFeatures 
} from "@shared/schema";

// Model coefficients derived from the notebook's scoring logic
// These weights are based on the synthetic data generation scoring formula
const MODEL_COEFFICIENTS: ModelCoefficients = {
  intercept: 0.0,
  coefficients: {
    // Numerical features (normalized contributions)
    Age: 0.005,
    Study_Hours: 0.01,
    Sleep_Hours: -0.03,
    Screen_Hours: 0.02,
    Outdoor_Acts: -0.025,
    
    // Gender (reference: balanced)
    Gender_Male: 0.0,
    Gender_Female: 0.0,
    Gender_PNTS: 0.01,
    
    // Academic Level
    Acad_HighSchool: 0.0,
    Acad_Undergrad: 0.01,
    Acad_Postgrad: 0.02,
    Acad_Other: 0.005,
    
    // Talk to support
    Talk_Family: -0.04,
    Talk_Friends: -0.025,
    Talk_Counselor: -0.05,
    Talk_None: 0.11,
    
    // Open to talking
    Open_Yes: -0.025,
    Open_Maybe: 0.0,
    Open_No: 0.05,
    
    // Academic Pressure (1-5 one-hot)
    Acad_Pressure_1: -0.08,
    Acad_Pressure_2: -0.04,
    Acad_Pressure_3: 0.0,
    Acad_Pressure_4: 0.04,
    Acad_Pressure_5: 0.08,
    
    // Sleep Issues (1-5 one-hot)
    Sleep_Issue_1: -0.045,
    Sleep_Issue_2: -0.0225,
    Sleep_Issue_3: 0.0,
    Sleep_Issue_4: 0.0225,
    Sleep_Issue_5: 0.045,
    
    // Stress Level (1-5 one-hot)
    Stress_Level_1: -0.065,
    Stress_Level_2: -0.0325,
    Stress_Level_3: 0.0,
    Stress_Level_4: 0.0325,
    Stress_Level_5: 0.065,
    
    // Hopelessness (1-5 one-hot)
    Hopelessness_1: -0.065,
    Hopelessness_2: -0.0325,
    Hopelessness_3: 0.0,
    Hopelessness_4: 0.0325,
    Hopelessness_5: 0.065,
    
    // Financial Comfort (1-5 one-hot) - higher is protective
    Finance_Comfort_1: 0.045,
    Finance_Comfort_2: 0.0225,
    Finance_Comfort_3: 0.0,
    Finance_Comfort_4: -0.0225,
    Finance_Comfort_5: -0.045,
    
    // Institutional Support (1-5 one-hot) - higher is protective
    Inst_Support_1: 0.05,
    Inst_Support_2: 0.025,
    Inst_Support_3: 0.0,
    Inst_Support_4: -0.025,
    Inst_Support_5: -0.05,
    
    // Target variables (not used in prediction)
    Risk_3Level: 0.0,
    Risk_Bin: 0.0,
  }
};

// Sigmoid function for probability normalization
function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

// Prediction engine
export class PredictionEngine {
  private coefficients: ModelCoefficients;

  constructor() {
    this.coefficients = MODEL_COEFFICIENTS;
  }

  predict(input: PredictionInput): PredictionResult {
    // Convert user input to model features
    const features = convertToModelFeatures(input);
    
    // Calculate weighted sum (linear combination)
    let linearScore = this.coefficients.intercept;
    const contributions: FeatureContribution[] = [];
    
    for (const [feature, value] of Object.entries(features)) {
      const coef = this.coefficients.coefficients[feature] || 0;
      const contribution = coef * value;
      linearScore += contribution;
      
      if (value !== 0 && coef !== 0) {
        contributions.push({
          feature: this.formatFeatureName(feature),
          contribution: contribution,
          value: value
        });
      }
    }
    
    // Apply sigmoid transformation to get probability in [0, 1]
    // Scale by 4 to get better separation (sigmoid(4) ≈ 0.98, sigmoid(-4) ≈ 0.02)
    const normalizedScore = sigmoid(linearScore * 4);
    
    // Determine risk level based on thresholds
    let riskLevel: 'Low' | 'Medium' | 'High';
    if (normalizedScore < 0.35) {
      riskLevel = 'Low';
    } else if (normalizedScore < 0.65) {
      riskLevel = 'Medium';
    } else {
      riskLevel = 'High';
    }
    
    // Sort contributions by absolute magnitude
    contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
    
    // Calculate confidence based on the clarity of the classification
    const distToLowThreshold = Math.abs(normalizedScore - 0.35);
    const distToHighThreshold = Math.abs(normalizedScore - 0.65);
    const minDist = Math.min(distToLowThreshold, distToHighThreshold);
    const confidence = 0.55 + (minDist * 0.4);
    
    return {
      riskScore: normalizedScore,
      riskLevel,
      riskBinary: normalizedScore >= 0.65 ? 1 : 0,
      confidence: Math.min(0.92, Math.max(0.55, confidence)),
      featureContributions: contributions.slice(0, 10)
    };
  }

  private formatFeatureName(feature: string): string {
    return feature
      .replace(/_/g, ' ')
      .replace(/(\d)$/, ' Level $1')
      .replace('Acad ', 'Academic ')
      .replace('Inst ', 'Institutional ')
      .replace('PNTS', 'Prefer Not To Say');
  }

  getCoefficients(): ModelCoefficients {
    return this.coefficients;
  }

  getFeatureList(): string[] {
    return [...FEATURE_COLUMNS];
  }
}

export const predictionEngine = new PredictionEngine();
