import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-effect">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">TW</span>
          </div>
          <span className="font-bold text-xl">TaskWise</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
            Features
          </a>
          <a href="#roles" className="text-muted-foreground hover:text-foreground transition-colors">
            Roles
          </a>
          <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
            Pricing
          </a>
        </div>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <Link to="/auth">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link to="/auth?mode=signup">
            <Button variant="hero">Get Started</Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-card border-t border-border p-4 space-y-4">
          <a href="#features" className="block py-2 text-muted-foreground hover:text-foreground">
            Features
          </a>
          <a href="#roles" className="block py-2 text-muted-foreground hover:text-foreground">
            Roles
          </a>
          <a href="#" className="block py-2 text-muted-foreground hover:text-foreground">
            Pricing
          </a>
          <div className="pt-4 space-y-2">
            <Link to="/auth" className="block">
              <Button variant="outline" className="w-full">Sign In</Button>
            </Link>
            <Link to="/auth?mode=signup" className="block">
              <Button variant="hero" className="w-full">Get Started</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
