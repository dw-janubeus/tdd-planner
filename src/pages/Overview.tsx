import React from 'react';
import { usePlanStore } from '../store/usePlanStore';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers, Zap } from 'lucide-react';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

export const Overview = () => {
  const plan = usePlanStore((state) => state.plan);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="space-y-4">
        <div className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-800">
          Project Overview
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          {plan.title}
        </h1>
        <div className="markdown-body text-xl text-slate-600 max-w-3xl leading-relaxed">
          <MarkdownRenderer content={plan.overview} />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
            <Layers className="h-6 w-6 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">Modular Architecture</h3>
          <p className="mt-2 text-slate-600 text-sm">
            Built on OOP principles and Unity's Component system to ensure scalable and maintainable code.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-12 w-12 rounded-lg bg-emerald-100 flex items-center justify-center mb-4">
            <Zap className="h-6 w-6 text-emerald-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">Dynamic Combat</h3>
          <p className="mt-2 text-slate-600 text-sm">
            Data-driven weapon behaviors and state-machine driven AI for engaging arena encounters.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center mb-4">
            <CheckCircle2 className="h-6 w-6 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">Phased Roadmap</h3>
          <p className="mt-2 text-slate-600 text-sm">
            Clear, actionable sprints from dummy sandbox to full arsenal implementation.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Project Components</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plan.sections.map((section) => (
            <Link 
              key={section.id} 
              to={`/section/${section.id}`}
              className="group relative rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-indigo-300 flex flex-col"
            >
              <h3 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {section.title}
              </h3>
              <div className="mt-2 text-sm text-slate-500 line-clamp-2 flex-1">
                {section.content}
              </div>
              <div className="mt-4 flex items-center text-sm font-medium text-indigo-600">
                View Details <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
