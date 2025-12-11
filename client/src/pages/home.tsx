import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Brain, 
  ShieldCheck, 
  BarChart3, 
  Users, 
  ArrowRight,
  ClipboardList,
  Cpu,
  LineChart,
  Lightbulb
} from "lucide-react";

const features = [
  {
    icon: ClipboardList,
    title: "Comprehensive Assessment",
    description: "Evaluate 51 behavioral, academic, and lifestyle factors that influence mental wellbeing."
  },
  {
    icon: Cpu,
    title: "ML-Powered Predictions",
    description: "Linear regression model trained on 10,000+ synthetic student profiles for accurate risk estimation."
  },
  {
    icon: ShieldCheck,
    title: "Private & Secure",
    description: "All assessments run locally. No personal data is stored or transmitted to external servers."
  }
];

const pipelineSteps = [
  {
    step: 1,
    title: "Data Input",
    description: "Enter lifestyle metrics, academic details, and psychological indicators through our guided form.",
    icon: ClipboardList
  },
  {
    step: 2,
    title: "Feature Encoding",
    description: "Your inputs are converted into a structured feature vector matching the model's expected format.",
    icon: Cpu
  },
  {
    step: 3,
    title: "Risk Calculation",
    description: "The linear regression model computes a weighted risk score based on trained coefficients.",
    icon: LineChart
  },
  {
    step: 4,
    title: "Results & Insights",
    description: "Receive your risk classification (Low/Medium/High) with feature contribution analysis.",
    icon: Lightbulb
  }
];

const inputCategories = [
  { category: "Numerical", items: ["Age", "Study Hours", "Sleep Hours", "Screen Time", "Outdoor Activities"] },
  { category: "Categorical", items: ["Gender", "Academic Level", "Support Network", "Openness to Help"] },
  { category: "Psychological Scales (1-5)", items: ["Academic Pressure", "Sleep Issues", "Stress Level", "Hopelessness", "Financial Comfort", "Institutional Support"] }
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20 py-20 sm:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              <Brain className="h-4 w-4" />
              AI-Powered Mental Health Assessment
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Student Mental Health
              <span className="block text-primary">Risk Prediction</span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground sm:text-xl">
              A predictive dashboard that helps identify students who may be at risk of mental health challenges. 
              Using machine learning trained on behavioral and lifestyle patterns, get instant risk assessments 
              with actionable insights.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/predict">
                <Button size="lg" className="gap-2" data-testid="button-start-prediction">
                  Start Prediction
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/analytics">
                <Button size="lg" variant="outline" className="gap-2" data-testid="button-view-analytics">
                  <BarChart3 className="h-4 w-4" />
                  View Analytics
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-3 rounded-lg bg-card p-4">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold text-foreground">10,000+</div>
                <div className="text-sm text-muted-foreground">Training Samples</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 rounded-lg bg-card p-4">
              <ClipboardList className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold text-foreground">51</div>
                <div className="text-sm text-muted-foreground">Input Features</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 rounded-lg bg-card p-4">
              <ShieldCheck className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold text-foreground">3</div>
                <div className="text-sm text-muted-foreground">Risk Levels</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-foreground">What This Dashboard Does</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Leverage data science to proactively identify mental health risks before they escalate
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="border-border">
                  <CardHeader>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-card py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-foreground">How It Works</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              The ML pipeline transforms your inputs into actionable risk insights in four simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {pipelineSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="relative">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                      {step.step}
                    </div>
                    {index < pipelineSteps.length - 1 && (
                      <div className="hidden h-0.5 flex-1 bg-border lg:block" />
                    )}
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                    <Icon className="h-6 w-6 text-secondary-foreground" />
                  </div>
                  <h3 className="mt-4 font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-foreground">Input Categories</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              The model analyzes multiple dimensions of student life to provide accurate predictions
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {inputCategories.map((category, index) => (
              <Card key={index} className="border-border">
                <CardHeader>
                  <CardTitle className="text-lg">{category.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {category.items.map((item, itemIndex) => (
                      <li key={itemIndex} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-4 text-3xl font-bold text-foreground">Ready to Get Started?</h2>
          <p className="mb-8 text-lg text-muted-foreground">
            Take the first step towards understanding mental health risk factors. 
            Our assessment takes just a few minutes to complete.
          </p>
          <Link href="/predict">
            <Button size="lg" className="gap-2" data-testid="button-cta-predict">
              Begin Assessment
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">MindRisk Dashboard</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built for Hackathon 2 - Predictive Student Distress Model
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
