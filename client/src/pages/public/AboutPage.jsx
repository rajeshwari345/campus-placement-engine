import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { Cloud, Database, Server, ShieldCheck, Zap } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-widest bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
            Cloud Computing Architecture
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4">
            Supabase + Clerk System Architecture
          </h1>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            How PlacementCloud combines managed PostgreSQL, private object storage, and modern identity management into one cohesive cloud application.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm mb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Server className="w-5 h-5 text-brand-600" /> End-to-End Cloud Topology
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100">
              <span className="text-xs font-mono font-bold text-indigo-700 uppercase">Tier 1: Frontend</span>
              <h3 className="font-bold text-slate-900 mt-1">React + Vite + Clerk</h3>
              <p className="text-xs text-slate-600 mt-2">
                Single Page App with Clerk session management and JWT injection, deployable on <strong>Vercel Edge</strong>.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-sky-50/60 border border-sky-100">
              <span className="text-xs font-mono font-bold text-sky-700 uppercase">Tier 2: API Layer</span>
              <h3 className="font-bold text-slate-900 mt-1">Express + @clerk/express</h3>
              <p className="text-xs text-slate-600 mt-2">
                Verifies Clerk JWTs, enforces RBAC roles from Postgres, and runs the <strong>Automatic Eligibility Engine</strong>.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100">
              <span className="text-xs font-mono font-bold text-emerald-700 uppercase">Tier 3: Database</span>
              <h3 className="font-bold text-slate-900 mt-1">Supabase Postgres 17</h3>
              <p className="text-xs text-slate-600 mt-2">
                7 relational tables with FK cascades, CHECK constraints, unique indexes, triggers, and strict RLS policies.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-purple-50/60 border border-purple-100">
              <span className="text-xs font-mono font-bold text-purple-700 uppercase">Tier 4: Storage</span>
              <h3 className="font-bold text-slate-900 mt-1">Supabase Storage</h3>
              <p className="text-xs text-slate-600 mt-2">
                Private <code className="bg-white px-1 rounded">resumes</code> bucket (signed URLs) and public{' '}
                <code className="bg-white px-1 rounded">company-logos</code> bucket.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">1. Relational Integrity & RLS</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every table enforces CHECK constraints (CGPA 0–10, percentages 0–100, backlogs ≥ 0), unique application constraints, foreign key cascades, and optimized Row-Level Security policies matching Clerk JWT <code className="bg-slate-100 px-1 rounded">sub</code> claims.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                <Cloud className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">2. Secure Binary Storage</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Resumes are uploaded via Multer memory buffers directly into a private Supabase Storage bucket (<code className="bg-slate-100 px-1 rounded">resumes</code>) and accessed only through short-lived signed URLs, keeping student documents protected from public scraping.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">3. Zero Secret Exposure</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              The browser only holds the Clerk publishable key and Supabase publishable key. Privileged database writes and storage signing stay strictly inside the Express backend using <code className="bg-slate-100 px-1 rounded">SUPABASE_SECRET_KEY</code> and <code className="bg-slate-100 px-1 rounded">CLERK_SECRET_KEY</code>.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">4. Stateless Horizontal Scale</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Clerk session JWT verification requires zero in-memory session stores on Express, so the API scales cleanly across cloud container instances while Supabase handles database pooling and storage replication.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AboutPage;
