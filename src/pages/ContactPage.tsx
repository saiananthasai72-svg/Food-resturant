import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your name and a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write at least 10 characters in your message.');
      return;
    }
    setSubmitting(true);

    try {
      await apiRequest('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      showToast('Message sent to the FoodieHub hospitality team.', { type: 'success' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold text-[#B58428] tracking-wide">
          Get in Touch
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F281E]">
          Contact FoodieHub
        </h1>
        <p className="text-sm text-[#4A5A52]">
          Questions about private dining, catering, dietary accommodations, or an active order? Send us a note and our hospitality team will reply promptly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Restaurant Details */}
        <div className="lg:col-span-5 bg-[#0F281E] text-[#FAF8F3] rounded-2xl p-8 space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#FAF8F3]">
              Visit Our Kitchen
            </h2>
            <p className="text-sm text-[#C7D1CB] mt-1">
              Dine-in seating, curbside pickup, and direct courier delivery across San Francisco.
            </p>
          </div>

          <div className="space-y-4 text-sm text-[#D7E0DA]">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#C6973F] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#FAF8F3]">Restaurant Address</p>
                <p>480 Maiden Lane, Union Square, San Francisco, CA 94108</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#C6973F] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#FAF8F3]">Phone Number</p>
                <p className="font-mono-tabular">+1 (415) 555-0190</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#C6973F] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#FAF8F3]">Email</p>
                <p>hello@foodiehub.com</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#C6973F] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#FAF8F3]">Opening Hours</p>
                <p>Tuesday – Thursday: 11:30 AM – 10:00 PM</p>
                <p>Friday – Sunday: 11:30 AM – 11:00 PM</p>
                <p className="text-xs text-[#A3B3AA] mt-0.5">Closed Mondays for dough & spice prep</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1E4434]">
            <p className="text-xs font-semibold text-[#C6973F] mb-2">Follow FoodieHub</p>
            <div className="flex flex-wrap gap-4 text-sm text-[#D7E0DA]">
              <a href="#instagram" onClick={(e) => e.preventDefault()} className="hover:text-[#C6973F] transition-colors">
                Instagram
              </a>
              <a href="#facebook" onClick={(e) => e.preventDefault()} className="hover:text-[#C6973F] transition-colors">
                Facebook
              </a>
              <a href="#youtube" onClick={(e) => e.preventDefault()} className="hover:text-[#C6973F] transition-colors">
                YouTube Kitchen Journal
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E4DDD0] p-8 space-y-5"
        >
          <h2 className="font-display text-2xl font-bold text-[#0F281E]">
            Send a Message
          </h2>

          {submitted && (
            <div className="p-4 rounded-xl bg-[#E9F2EC] border border-[#C8DEC9] flex items-start gap-3 text-sm text-[#163829]">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Message Received</p>
                <p className="text-xs mt-0.5">
                  Thank you for reaching out. Our kitchen manager can also review your inquiry immediately in the Manager Dashboard.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Daniel Brooks"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="daniel@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                Phone Number (Optional)
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0144"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Private dining, catering, feedback..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              required
              minLength={10}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how we can make your dining or delivery experience memorable..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30] disabled:opacity-60 transition-colors"
          >
            <Send className="w-4 h-4 text-[#C6973F]" />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
