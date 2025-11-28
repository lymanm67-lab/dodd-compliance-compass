import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-hero flex items-center justify-center">
                <span className="text-primary-foreground font-display font-bold text-lg">FD</span>
              </div>
              <div>
                <span className="font-display font-semibold text-foreground">
                  Focused Driven
                </span>
                <span className="block text-xs text-accent font-semibold tracking-wider uppercase">
                  Compliance App
                </span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              Helping Ohio DODD agencies stay audit-ready without the guesswork.
            </p>
            <p className="text-xs text-accent font-medium">
              We <span className="font-bold">SERVE</span> — Stewardship • Excellence • Respect • Vision • Empowerment
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-sm text-muted-foreground hover:text-accent transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/snapshot" className="text-sm text-muted-foreground hover:text-accent transition-colors">
                  Compliance Snapshot
                </Link>
              </li>
              <li>
                <Link to="/evaluate" className="text-sm text-muted-foreground hover:text-accent transition-colors">
                  Idea Evaluator
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-accent transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/resources" className="text-sm text-muted-foreground hover:text-accent transition-colors">
                  Resources
                </Link>
              </li>
              <li>
                <a 
                  href="https://focuseddrivencompliance.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  Our Services
                </a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">External Resources</h4>
            <ul className="space-y-2">
              <li>
                <a 
                  href="https://focuseddrivencompliance.com" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  SCALE Effect Blueprint
                </a>
              </li>
              <li>
                <a 
                  href="https://drlymanmontgomery.involve.me/fmmpa" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  5 Persona Types Assessment
                </a>
              </li>
              <li>
                <a 
                  href="https://dodd.ohio.gov" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  Ohio DODD Resources
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Focused Driven Compliance App. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
