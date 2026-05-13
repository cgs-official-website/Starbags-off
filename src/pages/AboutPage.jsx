import React from "react";

export default function AboutPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-32 bg-gray-950 text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1548033511-42fa10419bb5?q=80&w=2000')] bg-cover bg-center opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 animate-slide-up">The <span className="text-primary-500">Craft</span></h1>
          <p className="max-w-2xl mx-auto text-gray-400 font-bold text-lg md:text-xl leading-relaxed uppercase tracking-widest">
            Starbags is more than a brand. It is a commitment to artisanal heritage and timeless quality.
          </p>
        </div>
      </section>

      {/* Heritage Section */}
      <section className="py-24 bg-white dark:bg-gray-950 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-10">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-none">
              Born in the heart of <span className="text-primary-600">Tamilnadu</span>.
            </h2>
            <div className="space-y-6 text-gray-600 dark:text-gray-400 font-medium leading-loose text-lg">
              <p>
                From our studio in <span className="text-gray-900 dark:text-white font-black">Perundurai, Erode</span>, we breathe life into the finest full-grain leathers. Our journey began with a simple mission: to preserve the dying art of hand-stitched leather goods while catering to the modern professional.
              </p>
              <p>
                Every Starbags piece is a testament to patience. We don't believe in mass production. We believe in the slow, deliberate movement of the needle, the rich scent of vegetable-tanned hides, and the enduring beauty of a patina that tells your unique story.
              </p>
            </div>
            <div className="flex gap-12 pt-6">
              <div>
                <p className="text-4xl font-black text-gray-900 dark:text-white mb-2">25+</p>
                <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest">Years of Craft</p>
              </div>
              <div>
                <p className="text-4xl font-black text-gray-900 dark:text-white mb-2">10k+</p>
                <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest">Global Clients</p>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 bg-primary-100 dark:bg-primary-900/20 rounded-[4rem] -rotate-3 transition-colors"></div>
            <img 
              src="https://images.unsplash.com/photo-1590739225287-bd31519780c3?q=80&w=1000" 
              alt="Artisan at work" 
              className="relative rounded-[3rem] shadow-2xl z-10 w-full h-[600px] object-cover"
            />
          </div>
        </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
          <h3 className="text-[10px] font-black text-primary-600 uppercase tracking-[0.5em] mb-4">Our DNA</h3>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">The Artisan Pillars</h2>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
           {[
             { title: "Pure Hides", desc: "We source only premium full-grain leathers that age beautifully over time.", icon: "💎" },
             { title: "Zero Waste", desc: "Our artisan process is designed to respect the material and minimize environmental impact.", icon: "🌿" },
             { title: "Lifetime Bond", desc: "Every stitch is reinforced. We build bags that are meant to be passed down.", icon: "🤝" }
           ].map((val, i) => (
             <div key={i} className="bg-white dark:bg-gray-950 p-10 rounded-[3rem] shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all hover:-translate-y-2">
                <div className="text-5xl mb-8">{val.icon}</div>
                <h4 className="text-xl font-black text-gray-900 dark:text-white mb-4">{val.title}</h4>
                <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">{val.desc}</p>
             </div>
           ))}
        </div>
      </section>
    </div>
  );
}
