import { UserCog, Briefcase, Building2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const roles = [
  {
    icon: UserCog,
    title: "Admin",
    description: "Full system control with user management, analytics, and oversight capabilities.",
    capabilities: [
      "Create and manage clients, employees, and projects",
      "Assign work and link tasks to clients",
      "View system-wide analytics and reports",
      "Manage user roles and permissions",
    ],
  },
  {
    icon: Briefcase,
    title: "Employee",
    description: "Task execution interface with project visibility and communication tools.",
    capabilities: [
      "View assigned tasks and client projects",
      "Update status, add comments, upload documents",
      "Communicate with admins and clients",
      "Track personal deadlines and workload",
    ],
  },
  {
    icon: Building2,
    title: "Client",
    description: "Project visibility portal with document sharing and communication access.",
    capabilities: [
      "View project progress and assigned provider",
      "Upload required documents and inputs",
      "Communicate with employees and admins",
      "Receive notifications for pending actions",
    ],
  },
];

export const Roles = () => {
  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Tailored for every stakeholder
          </h2>
          <p className="text-muted-foreground text-lg">
            Each role gets a purpose-built experience with relevant features and permissions.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {roles.map((role, index) => (
            <Card 
              key={index}
              className="relative overflow-hidden hover:shadow-xl transition-all duration-300 group"
            >
              <div className="absolute top-0 left-0 right-0 h-1 gradient-primary" />
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center mb-6 group-hover:bg-primary/10 transition-colors duration-300">
                  <role.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-3">{role.title}</h3>
                <p className="text-muted-foreground mb-6">{role.description}</p>
                <ul className="space-y-3">
                  {role.capabilities.map((capability, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 flex-shrink-0" />
                      <span>{capability}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
