import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('[Seeder] Missing SUPABASE_URL or SUPABASE_SECRET_KEY in server/.env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const seed = async () => {
  console.log('[Seeder] Seeding Supabase Postgres database...');

  // 1. Core Users
  const coreUsers = [
    { name: 'Placement Officer', email: 'admin@placement.com', role: 'admin' },
    { name: 'TCS Talent Acquisition', email: 'tcs@placement.com', role: 'company' },
    { name: 'Demo Student', email: 'student@placement.com', role: 'student' },
  ];

  for (const u of coreUsers) {
    const { error } = await supabase.from('users').upsert(u, { onConflict: 'email' });
    if (error) throw error;
  }

  const { data: tcsUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', 'tcs@placement.com')
    .single();

  // 2. Companies
  const companies = [
    {
      company_name: 'Tata Consultancy Services',
      description: 'Global leader in IT services, consulting & business solutions.',
      industry: 'Information Technology',
      location: 'Bengaluru / Hybrid',
      website: 'https://www.tcs.com',
      logo_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200&auto=format&fit=crop&q=80',
      contact_person: 'Sunil Rao (Campus Lead)',
      email: 'tcs@placement.com',
      user_id: tcsUser?.id || null,
    },
    {
      company_name: 'Infosys Limited',
      description: 'Next-generation digital services and enterprise cloud consulting.',
      industry: 'IT & Cloud Services',
      location: 'Bengaluru / Pune',
      website: 'https://www.infosys.com',
      logo_url: 'https://images.unsplash.com/photo-1554469384-e58fac16e23a?w=200&auto=format&fit=crop&q=80',
      contact_person: 'Megha Sharma',
      email: 'careers@infosys.com',
    },
    {
      company_name: 'Accenture India',
      description: 'Professional services across digital, cloud, and cybersecurity.',
      industry: 'Management & IT Consulting',
      location: 'Hyderabad / Chennai',
      website: 'https://www.accenture.com',
      logo_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=200&auto=format&fit=crop&q=80',
      contact_person: 'Arun Kumar',
      email: 'recruiting@accenture.com',
    },
    {
      company_name: 'Microsoft India',
      description: 'Empowering organizations with Azure cloud and AI innovations.',
      industry: 'Cloud & Software Engineering',
      location: 'Bengaluru / Hyderabad',
      website: 'https://www.microsoft.com',
      logo_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200&auto=format&fit=crop&q=80',
      contact_person: 'Vikram Joshi',
      email: 'university@microsoft.com',
    },
    {
      company_name: 'Razorpay',
      description: 'Full-stack fintech platform powering digital payments and cloud banking.',
      industry: 'FinTech & Cloud',
      location: 'Bengaluru',
      website: 'https://razorpay.com',
      logo_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=200&auto=format&fit=crop&q=80',
      contact_person: 'Divya Nair',
      email: 'campus@razorpay.com',
    },
  ];

  for (const c of companies) {
    const { error } = await supabase.from('companies').upsert(c, { onConflict: 'company_name' });
    if (error) throw error;
  }

  console.log('[Seeder] Done! Core users and companies are synchronized in Supabase.');
};

seed().catch((err) => {
  console.error('[Seeder Error]', err.message);
  process.exit(1);
});
