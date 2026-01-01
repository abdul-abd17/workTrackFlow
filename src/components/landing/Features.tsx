import { 
  Users, 
  ClipboardList, 
  MessageSquare, 
  Shield, 
  BarChart3, 
  Bell 
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Role-Based Access",
    description: "Distinct dashboards for Admins, Employees, and Clients with tailored permissions and workflows.",
  },
  {
    icon: ClipboardList,
    title: "Task Management",
    description: "Create, assign, and track tasks with status updates, deadlines, and priority levels.",
  },
  {
    icon: MessageSquare,
    title: "Centralized Communication",
    description: "Comment threads and file sharing per task. Keep all stakeholders aligned in one place.",
  },
  {
    icon: Shield,
    title: "Security & Compliance",
    description: "Enterprise-grade security with encrypted data, audit trails, and access control.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    description: "Visual dashboards with performance metrics, timelines, and progress tracking.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description: "Real-time alerts for pending actions, deadlines, and important updates.",
  },
];

export const Features = () => {
  return (
    <section className="py-24 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Everything you need to manage work
          </h2>
          <p className="text-muted-foreground text-lg">
            Powerful features designed for service providers who demand transparency and efficiency.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="group p-6 rounded-xl bg-background border border-border hover:shadow-lg hover:border-accent/30 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
