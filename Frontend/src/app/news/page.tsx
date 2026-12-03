'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Calendar, ArrowRight, ArrowLeft } from 'lucide-react';
import { NEWS_ARTICLES } from '../../data/news';
import { siteContentStore, NewsPageContent } from '../../services/siteContentStore';

function ArticleQuerySync({ onSelectArticle }: { onSelectArticle: (id: string | null) => void }) {
  const searchParams = useSearchParams();
  const articleParam = searchParams.get('article');
  useEffect(() => {
    onSelectArticle(articleParam ? articleParam.trim() : null);
  }, [articleParam, onSelectArticle]);
  return null;
}

export default function NewsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [newsContent, setNewsContent] = useState<NewsPageContent>(() => {
    return (
      siteContentStore.getSiteContent().newsPage || {
        badge: 'Newsroom & Events',
        heroTitle: 'Latest News & Announcements',
        heroDesc:
          'Stay up to date with product launches, manufacturing milestones, academic research papers, and corporate achievements.',
        categories: ['Events', 'Corporate', 'Achievements'],
        articles: NEWS_ARTICLES,
      }
    );
  });

  useEffect(() => {
    const unsub = siteContentStore.subscribe((sc) => {
      if (sc.newsPage) {
        setNewsContent(sc.newsPage);
      }
    });
    return () => unsub();
  }, []);

  const categories = ['All', ...(newsContent.categories || [])];
  const articles = newsContent.articles || [];
  const filteredArticles =
    selectedCategory === 'All'
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  const activeArticle = selectedArticleId
    ? articles.find((a) => a.id === selectedArticleId) || null
    : null;

  if (activeArticle) {
    return (
      <div className="bg-white text-[#333333] pt-20 min-h-screen">
        <Suspense fallback={null}>
          <ArticleQuerySync onSelectArticle={setSelectedArticleId} />
        </Suspense>
        <section className="py-16 bg-gradient-to-b from-gray-50 to-white border-b border-gray-100">
          <div className="site-container max-w-4xl space-y-5">
            <Link
              href="/news"
              className="inline-flex items-center space-x-2 text-xs font-semibold text-gray-500 hover:text-brand-blue transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to News Center</span>
            </Link>
            <div className="flex items-center space-x-3 text-xs text-gray-500 pt-2">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-500">
                {activeArticle.category}
              </span>
              <span className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{activeArticle.date}</span>
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
              {activeArticle.title}
            </h1>
            <p className="text-base sm:text-lg text-gray-600 font-light leading-relaxed">
              {activeArticle.summary}
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="site-container max-w-4xl space-y-10">
            <div className="relative h-72 sm:h-[420px] w-full rounded-3xl overflow-hidden bg-gray-100 border border-gray-200">
              <Image
                src={activeArticle.img || '/images/hutark-mark.png'}
                alt={activeArticle.title}
                fill
                className="object-cover"
              />
            </div>

            <div className="space-y-8">
              {(activeArticle.content || []).map((sec, sIdx) => (
                <div key={sIdx} className="space-y-3">
                  <h2 className="text-2xl font-bold text-gray-900">{sec.sectionHeading}</h2>
                  {(sec.body || []).map((para, pIdx) => (
                    <p key={pIdx} className="text-base text-gray-700 leading-relaxed font-light">
                      {para}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-white text-[#333333] pt-20 min-h-screen">
      <Suspense fallback={null}>
        <ArticleQuerySync onSelectArticle={setSelectedArticleId} />
      </Suspense>

      {/* HERO BANNER */}
      <section className="py-20 bg-gradient-to-b from-gray-50 via-white to-white border-b border-gray-100">
        <div className="site-container max-w-4xl text-center space-y-4">
          <span className="block text-xs font-bold uppercase tracking-widest text-gray-500">
            {newsContent.badge || 'Newsroom & Events'}
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight">
            {newsContent.heroTitle || 'Latest News & Announcements'}
          </h1>
          <p className="text-base sm:text-lg text-gray-600 font-light max-w-2xl mx-auto">
            {newsContent.heroDesc}
          </p>
        </div>
      </section>

      {/* CATEGORY FILTER TABS */}
      <section className="sticky top-20 z-20 bg-white/95 backdrop-blur-md border-b border-gray-200 py-4 shadow-sm">
        <div className="site-container flex items-center justify-center flex-wrap gap-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-brand-blue text-white shadow-md shadow-blue-500/20'
                  : 'bg-gray-100 text-gray-600 hover:text-gray-900 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* NEWS GRID */}
      <section className="py-20 bg-[#fbfbfb]">
        <div className="site-container">
          {filteredArticles.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-gray-200 p-8">
              <p className="text-sm text-gray-500">No news articles in this category yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredArticles.map((article) => {
                const isBuiltIn = NEWS_ARTICLES.some((a) => a.id === article.id);
                const href = isBuiltIn
                  ? `/news/${article.id}`
                  : `/news?article=${encodeURIComponent(article.id)}`;
                return (
                  <Link
                    key={article.id}
                    href={href}
                    className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-gray-200 hover:border-blue-300 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="relative h-60 w-full bg-gray-100 overflow-hidden">
                      <Image
                        src={article.img || '/images/hutark-mark.png'}
                        alt={article.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider bg-white/90 text-gray-900 px-3 py-1 rounded-full shadow-sm">
                          {article.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-8 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2 text-xs text-gray-400">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{article.date}</span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-brand-blue transition-colors line-clamp-2">
                          {article.title}
                        </h3>
                        <p className="text-sm text-gray-600 font-light line-clamp-3 leading-relaxed">
                          {article.summary}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-brand-blue group-hover:translate-x-1 transition-transform">
                        <span>Read Full Story</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
