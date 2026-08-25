import React, { useState, useEffect } from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Plus, Minus, ArrowRight } from 'lucide-react';
import SmartImage from '../components/UI/SmartImage';
import { DynamicPageSkeleton } from '../components/UI/PageSkeleton';

// FAQ Item Component with Animation
const FAQItem = ({ faq, index }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="mb-4"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between p-6 rounded-2xl text-left transition-all duration-300 ${
          isOpen ? 'bg-primary text-white shadow-lg' : 'bg-white text-slate-800 hover:shadow-md'
        }`}
      >
        <span className="font-semibold text-lg"><span dangerouslySetInnerHTML={{ __html: faq.question }}></span ></span>
        {isOpen ? <Minus className="w-5 h-5 flex-shrink-0" /> : <Plus className="w-5 h-5 flex-shrink-0 text-primary" />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 bg-white/50 backdrop-blur-sm rounded-b-2xl mt-1 text-slate-600 leading-relaxed border border-white"><span dangerouslySetInnerHTML={{ __html: faq.answer }}></span ></div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function DynamicPage() {
  const location = useLocation();
  const slug = location.pathname;
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/pages.php?slug=${slug}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && data.data.status === 'published') {
          const pageData = data.data;
          try {
            pageData.blocks = JSON.parse(pageData.blocks_json);
          } catch(e) {
            pageData.blocks = [];
          }
          setPage(pageData);
          setError(false);
          document.title = `${(pageData.title || '').replace(/<[^>]*>?/gm, '')} | JKKM Pharmacy`;
        } else {
          setError(true);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(true);
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return <DynamicPageSkeleton />;
  }

  if (error || !page) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="pb-20 min-h-[70vh] relative bg-slate-50 font-sans text-slate-800 selection:bg-primary/20 -mt-24 pt-24">
      {page.blocks.map((block, index) => {
          
          if (block.type === 'hero') {
            return (
              <motion.section 
                key={block.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="relative py-24 md:py-32 bg-white/40 backdrop-blur-md border-b border-white mb-12"
              >
                <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
                  <h1 className="text-4xl md:text-6xl font-extrabold text-dark tracking-tight mb-6 font-poppins drop-shadow-sm"><span dangerouslySetInnerHTML={{ __html: block.data.title }}></span ></h1>
                  <p className="text-lg md:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed"><span dangerouslySetInnerHTML={{ __html: block.data.subtitle }}></span ></p>
                </div>
              </motion.section>
            );
          }

          if (block.type === 'text') {
            return (
              <section key={block.id} className="py-12 relative z-10">
                <div className="max-w-4xl mx-auto px-6">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-white/70 backdrop-blur-lg rounded-3xl p-8 md:p-12 shadow-xl shadow-slate-200/50 border border-white"
                  >
                    {block.data.heading && (
                      <h2 className="text-3xl font-bold text-dark mb-6 font-poppins relative inline-block"><span dangerouslySetInnerHTML={{ __html: block.data.heading }}></span ><div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-primary rounded-full"></div>
                      </h2>
                    )}
                    {block.data.content && (
                      <div className="prose prose-lg prose-slate max-w-none mt-6">
                        {block.data.content.split('\n').map((paragraph, i) => (
                          <p key={i} className="mb-4 text-slate-600 leading-relaxed"><span dangerouslySetInnerHTML={{ __html: paragraph }}></span ></p>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </div>
              </section>
            );
          }

          if (block.type === 'image') {
            return (
              <section key={block.id} className="py-12 relative z-10">
                <div className="max-w-5xl mx-auto px-6">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="rounded-3xl overflow-hidden shadow-2xl shadow-slate-300/50 border-4 border-white bg-slate-50"
                  >
                    {block.data.url && (
                      <SmartImage 
                        src={block.data.url} 
                        alt={block.data.alt || 'Page Image'} 
                        aspectRatio="16/9"
                        containerClassName="w-full h-full"
                        className="hover:scale-105 transition-transform duration-700"
                      />
                    )}
                  </motion.div>
                </div>
              </section>
            );
          }

          if (block.type === 'split') {
            const isLeft = block.data.imagePosition === 'left';
            return (
              <section key={block.id} className="py-16 md:py-24 relative z-10 overflow-hidden">
                <div className="max-w-7xl mx-auto px-6">
                  <div className={`flex flex-col md:flex-row items-center gap-12 lg:gap-20 ${isLeft ? '' : 'md:flex-row-reverse'}`}>
                    <motion.div 
                      initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="flex-1 w-full"
                    >
                      <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full transform -skew-y-12"></div>
                        <SmartImage 
                          src={block.data.imageUrl} 
                          alt="Split content" 
                          aspectRatio="3/2"
                          containerClassName="relative rounded-3xl shadow-2xl border-4 border-white z-10 w-full"
                          className="hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      initial={{ opacity: 0, x: isLeft ? 30 : -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="flex-1"
                    >
                      <h2 className="text-3xl md:text-4xl font-bold text-dark mb-6 font-poppins"><span dangerouslySetInnerHTML={{ __html: block.data.heading }}></span ></h2>
                      <div className="text-lg text-slate-600 leading-relaxed space-y-4">
                        {block.data.content?.split('\n').map((p, i) => (
                          <p key={i}><span dangerouslySetInnerHTML={{ __html: p }}></span ></p>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'grid') {
            return (
              <section key={block.id} className="py-20 relative z-10 bg-white/40 backdrop-blur-md my-12 border-y border-white">
                <div className="max-w-7xl mx-auto px-6">
                  <div className="text-center mb-16">
                    <motion.h2 
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className="text-3xl md:text-5xl font-bold text-dark font-poppins"
                    ><span dangerouslySetInnerHTML={{ __html: block.data.heading }}></span ></motion.h2>
                    <div className="w-24 h-1.5 bg-primary mx-auto mt-6 rounded-full"></div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {block.data.cards?.map((card, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-transform duration-300 border border-slate-100 group"
                      >
                        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                           <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-dark mb-4 font-poppins"><span dangerouslySetInnerHTML={{ __html: card.title }}></span ></h3>
                        <p className="text-slate-600 leading-relaxed"><span dangerouslySetInnerHTML={{ __html: card.description }}></span ></p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'stats') {
            return (
              <section key={block.id} className="py-16 relative z-10">
                <div className="max-w-7xl mx-auto px-6">
                  <div className="bg-gradient-to-r from-primary to-secondary rounded-3xl p-1 shadow-2xl">
                    <div className="bg-white/95 backdrop-blur-xl rounded-[23px] p-8 md:p-12">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {block.data.stats?.map((stat, i) => (
                          <motion.div 
                            key={i}
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="text-center"
                          >
                            <div className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mb-2 font-poppins"><span dangerouslySetInnerHTML={{ __html: stat.number }}></span ></div>
                            <div className="text-sm md:text-base font-bold text-slate-500 uppercase tracking-wider"><span dangerouslySetInnerHTML={{ __html: stat.label }}></span ></div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'faq') {
            return (
              <section key={block.id} className="py-20 relative z-10">
                <div className="max-w-4xl mx-auto px-6">
                  <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-3xl md:text-4xl font-bold text-center text-dark mb-12 font-poppins"
                  ><span dangerouslySetInnerHTML={{ __html: block.data.heading }}></span ></motion.h2>
                  
                  <div className="space-y-4">
                    {block.data.faqs?.map((faq, i) => (
                      <FAQItem key={i} faq={faq} index={i} />
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'cta') {
            return (
              <section key={block.id} className="py-24 relative z-10">
                <div className="max-w-5xl mx-auto px-6">
                  <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="relative rounded-3xl overflow-hidden shadow-2xl"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-primary bg-size-200 animate-gradient"></div>
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="relative p-12 md:p-20 text-center text-white z-10">
                      <h2 className="text-3xl md:text-5xl font-bold mb-8 font-poppins leading-tight max-w-3xl mx-auto"><span dangerouslySetInnerHTML={{ __html: block.data.heading }}></span ></h2>
                      {block.data.buttonText && (
                        <Link 
                          to={block.data.buttonLink || '#'} 
                          className="inline-flex items-center gap-2 bg-white text-primary px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-50 hover:scale-105 transition-all shadow-xl"
                        ><span dangerouslySetInnerHTML={{ __html: block.data.buttonText }}></span ><ArrowRight className="w-5 h-5" />
                        </Link>
                      )}
                    </div>
                  </motion.div>
                </div>
              </section>
            );
          }

          return null;
        })}
      </div>
  );
}
