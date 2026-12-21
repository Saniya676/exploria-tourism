import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ExternalLink, Github, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-pine text-sand/85 border-t border-pine-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-sand/15">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group min-h-[44px]">
              <div className="w-9 h-9 rounded-xl bg-sand text-pine flex items-center justify-center transition-transform group-hover:rotate-12">
                <Compass className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
              </div>
              <span className="font-serif text-2xl font-semibold text-sand tracking-tight">
                Exploria
              </span>
            </Link>
            <p className="text-sm text-sand/75 leading-relaxed max-w-xs">
              Explore deeper, travel smarter. Thoughtfully planned trips across India with live weather forecasts and trusted local guides.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-sand/60 mb-4">
              Explore
            </h4>
            <ul className="space-y-1 text-sm">
              {[
                { label: 'Tour Packages', to: '/packages' },
                { label: 'Adventures', to: '/adventures' },
                { label: 'Destinations', to: '/destinations' },
                { label: 'Trip Planner', to: '/travel-planner' },
                { label: 'Weather Forecast', to: '/weather' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="inline-flex items-center min-h-[36px] hover:text-terracotta transition">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-sand/60 mb-4">
              Help & Info
            </h4>
            <ul className="space-y-1 text-sm">
              {[
                { label: 'Find a Local Guide', to: '/guides' },
                { label: 'Contact Us', to: '/contact' },
                { label: 'Common Questions (FAQ)', to: '/faq' },
                { label: 'About Exploria', to: '/about' },
                { label: 'Become a Guide', to: '/register' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="inline-flex items-center min-h-[36px] hover:text-terracotta transition">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Credits */}
          <div className="space-y-4">
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-sand/60">
              Credits
            </h4>
            <p className="text-xs text-sand/75 leading-relaxed">
              Weather forecasts by{' '}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-sand/40 hover:text-terracotta transition inline-flex items-center gap-0.5"
              >
                Open-Meteo
                <ExternalLink className="w-3 h-3" />
              </a>{' '}
              (
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-sand/40 hover:text-terracotta transition"
              >
                CC BY 4.0
              </a>
              ). Maps by OpenStreetMap contributors.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="https://github.com/exploria-tourism"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-sand/20 text-xs font-medium text-sand hover:border-terracotta hover:text-terracotta transition"
              >
                <Github className="w-3.5 h-3.5" />
                GitHub
              </a>
              <Link
                to="/contact"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-sand/20 text-xs font-medium text-sand hover:border-terracotta hover:text-terracotta transition"
              >
                <Mail className="w-3.5 h-3.5" />
                Support
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sand/60">
          <p>© {new Date().getFullYear()} Exploria. All rights reserved.</p>
          <p>Simple, honest travel planning for every journey.</p>
        </div>
      </div>
    </footer>
  );
}
