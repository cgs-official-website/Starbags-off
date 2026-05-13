import React from "react";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-20">
          <h1 className="text-5xl md:text-7xl font-black text-gray-900 dark:text-white tracking-tighter mb-6">Get in <span className="text-primary-600">Touch</span></h1>
          <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-[0.3em] text-sm">Our Artisan Concierge is here to help</p>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 md:p-14 border border-gray-100 dark:border-gray-800 shadow-2xl relative overflow-hidden group transition-colors duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 dark:bg-primary-900/20 rounded-bl-full opacity-50 group-hover:scale-150 transition-transform duration-700"></div>
          
          <form className="space-y-8 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">First Name</label>
                <input type="text" placeholder="John" className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl px-6 py-4 text-sm font-bold text-gray-900 dark:text-white focus:bg-white dark:focus:bg-gray-950 focus:border-primary-500 transition-all outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Last Name</label>
                <input type="text" placeholder="Doe" className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl px-6 py-4 text-sm font-bold text-gray-900 dark:text-white focus:bg-white dark:focus:bg-gray-950 focus:border-primary-500 transition-all outline-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Email Address</label>
              <input type="email" placeholder="john@example.com" className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl px-6 py-4 text-sm font-bold text-gray-900 dark:text-white focus:bg-white dark:focus:bg-gray-950 focus:border-primary-500 transition-all outline-none" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Your Message</label>
              <textarea placeholder="Tell us about your custom leather needs..." rows={6} className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl px-6 py-4 text-sm font-bold text-gray-900 dark:text-white focus:bg-white dark:focus:bg-gray-950 focus:border-primary-500 transition-all outline-none resize-none" />
            </div>

            <button className="w-full bg-primary-600 text-white py-6 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-primary-700 transition-all shadow-lavender active:scale-95">
              Send Message
            </button>
          </form>
        </div>

        {/* Info Column */}
        <div className="flex flex-col justify-center space-y-12">
          <div className="space-y-10">
            <div className="flex gap-8 group">
              <div className="w-16 h-16 bg-primary-50 dark:bg-primary-900/30 rounded-3xl flex items-center justify-center text-primary-600 shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
              <div>
                <h4 className="text-[10px] font-black text-primary-600 uppercase tracking-[0.3em] mb-3">Headquarters</h4>
                <p className="text-2xl font-black text-gray-900 dark:text-white leading-tight">Perundurai, Erode<br/>Tamilnadu, India</p>
              </div>
            </div>

            <div className="flex gap-8 group">
              <div className="w-16 h-16 bg-primary-50 dark:bg-primary-900/30 rounded-3xl flex items-center justify-center text-primary-600 shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              </div>
              <div>
                <h4 className="text-[10px] font-black text-primary-600 uppercase tracking-[0.3em] mb-3">Phone Support</h4>
                <p className="text-2xl font-black text-gray-900 dark:text-white">+91 91508 86338</p>
                <p className="text-gray-400 dark:text-gray-500 text-xs font-bold mt-1 uppercase tracking-widest">Mon - Sat: 10AM - 7PM</p>
              </div>
            </div>

            <div className="flex gap-8 group">
              <div className="w-16 h-16 bg-primary-50 dark:bg-primary-900/30 rounded-3xl flex items-center justify-center text-primary-600 shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              </div>
              <div>
                <h4 className="text-[10px] font-black text-primary-600 uppercase tracking-[0.3em] mb-3">Email Us</h4>
                <p className="text-2xl font-black text-gray-900 dark:text-white">info@starbags.com</p>
                <p className="text-gray-400 dark:text-gray-500 text-xs font-bold mt-1 uppercase tracking-widest">Typical response: 4 hours</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
