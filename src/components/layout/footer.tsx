import { Logo } from '@/components/logo';
import { Mail, Facebook, Linkedin } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <Logo className="text-white" />
            <p className="text-sm text-gray-400 max-w-xs">
              A smart platform for college students to share, discover, and summarize study notes effortlessly.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 font-headline">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/browse" className="hover:text-primary transition-colors">Browse Notes</Link></li>
              <li><Link href="/upload" className="hover:text-primary transition-colors">Upload</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 font-headline">Connect With Us</h3>
            <div className="flex items-center space-x-4">
              <a href="https://x.com/DivamRaut" target="_blank" rel="noopener noreferrer" aria-label="X (formerly Twitter)" className="text-gray-400 hover:text-primary transition-colors">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                </svg>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-gray-400 hover:text-primary transition-colors"><Facebook className="w-6 h-6" /></a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-gray-400 hover:text-primary transition-colors"><Linkedin className="w-6 h-6" /></a>
              <a href="mailto:support@supernote.ai" aria-label="Email" className="text-gray-400 hover:text-primary transition-colors"><Mail className="w-6 h-6" /></a>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
          <p>&copy; 2026 SuperNote.ai. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
