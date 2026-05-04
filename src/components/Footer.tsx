import { Link } from "react-router-dom";
import { Shield } from "lucide-react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { AppVersion } from "@/components/AppVersion";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img 
                src={fdcLogo} 
                alt="Focused Driven Compliance" 
                className="h-14 w-auto object-contain"
              />
            </div>
            <p className="text-sm font-semibold text-foreground mb-1">
              FocusOS™
            </p>
            <p className="text-sm text-accent font-medium mb-2">
              The Compliance Operating System for Ohio HCBS Providers
            </p>
            <p className="text-sm text-foreground leading-relaxed mb-3">
              Helping Ohio DODD agencies stay audit-ready without the guesswork.
            </p>
            <p className="text-xs text-muted-foreground font-medium">
              We <span className="font-bold text-accent">SERVE™</span> — Stewardship • Excellence • Respect • Vision • Empowerment
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-sm text-foreground hover:text-accent transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/snapshot" className="text-sm text-foreground hover:text-accent transition-colors">
                  Compliance Snapshot
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-sm text-foreground hover:text-accent transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-sm text-foreground hover:text-accent transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/resources" className="text-sm text-foreground hover:text-accent transition-colors">
                  Resources
                </Link>
              </li>
              <li>
                <Link to="/user-guide" className="text-sm text-foreground hover:text-accent transition-colors">
                  User Guide
                </Link>
              </li>
              <li>
                <Link to="/install" className="text-sm text-foreground hover:text-accent transition-colors">
                  Install App
                </Link>
              </li>
              <li>
                <a 
                  href="https://focuseddrivencompliance.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-foreground hover:text-accent transition-colors"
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
                  className="text-sm text-foreground hover:text-accent transition-colors"
                >
                  SCALE Effect™ Blueprint
                </a>
              </li>
              <li>
                <a 
                  href="https://www.focusoshr.com" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-foreground hover:text-accent transition-colors"
                >
                  FocusOSHR™ — HR Solutions
                </a>
              </li>
              <li>
                <a 
                  href="https://drlymanmontgomery.involve.me/fmmpa" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-foreground hover:text-accent transition-colors"
                >
                  5 Persona Types Assessment
                </a>
              </li>
              <li>
                <a 
                  href="https://dodd.ohio.gov" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-foreground hover:text-accent transition-colors"
                >
                  Ohio DODD Resources
                </a>
              </li>
            </ul>
          </div>

          {/* Proprietary Technology */}
          <div>
            <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Proprietary Technology
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-1">
                <span className="text-primary">•</span> I CAN'T™ Barrier Assessment
              </li>
              <li className="flex items-center gap-1">
                <span className="text-primary">•</span> I WILL™ Action Framework
              </li>
              <li className="flex items-center gap-1">
                <span className="text-primary">•</span> Bridge to Action™ Methodology
              </li>
              <li className="flex items-center gap-1">
                <span className="text-primary">•</span> SCALE Effect™ Blueprint
              </li>
              <li className="flex items-center gap-1">
                <span className="text-primary">•</span> SERVE™ Values Framework
              </li>
            </ul>
            <div className="mt-4 pt-3 border-t border-border space-y-1">
              <Link to="/ip-documentation" className="block text-xs text-muted-foreground hover:text-accent transition-colors">
                IP Documentation →
              </Link>
              <Link to="/trademark-tracking" className="block text-xs text-muted-foreground hover:text-accent transition-colors">
                Trademark Tracking →
              </Link>
            </div>
          </div>
        </div>

        {/* Legal Section */}
        <div className="border-t border-border mt-8 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
            <div className="text-center md:text-left">
              <p className="text-sm text-foreground font-medium">
                FocusOS™
              </p>
              <p className="text-xs text-muted-foreground">
                Created by Focused Driven Compliance Advisors, LLC
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <Link to="/terms" className="hover:text-accent transition-colors">
                Terms of Use
              </Link>
              <span>•</span>
              <Link to="/privacy" className="hover:text-accent transition-colors">
                Privacy Policy
              </Link>
              <span>•</span>
              <Link to="/trust" className="hover:text-accent transition-colors">
                Trust & Security
              </Link>
              <span>•</span>
              <Link to="/disclaimer" className="hover:text-accent transition-colors">
                Disclaimer
              </Link>
            </div>
          </div>
          
          {/* DODD Disclaimer */}
          <div className="text-center mb-4">
            <p className="text-xs text-muted-foreground/80 bg-muted/30 inline-block px-4 py-2 rounded-md">
              FocusOS is not affiliated with, endorsed by, or officially connected to the Ohio Department of Developmental Disabilities (DODD).
            </p>
          </div>

          {/* Copyright & Trademark Notice */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              <p className="text-sm text-foreground">
                © {new Date().getFullYear()} Focused Driven Compliance Advisors, LLC. All rights reserved.
              </p>
              <AppVersion variant="badge" />
            </div>
            <p className="text-[10px] text-muted-foreground/70 max-w-3xl mx-auto leading-relaxed">
              FocusOS™, I CAN'T™, I WILL™, Bridge to Action™, SCALE Effect™, and SERVE™ are trademarks 
              of Focused Driven Compliance Advisors, LLC. This application contains proprietary methodologies and 
              intellectual property protected under applicable laws. Unauthorized reproduction, distribution, or use 
              is strictly prohibited.
            </p>
            <Link 
              to="/changelog" 
              className="text-xs text-muted-foreground hover:text-accent transition-colors inline-block"
            >
              View Changelog & Updates
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
