import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  "Real-time task tracking",
  "Role-based access control",
  "Centralized communication",
  "Deadline management",
];

export const Hero = () => {
  return (
    <section className="relative min-h-screen gradient-hero overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -right-1/4 w-[800px] h-[800px] rounded-full bg-accent/5 blur-3xl animate-float" />
        <div className="absolute -bottom-1/4 -left-1/4 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl animate-float" style={{ animationDelay: "2s" }} />
      </div>

      <div className="container relative z-10 mx-auto px-4 pt-32 pb-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-8 animate-fade-in">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
            </span>
            Enterprise-grade work management
          </div>

          {/* Main heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
            Track work seamlessly.
            <br />
            <span className="text-gradient">Deliver on time.</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.1s" }}>
            The unified platform for service providers to manage clients, track tasks, 
            and maintain complete accountability across your organization.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <Link to="/auth">
              <Button variant="hero" size="xl">
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/auth">
              <Button variant="outline" size="xl">
                Sign In
              </Button>
            </Link>
          </div>

          {/* Features list */}
          <div className="flex flex-wrap items-center justify-center gap-6 animate-slide-up" style={{ animationDelay: "0.3s" }}>
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dashboard preview mockup */}
        <div className="mt-20 max-w-5xl mx-auto animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <div className="relative">
            <div className="absolute inset-0 gradient-primary opacity-20 blur-3xl rounded-3xl" />
            <div className="relative glass-effect rounded-2xl p-2 shadow-xl">
              <div className="bg-card rounded-xl overflow-hidden">
                <DashboardMockup />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const DashboardMockup = () => {
  return (
    <div className="p-6">
      {/* Header bar */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b">
        <div className="flex items-center gap-4">
          <div className="w-32 h-6 bg-primary/10 rounded" />
          <div className="w-20 h-4 bg-secondary rounded" />
          <div className="w-20 h-4 bg-secondary rounded" />
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-secondary rounded-full" />
          <div className="w-24 h-4 bg-secondary rounded" />
        </div>
      </div>
      
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Tasks", value: "124", color: "bg-primary/10" },
          { label: "In Progress", value: "45", color: "bg-info/10" },
          { label: "Completed", value: "67", color: "bg-success/10" },
          { label: "Pending", value: "12", color: "bg-warning/10" },
        ].map((stat, i) => (
          <div key={i} className={`p-4 rounded-lg ${stat.color}`}>
            <div className="text-xs text-muted-foreground mb-1">{stat.label}</div>
            <div className="text-2xl font-bold">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Tasks list */}
      <div className="space-y-3">
        {[
          { name: "Contract Review - ABC Corp", status: "In Progress", priority: "High" },
          { name: "Compliance Audit Q4", status: "Pending", priority: "Medium" },
          { name: "Tax Filing - XYZ Ltd", status: "Completed", priority: "Low" },
        ].map((task, i) => (
          <div key={i} className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="w-4 h-4 rounded border-2 border-primary/40" />
              <span className="font-medium">{task.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-2 py-1 text-xs rounded-full ${
                task.status === "Completed" ? "bg-success/20 text-success" :
                task.status === "In Progress" ? "bg-info/20 text-info" :
                "bg-warning/20 text-warning"
              }`}>{task.status}</span>
              <span className="text-xs text-muted-foreground">{task.priority}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
