import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { AppRoute } from '../types';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#0F281E] text-[#FAF8F3] border-t border-[#1E4434]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-2xl font-bold tracking-tight text-[#FAF8F3] hover:text-[#C6973F] transition-colors"
            >
              FoodieHub
            </button>
            <p className="text-sm leading-relaxed text-[#C7D1CB] max-w-xs">
              Modern heritage kitchen crafting wood-fired sourdough pies, copper-pot saffron biryani, and seasonal artisanal fare in the heart of San Francisco.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#C6973F] mb-4 font-sans">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D6DED9]">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#C6973F] transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('menu')} className="hover:text-[#C6973F] transition-colors">
                  Full Menu
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#C6973F] transition-colors">
                  Our Story & Chefs
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('reviews')} className="hover:text-[#C6973F] transition-colors">
                  Guest Reviews
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#C6973F] transition-colors">
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#C6973F] mb-4 font-sans">
              Guest & Kitchen Access
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D6DED9]">
              <li>
                <button type="button" onClick={() => onNavigate('login')} className="hover:text-[#C6973F] transition-colors">
                  Customer Login
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('signup')} className="hover:text-[#C6973F] transition-colors">
                  Create Account
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('account')} className="hover:text-[#C6973F] transition-colors">
                  Order Tracking
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('manager-login')} className="hover:text-[#C6973F] transition-colors">
                  Manager Portal
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3 text-sm text-[#D6DED9]">
            <h3 className="text-sm font-semibold text-[#C6973F] mb-4 font-sans">
              Visit & Hours
            </h3>
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#C6973F] shrink-0 mt-0.5" />
              <span>480 Maiden Lane, Union Square, San Francisco, CA 94108</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#C6973F] shrink-0" />
              <span className="font-mono-tabular">+1 (415) 555-0190</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#C6973F] shrink-0" />
              <span>hello@foodiehub.com</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#C6973F] shrink-0 mt-0.5" />
              <span>Tue – Sun: 11:30 AM – 10:30 PM</span>
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#1E4434] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A3B3AA]">
          <p>© {new Date().getFullYear()} FoodieHub Culinary Kitchen. All rights reserved.</p>
          <p>Free delivery on orders over $45 · Cash on Delivery available</p>
        </div>
      </div>
    </footer>
  );
}
