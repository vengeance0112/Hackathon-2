import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  Cell,
  ReferenceLine
} from "recharts";
import { Brain, BarChart3, Target, TrendingUp, Info, AlertTriangle, Shield } from "lucide-react";
import { type ModelCoefficients } from "@shared/schema";

interface CoefficientsResponse {
  success: boolean;
  data: ModelCoefficients;
}

interface FeaturesResponse {
  success: boolean;
  features: string[];
}

export default function Analytics() {
  const { data: coefficientsData, isLoading: coeffLoading, isError: coeffError } = useQuery<CoefficientsResponse>({
    queryKey: ["/api/coefficients"],
  });

  const { data: featuresData, isLoading: featuresLoading } = useQuery<FeaturesResponse>({
    queryKey: ["/api/features"],
  });

  const isLoading = coeffLoading || featuresLoading;

  const formatFeatureName = (feature: string): string => {
    return feature
      .replace(/_/g, ' ')
      .replace('Acad ', 'Academic ')
      .replace('Inst ', 'Institutional ')
      .replace('PNTS', 'Prefer Not To Say')
      .replace(' 1', ' (Low)')
      .replace(' 2', ' (Low-Mid)')
      .replace(' 3', ' (Mid)')
      .replace(' 4', ' (Mid-High)')
      .replace(' 5', ' (High)');
  };

  const getTopRiskFactors = () => {
    if (!coefficientsData?.data?.coefficients) return [];
    const coefs = coefficientsData.data.coefficients;
    
    return Object.entries(coefs)
      .filter(([key, value]) => value > 0 && key !== 'Risk_3Level' && key !== 'Risk_Bin')
      .map(([key, value]) => ({
        name: formatFeatureName(key),
        rawName: key,
        weight: value
      }))
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 10);
  };

  const getTopProtectiveFactors = () => {
    if (!coefficientsData?.data?.coefficients) return [];
    const coefs = coefficientsData.data.coefficients;
    
    return Object.entries(coefs)
      .filter(([key, value]) => value < 0 && key !== 'Risk_3Level' && key !== 'Risk_Bin')
      .map(([key, value]) => ({
        name: formatFeatureName(key),
        rawName: key,
        weight: Math.abs(value)
      }))
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 10);
  };

  const getSignedFeatureData = () => {
    if (!coefficientsData?.data?.coefficients) return [];
    const coefs = coefficientsData.data.coefficients;
    
    return Object.entries(coefs)
      .filter(([key, value]) => key !== 'Risk_3Level' && key !== 'Risk_Bin' && Math.abs(value) > 0.001)
      .map(([key, value]) => ({
        name: formatFeatureName(key),
        rawName: key,
        value: value * 100,
        isRisk: value > 0
      }))
      .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
      .slice(0, 15);
  };

  const getDualBarData = () => {
    if (!coefficientsData?.data?.coefficients) return [];
    const coefs = coefficientsData.data.coefficients;
    
    return Object.entries(coefs)
      .filter(([key, value]) => key !== 'Risk_3Level' && key !== 'Risk_Bin' && Math.abs(value) > 0.001)
      .map(([key, value]) => ({
        name: formatFeatureName(key),
        risk: value > 0 ? value * 100 : 0,
        protective: value < 0 ? Math.abs(value) * 100 : 0,
      }))
      .sort((a, b) => (b.risk + b.protective) - (a.risk + a.protective))
      .slice(0, 12);
  };

  const getCoefficientsStats = () => {
    if (!coefficientsData?.data?.coefficients) return { positive: 0, negative: 0, zero: 0 };
    const coefs = coefficientsData.data.coefficients;
    
    let positive = 0, negative = 0, zero = 0;
    Object.entries(coefs).forEach(([key, value]) => {
      if (key === 'Risk_3Level' || key === 'Risk_Bin') return;
      if (value > 0.001) positive++;
      else if (value < -0.001) negative++;
      else zero++;
    });
    
    return { positive, negative, zero };
  };

  const riskFactors = getTopRiskFactors();
  const protectiveFactors = getTopProtectiveFactors();
  const signedFeatureData = getSignedFeatureData();
  const dualBarData = getDualBarData();
  const coeffStats = getCoefficientsStats();
  const totalFeatures = featuresData?.features?.length || 51;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-8" data-testid="analytics-loading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="mt-2 h-5 w-96" />
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
            <Skeleton className="h-96 md:col-span-2" />
          </div>
        </div>
      </div>
    );
  }

  if (coeffError || !coefficientsData?.data) {
    return (
      <div className="min-h-screen bg-background py-8" data-testid="analytics-error">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-lg text-muted-foreground">Failed to load model data. Please try again later.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8" data-testid="analytics-page">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-analytics-title">Visual Analytics</h1>
          <p className="mt-2 text-muted-foreground" data-testid="text-analytics-subtitle">
            All data derived directly from trained model coefficients
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card data-testid="card-stat-features">
            <CardContent className="flex items-center gap-4 py-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Brain className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground" data-testid="text-feature-count">{totalFeatures}</p>
                <p className="text-sm text-muted-foreground">Input Features</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stat-risk">
            <CardContent className="flex items-center gap-4 py-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-500/10">
                <AlertTriangle className="h-6 w-6 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground" data-testid="text-risk-factor-count">{coeffStats.positive}</p>
                <p className="text-sm text-muted-foreground">Positive Coefficients</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stat-protective">
            <CardContent className="flex items-center gap-4 py-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                <Shield className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground" data-testid="text-protective-factor-count">{coeffStats.negative}</p>
                <p className="text-sm text-muted-foreground">Negative Coefficients</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stat-levels">
            <CardContent className="flex items-center gap-4 py-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/10">
                <BarChart3 className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground" data-testid="text-risk-levels">3</p>
                <p className="text-sm text-muted-foreground">Risk Levels</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6" data-testid="card-signed-coefficients">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Signed Coefficient Values (Top 15)
            </CardTitle>
            <CardDescription>
              Positive values (red) increase risk, negative values (green) decrease risk
            </CardDescription>
          </CardHeader>
          <CardContent>
            {signedFeatureData.length > 0 ? (
              <div className="h-[450px]" data-testid="chart-signed-coefficients">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={signedFeatureData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      type="number" 
                      stroke="hsl(var(--muted-foreground))"
                      domain={['dataMin', 'dataMax']}
                      tickFormatter={(value) => `${value.toFixed(1)}%`}
                    />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 11 }}
                      width={140}
                    />
                    <ReferenceLine x={0} stroke="hsl(var(--muted-foreground))" strokeWidth={2} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))",
                        borderColor: "hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      labelStyle={{ color: "hsl(var(--foreground))" }}
                      formatter={(value: number) => [
                        `${value > 0 ? '+' : ''}${value.toFixed(2)}%`,
                        value > 0 ? "Increases Risk" : "Decreases Risk"
                      ]}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {signedFeatureData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.isRisk ? "hsl(0, 70%, 50%)" : "hsl(142, 70%, 45%)"} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[450px] items-center justify-center text-muted-foreground">
                No coefficient data available
              </div>
            )}
            <div className="mt-4 flex items-center justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500" />
                <span className="text-sm text-muted-foreground">Positive coefficient (increases risk)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-green-500" />
                <span className="text-sm text-muted-foreground">Negative coefficient (decreases risk)</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card data-testid="card-dual-bar">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Risk vs Protective by Feature
              </CardTitle>
              <CardDescription>
                Magnitude comparison of positive (risk) and negative (protective) coefficients
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dualBarData.length > 0 ? (
                <div className="h-[400px]" data-testid="chart-dual-bar">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={dualBarData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        type="number" 
                        stroke="hsl(var(--muted-foreground))"
                        tickFormatter={(value) => `${value.toFixed(0)}%`}
                      />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        stroke="hsl(var(--muted-foreground))"
                        tick={{ fontSize: 10 }}
                        width={110}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                        formatter={(value: number, name: string) => [
                          `${value.toFixed(2)}%`,
                          name === 'risk' ? 'Risk Effect' : 'Protective Effect'
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="risk" name="Risk (+)" fill="hsl(0, 70%, 50%)" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="protective" name="Protective (-)" fill="hsl(142, 70%, 45%)" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-[400px] items-center justify-center text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-coefficient-distribution">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Coefficient Summary
              </CardTitle>
              <CardDescription>
                Overview of model coefficient distribution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 rounded-full bg-red-500" />
                    <span className="text-foreground">Risk Factors (Positive)</span>
                  </div>
                  <span className="text-2xl font-bold text-red-600" data-testid="text-positive-count">{coeffStats.positive}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div 
                    className="h-full bg-red-500 transition-all" 
                    style={{ width: `${(coeffStats.positive / totalFeatures) * 100}%` }}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 rounded-full bg-green-500" />
                    <span className="text-foreground">Protective Factors (Negative)</span>
                  </div>
                  <span className="text-2xl font-bold text-green-600" data-testid="text-negative-count">{coeffStats.negative}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div 
                    className="h-full bg-green-500 transition-all" 
                    style={{ width: `${(coeffStats.negative / totalFeatures) * 100}%` }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 rounded-full bg-muted-foreground" />
                    <span className="text-foreground">Neutral (Near Zero)</span>
                  </div>
                  <span className="text-2xl font-bold text-muted-foreground" data-testid="text-zero-count">{coeffStats.zero}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div 
                    className="h-full bg-muted-foreground transition-all" 
                    style={{ width: `${(coeffStats.zero / totalFeatures) * 100}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Card data-testid="card-risk-factors-explained">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-5 w-5" />
                Top 10 Risk Factors
              </CardTitle>
              <CardDescription>
                Coefficients with largest positive values (derived from model)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {riskFactors.length > 0 ? riskFactors.map((factor, index) => (
                  <div key={factor.rawName} className="flex items-center justify-between gap-3" data-testid={`risk-factor-${index}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-xs font-medium text-red-600">
                        {index + 1}
                      </span>
                      <span className="truncate text-sm text-foreground">{factor.name}</span>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-red-600">
                      +{(factor.weight * 100).toFixed(2)}%
                    </span>
                  </div>
                )) : (
                  <p className="text-muted-foreground">No positive coefficients found</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-protective-factors-explained">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <Shield className="h-5 w-5" />
                Top 10 Protective Factors
              </CardTitle>
              <CardDescription>
                Coefficients with largest negative values (derived from model)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {protectiveFactors.length > 0 ? protectiveFactors.map((factor, index) => (
                  <div key={factor.rawName} className="flex items-center justify-between gap-3" data-testid={`protective-factor-${index}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-500/10 text-xs font-medium text-green-600">
                        {index + 1}
                      </span>
                      <span className="truncate text-sm text-foreground">{factor.name}</span>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-green-600">
                      -{(factor.weight * 100).toFixed(2)}%
                    </span>
                  </div>
                )) : (
                  <p className="text-muted-foreground">No negative coefficients found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6" data-testid="card-about-model">
          <CardContent className="flex items-start gap-4 py-6">
            <Info className="h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-medium text-foreground">About the Model</p>
              <p className="mt-1 text-sm text-muted-foreground">
                This linear regression model was trained on 10,000 synthetic student profiles. 
                All visualizations above are derived directly from the actual model coefficients loaded from the backend API.
                <span className="font-medium text-red-600"> Positive coefficients</span> (red) indicate factors that increase 
                the predicted mental health risk score when present/higher, while{" "}
                <span className="font-medium text-green-600">negative coefficients</span> (green) indicate protective 
                factors that decrease the risk score. The signed bar chart shows actual coefficient direction and magnitude.
                The final classification uses a sigmoid transformation to convert linear scores into 
                Low ({`<35%`}), Medium (35-65%), or High ({`>65%`}) risk categories.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
