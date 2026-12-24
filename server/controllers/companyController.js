import { deleteFromStorage, ensureSupabase, uploadToStorage } from '../config/supabase.js';
import { mapCompany, mapJob } from '../utils/mappers.js';

/**
 * @desc    Get all companies
 * @route   GET /api/companies
 * @access  Public
 */
export const getAllCompanies = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { search, industry, location } = req.query;

    let query = client.from('companies').select('*').order('created_at', { ascending: false });

    if (search) {
      const safe = search.replace(/[%_,()]/g, '').trim();
      if (safe) {
        query = query.or(
          `company_name.ilike.%${safe}%,description.ilike.%${safe}%,location.ilike.%${safe}%`
        );
      }
    }

    if (industry && industry !== 'ALL') {
      query = query.eq('industry', industry);
    }

    if (location && location !== 'ALL') {
      query = query.ilike('location', `%${location}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.status(200).json({
      success: true,
      count: (data || []).length,
      data: (data || []).map(mapCompany),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single company with its placement drives
 * @route   GET /api/companies/:id
 * @access  Public
 */
export const getCompanyById = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: company, error } = await client
      .from('companies')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    const { data: drives } = await client
      .from('jobs')
      .select('*')
      .eq('company_id', company.id)
      .order('created_at', { ascending: false });

    res.status(200).json({
      success: true,
      data: {
        ...mapCompany(company),
        drives: (drives || []).map(mapJob),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new company
 * @route   POST /api/companies
 * @access  Private (Admin)
 */
export const createCompany = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { companyName, description, industry, location, website, contactPerson, email, logoUrl } =
      req.body;

    let finalLogoUrl = logoUrl || '';
    let finalLogoPath = '';
    if (req.file) {
      const uploaded = await uploadToStorage(req.file, 'company-logos', 'logos');
      finalLogoUrl = uploaded.url;
      finalLogoPath = uploaded.path;
    }

    const { data, error } = await client
      .from('companies')
      .insert({
        company_name: companyName,
        description: description || '',
        industry,
        location,
        website: website || '',
        contact_person: contactPerson || '',
        email: String(email || '').toLowerCase(),
        logo_url: finalLogoUrl,
        logo_path: finalLogoPath,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Company created successfully',
      data: mapCompany(data),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update company
 * @route   PUT /api/companies/:id
 * @access  Private (Admin / Company)
 */
export const updateCompany = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: existing, error: findErr } = await client
      .from('companies')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (findErr) throw findErr;
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    if (req.user.role === 'company' && existing.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this company.' });
    }

    const updatePayload = {};
    const body = req.body;
    if (body.companyName !== undefined) updatePayload.company_name = body.companyName;
    if (body.description !== undefined) updatePayload.description = body.description;
    if (body.industry !== undefined) updatePayload.industry = body.industry;
    if (body.location !== undefined) updatePayload.location = body.location;
    if (body.website !== undefined) updatePayload.website = body.website;
    if (body.contactPerson !== undefined) updatePayload.contact_person = body.contactPerson;
    if (body.email !== undefined) updatePayload.email = String(body.email).toLowerCase();
    if (body.logoUrl !== undefined && !req.file) updatePayload.logo_url = body.logoUrl;

    if (req.file) {
      const uploaded = await uploadToStorage(req.file, 'company-logos', 'logos');
      updatePayload.logo_url = uploaded.url;
      updatePayload.logo_path = uploaded.path;
      if (existing.logo_path) {
        await deleteFromStorage('company-logos', existing.logo_path);
      }
    }

    const { data, error } = await client
      .from('companies')
      .update(updatePayload)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.status(200).json({
      success: true,
      message: 'Company updated successfully',
      data: mapCompany(data),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete company (cascades to jobs & applications)
 * @route   DELETE /api/companies/:id
 * @access  Private (Admin)
 */
export const deleteCompany = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: existing, error: findErr } = await client
      .from('companies')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (findErr) throw findErr;
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    if (existing.logo_path) {
      await deleteFromStorage('company-logos', existing.logo_path);
    }

    const { error } = await client.from('companies').delete().eq('id', existing.id);
    if (error) throw error;

    res.status(200).json({
      success: true,
      message: 'Company and associated placement drives deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
