import React from 'react';

export const PricingPage = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div className="text-center mb-16">
      <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Simple, transparent pricing</h2>
      <p className="mt-4 text-xl text-slate-500">Choose the plan that's right for you</p>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Free Plan */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col">
        <h3 className="text-xl font-semibold text-slate-900">Free</h3>
        <p className="text-slate-500 mt-2">For occasional use</p>
        <div className="mt-4 flex items-baseline">
          <span className="text-4xl font-bold text-slate-900">$0</span>
          <span className="ml-1 text-slate-500">/mo</span>
        </div>
        <ul className="mt-6 space-y-4 flex-1">
          {['Basic PDF Tools', '2 Conversions per day', 'Standard Quality', 'Ad-supported'].map((feat) => (
            <li key={feat} className="flex items-center text-slate-600">
              <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              {feat}
            </li>
          ))}
        </ul>
        <button className="mt-8 block w-full bg-slate-100 text-slate-800 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors">
          Get Started
        </button>
      </div>

      {/* Pro Plan */}
      <div className="bg-slate-900 rounded-2xl shadow-xl p-8 flex flex-col transform md:-translate-y-4 relative">
        <div className="absolute top-0 right-0 -mt-3 -mr-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-sm">Popular</div>
        <h3 className="text-xl font-semibold text-white">Pro</h3>
        <p className="text-slate-400 mt-2">For power users</p>
        <div className="mt-4 flex items-baseline">
          <span className="text-4xl font-bold text-white">$9</span>
          <span className="ml-1 text-slate-400">/mo</span>
        </div>
        <ul className="mt-6 space-y-4 flex-1">
          {['Unlimited Conversions', 'Optical Character Recognition (OCR)', 'Edit Text & Images', 'AI Chat Analysis', 'No Ads'].map((feat) => (
            <li key={feat} className="flex items-center text-slate-300">
              <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              {feat}
            </li>
          ))}
        </ul>
        <button className="mt-8 block w-full bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-red-900/20">
          Start Free Trial
        </button>
      </div>

      {/* Business Plan */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col">
        <h3 className="text-xl font-semibold text-slate-900">Business</h3>
        <p className="text-slate-500 mt-2">For teams & API</p>
        <div className="mt-4 flex items-baseline">
          <span className="text-4xl font-bold text-slate-900">$29</span>
          <span className="ml-1 text-slate-500">/mo</span>
        </div>
        <ul className="mt-6 space-y-4 flex-1">
          {['Everything in Pro', 'Team Management', 'API Access', 'Priority Support', 'SSO Integration'].map((feat) => (
            <li key={feat} className="flex items-center text-slate-600">
              <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              {feat}
            </li>
          ))}
        </ul>
        <button className="mt-8 block w-full bg-slate-100 text-slate-800 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors">
          Contact Sales
        </button>
      </div>
    </div>
  </div>
);

export const BusinessPage = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-slate-900 rounded-3xl overflow-hidden shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-2">
                <div className="p-12 lg:p-16 flex flex-col justify-center">
                    <h2 className="text-3xl font-bold text-white sm:text-4xl mb-6">
                        Enterprise-Grade PDF Solutions
                    </h2>
                    <p className="text-lg text-slate-300 mb-8 leading-relaxed">
                        Automate your document workflows securely. PDF Hive offers a powerful API and dedicated infrastructure for businesses handling sensitive data at scale.
                    </p>
                    <div className="space-y-4">
                        <div className="flex items-center text-white">
                            <div className="bg-red-600/20 p-2 rounded-lg mr-4 text-red-500">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                            </div>
                            <span className="font-medium">SOC2 Compliant Security</span>
                        </div>
                        <div className="flex items-center text-white">
                            <div className="bg-red-600/20 p-2 rounded-lg mr-4 text-red-500">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            </div>
                            <span className="font-medium">99.99% Uptime SLA</span>
                        </div>
                    </div>
                    <button className="mt-10 bg-red-600 text-white font-bold py-4 px-8 rounded-xl hover:bg-red-700 transition-colors w-fit">
                        Schedule a Demo
                    </button>
                </div>
                <div className="bg-slate-800 p-12 lg:p-16 flex items-center justify-center">
                    <div className="w-full max-w-sm">
                        <form className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Work Email</label>
                                <input type="email" className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500" placeholder="you@company.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Company Name</label>
                                <input type="text" className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500" placeholder="Acme Inc." />
                            </div>
                            <button type="button" className="w-full bg-white text-slate-900 font-bold py-3 rounded-lg hover:bg-slate-100 transition-colors mt-2">
                                Get API Key
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
);