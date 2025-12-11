import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  Loader2,
  ArrowRight,
  Clock,
  Heart,
  Monitor,
  TreeDeciduous,
  GraduationCap,
  Users,
  MessageCircle,
  Gauge,
  Moon,
  Frown,
  DollarSign,
  Building
} from "lucide-react";
import { predictionInputSchema, type PredictionInput, type PredictionResult } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

const ratingLabels = {
  academicPressure: ["Very Low", "Low", "Moderate", "High", "Very High"],
  sleepIssue: ["None", "Mild", "Moderate", "Significant", "Severe"],
  stressLevel: ["Very Low", "Low", "Moderate", "High", "Very High"],
  hopelessness: ["Never", "Rarely", "Sometimes", "Often", "Always"],
  financeComfort: ["Very Poor", "Poor", "Adequate", "Good", "Very Good"],
  instSupport: ["None", "Limited", "Moderate", "Good", "Excellent"],
};

const sections = [
  { id: "numerical", title: "Lifestyle Metrics", icon: Clock },
  { id: "categorical", title: "Personal Information", icon: Users },
  { id: "ratings", title: "Psychological Assessment", icon: Brain },
];

export default function Predict() {
  const [activeSection, setActiveSection] = useState(0);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const form = useForm<PredictionInput>({
    resolver: zodResolver(predictionInputSchema),
    defaultValues: {
      age: 18,
      studyHours: 5,
      sleepHours: 7,
      screenHours: 4,
      outdoorActs: 2,
      gender: "Male",
      academicLevel: "HighSchool",
      talkTo: "Family",
      openToTalk: "Yes",
      academicPressure: 3,
      sleepIssue: 2,
      stressLevel: 3,
      hopelessness: 2,
      financeComfort: 3,
      instSupport: 3,
    },
  });

  const predictMutation = useMutation({
    mutationFn: async (data: PredictionInput) => {
      const response = await apiRequest("POST", "/api/predict", data);
      return await response.json() as { success: boolean; result?: PredictionResult; error?: string };
    },
    onSuccess: (data) => {
      if (data.success && data.result) {
        setResult(data.result);
      }
    },
  });

  const onSubmit = (data: PredictionInput) => {
    predictMutation.mutate(data);
  };

  const progress = ((activeSection + 1) / sections.length) * 100;

  const getRiskColor = (level: string) => {
    switch (level) {
      case "Low": return "text-green-600 dark:text-green-400";
      case "Medium": return "text-yellow-600 dark:text-yellow-400";
      case "High": return "text-red-600 dark:text-red-400";
      default: return "text-foreground";
    }
  };

  const getRiskBgColor = (level: string) => {
    switch (level) {
      case "Low": return "bg-green-100 dark:bg-green-900/30";
      case "Medium": return "bg-yellow-100 dark:bg-yellow-900/30";
      case "High": return "bg-red-100 dark:bg-red-900/30";
      default: return "bg-muted";
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case "Low": return <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />;
      case "Medium": return <AlertTriangle className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />;
      case "High": return <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />;
      default: return null;
    }
  };

  if (result) {
    return (
      <div className="min-h-screen bg-background py-8" data-testid="results-page">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-results-title">Prediction Results</h1>
            <p className="mt-2 text-muted-foreground" data-testid="text-results-subtitle">Your mental health risk assessment is complete</p>
          </div>

          <Card className={`mb-8 ${getRiskBgColor(result.riskLevel)}`} data-testid="card-risk-result">
            <CardContent className="py-8">
              <div className="flex flex-col items-center gap-4 text-center">
                {getRiskIcon(result.riskLevel)}
                <div>
                  <h2 className={`text-4xl font-bold ${getRiskColor(result.riskLevel)}`} data-testid="text-risk-level">
                    {result.riskLevel} Risk
                  </h2>
                  <p className="mt-2 text-muted-foreground" data-testid="text-risk-score">
                    Risk Score: {(result.riskScore * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-sm" data-testid="badge-confidence">
                    Confidence: {(result.confidence * 100).toFixed(0)}%
                  </Badge>
                  <Badge variant="outline" className="text-sm" data-testid="badge-model">
                    Model: Linear Regression
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card data-testid="card-explanation">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  What This Means
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.riskLevel === "Low" && (
                  <p className="text-muted-foreground">
                    Your responses indicate a low risk for mental health distress. Continue maintaining 
                    healthy habits and stay connected with your support network.
                  </p>
                )}
                {result.riskLevel === "Medium" && (
                  <p className="text-muted-foreground">
                    Your responses suggest some risk factors are present. Consider speaking with a 
                    counselor or trusted person about any concerns you may have.
                  </p>
                )}
                {result.riskLevel === "High" && (
                  <p className="text-muted-foreground">
                    Your responses indicate elevated risk factors. We strongly recommend reaching 
                    out to a mental health professional or counselor for support.
                  </p>
                )}
                <p className="text-xs text-muted-foreground/70">
                  Note: This is a predictive tool and not a clinical diagnosis. 
                  Always consult healthcare professionals for medical advice.
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-contributions">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  Top Contributing Factors
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.featureContributions.slice(0, 5).map((contrib, index) => (
                    <div key={index} className="flex items-center justify-between" data-testid={`contribution-${index}`}>
                      <span className="text-sm text-muted-foreground">{contrib.feature}</span>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                          <div 
                            className={`h-full ${contrib.contribution > 0 ? 'bg-red-500' : 'bg-green-500'}`}
                            style={{ width: `${Math.min(Math.abs(contrib.contribution) * 100, 100)}%` }}
                          />
                        </div>
                        <span className={`text-xs font-medium ${contrib.contribution > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                          {contrib.contribution > 0 ? '+' : ''}{(contrib.contribution * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button onClick={() => setResult(null)} variant="outline" data-testid="button-new-assessment">
              New Assessment
            </Button>
            <Link href="/analytics">
              <Button className="gap-2" data-testid="button-view-analytics-from-results">
                View Detailed Analytics
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8" data-testid="predict-page">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-predict-title">Mental Health Risk Assessment</h1>
          <p className="mt-2 text-muted-foreground" data-testid="text-predict-subtitle">Complete the form below to receive your risk prediction</p>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between gap-4 text-sm">
            {sections.map((section, index) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(index)}
                  className={`flex flex-1 flex-col items-center gap-2 rounded-lg p-3 transition-colors ${
                    activeSection === index 
                      ? "bg-primary text-primary-foreground" 
                      : index < activeSection 
                        ? "bg-primary/20 text-primary" 
                        : "bg-muted text-muted-foreground"
                  }`}
                  data-testid={`section-${section.id}`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="hidden text-xs font-medium sm:block">{section.title}</span>
                </button>
              );
            })}
          </div>
          <Progress value={progress} className="mt-4" />
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            {activeSection === 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Lifestyle Metrics
                  </CardTitle>
                  <CardDescription>
                    Enter your daily habits and time allocation
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Heart className="h-4 w-4" />
                          Age (years)
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>Your current age in years</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-age"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="studyHours"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4" />
                          Study Hours (daily)
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>Average hours spent studying per day</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-study-hours"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sleepHours"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Moon className="h-4 w-4" />
                          Sleep Hours (daily)
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>Average hours of sleep per night</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-sleep-hours"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="screenHours"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Monitor className="h-4 w-4" />
                          Screen Hours (daily)
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>Average screen time per day (excluding study)</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-screen-hours"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="outdoorActs"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel className="flex items-center gap-2">
                          <TreeDeciduous className="h-4 w-4" />
                          Outdoor Activities (weekly hours)
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>Hours spent in outdoor physical activities per week</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-outdoor-acts"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}

            {activeSection === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Personal Information
                  </CardTitle>
                  <CardDescription>
                    Tell us about yourself and your support network
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            value={field.value}
                            className="flex flex-wrap gap-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Male" id="male" data-testid="radio-gender-male" />
                              <Label htmlFor="male">Male</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Female" id="female" data-testid="radio-gender-female" />
                              <Label htmlFor="female">Female</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="PNTS" id="pnts" data-testid="radio-gender-pnts" />
                              <Label htmlFor="pnts">Prefer not to say</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="academicLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4" />
                          Academic Level
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-academic-level">
                              <SelectValue placeholder="Select your academic level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="HighSchool">High School</SelectItem>
                            <SelectItem value="Undergrad">Undergraduate</SelectItem>
                            <SelectItem value="Postgrad">Postgraduate</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="talkTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <MessageCircle className="h-4 w-4" />
                          Who do you talk to about problems?
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            value={field.value}
                            className="grid grid-cols-2 gap-4 sm:grid-cols-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Family" id="family" data-testid="radio-talk-family" />
                              <Label htmlFor="family">Family</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Friends" id="friends" data-testid="radio-talk-friends" />
                              <Label htmlFor="friends">Friends</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Counselor" id="counselor" data-testid="radio-talk-counselor" />
                              <Label htmlFor="counselor">Counselor</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="None" id="none" data-testid="radio-talk-none" />
                              <Label htmlFor="none">No one</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="openToTalk"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Heart className="h-4 w-4" />
                          Are you open to talking about mental health?
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            value={field.value}
                            className="flex flex-wrap gap-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Yes" id="open-yes" data-testid="radio-open-yes" />
                              <Label htmlFor="open-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Maybe" id="open-maybe" data-testid="radio-open-maybe" />
                              <Label htmlFor="open-maybe">Maybe</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="No" id="open-no" data-testid="radio-open-no" />
                              <Label htmlFor="open-no">No</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}

            {activeSection === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    Psychological Assessment
                  </CardTitle>
                  <CardDescription>
                    Rate the following on a scale of 1-5
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="academicPressure"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Gauge className="h-4 w-4" />
                          Academic Pressure
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>How much academic pressure do you feel?</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <Select onValueChange={(v) => field.onChange(parseInt(v))} value={field.value.toString()}>
                          <FormControl>
                            <SelectTrigger data-testid="select-academic-pressure">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ratingLabels.academicPressure.map((label, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                {i + 1} - {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sleepIssue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Moon className="h-4 w-4" />
                          Sleep Issues
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>How severe are your sleep issues?</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <Select onValueChange={(v) => field.onChange(parseInt(v))} value={field.value.toString()}>
                          <FormControl>
                            <SelectTrigger data-testid="select-sleep-issue">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ratingLabels.sleepIssue.map((label, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                {i + 1} - {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="stressLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4" />
                          Stress Level
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>Your overall stress level</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <Select onValueChange={(v) => field.onChange(parseInt(v))} value={field.value.toString()}>
                          <FormControl>
                            <SelectTrigger data-testid="select-stress-level">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ratingLabels.stressLevel.map((label, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                {i + 1} - {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hopelessness"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Frown className="h-4 w-4" />
                          Feelings of Hopelessness
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>How often do you feel hopeless?</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <Select onValueChange={(v) => field.onChange(parseInt(v))} value={field.value.toString()}>
                          <FormControl>
                            <SelectTrigger data-testid="select-hopelessness">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ratingLabels.hopelessness.map((label, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                {i + 1} - {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="financeComfort"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          Financial Comfort
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>How comfortable is your financial situation?</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <Select onValueChange={(v) => field.onChange(parseInt(v))} value={field.value.toString()}>
                          <FormControl>
                            <SelectTrigger data-testid="select-finance-comfort">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ratingLabels.financeComfort.map((label, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                {i + 1} - {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="instSupport"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Building className="h-4 w-4" />
                          Institutional Support
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>How much support do you receive from your institution?</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <Select onValueChange={(v) => field.onChange(parseInt(v))} value={field.value.toString()}>
                          <FormControl>
                            <SelectTrigger data-testid="select-inst-support">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ratingLabels.instSupport.map((label, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                {i + 1} - {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}

            <div className="mt-8 flex items-center justify-between gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveSection(Math.max(0, activeSection - 1))}
                disabled={activeSection === 0}
                data-testid="button-previous"
              >
                Previous
              </Button>

              {activeSection < sections.length - 1 ? (
                <Button
                  type="button"
                  onClick={() => setActiveSection(activeSection + 1)}
                  data-testid="button-next"
                >
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={predictMutation.isPending}
                  className="gap-2"
                  data-testid="button-predict"
                >
                  {predictMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Predicting...
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4" />
                      Get Prediction
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
