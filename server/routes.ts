import type { Express } from "express";
import { createServer, type Server } from "http";
import { predictionEngine } from "./storage";
import { predictionInputSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Prediction endpoint
  app.post("/api/predict", (req, res) => {
    try {
      // Validate input
      const parseResult = predictionInputSchema.safeParse(req.body);
      
      if (!parseResult.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid input data",
          details: parseResult.error.errors
        });
      }
      
      // Run prediction
      const result = predictionEngine.predict(parseResult.data);
      
      return res.json({
        success: true,
        result
      });
    } catch (error) {
      console.error("Prediction error:", error);
      return res.status(500).json({
        success: false,
        error: "Prediction failed"
      });
    }
  });

  // Get model coefficients
  app.get("/api/coefficients", (req, res) => {
    try {
      const coefficients = predictionEngine.getCoefficients();
      return res.json({
        success: true,
        data: coefficients
      });
    } catch (error) {
      console.error("Coefficients error:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to get coefficients"
      });
    }
  });

  // Get feature list
  app.get("/api/features", (req, res) => {
    try {
      const features = predictionEngine.getFeatureList();
      return res.json({
        success: true,
        features
      });
    } catch (error) {
      console.error("Features error:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to get features"
      });
    }
  });

  return httpServer;
}
