import { ensureSupabase } from '../config/supabase.js';

/**
 * @desc    Get system-wide overview analytics from Supabase Postgres
 * @route   GET /api/reports/overview
 * @access  Private (Admin)
 */
export const getOverviewStats = async (req, res, next) => {
  try {
    const client = ensureSupabase();

    const [
      { data: students, error: sErr },
      { data: companies, error: cErr },
      { data: jobs, error: jErr },
      { data: applications, error: aErr },
    ] = await Promise.all([
      client.from('students').select('branch, cgpa, placement_status'),
      client.from('companies').select('id, company_name, industry, location'),
      client.from('jobs').select('id, company_id, package_value, status'),
      client.from('applications').select('company_id, status'),
    ]);

    if (sErr) throw sErr;
    if (cErr) throw cErr;
    if (jErr) throw jErr;
    if (aErr) throw aErr;

    const studentList = students || [];
    const companyList = companies || [];
    const jobList = jobs || [];
    const appList = applications || [];

    const totalStudents = studentList.length;
    const totalCompanies = companyList.length;
    const totalDrives = jobList.length;
    const activeDrives = jobList.filter((j) => j.status === 'Open').length;
    const totalApplications = appList.length;
    const shortlistedCount = appList.filter((a) => a.status === 'Shortlisted').length;
    const placedStudents = studentList.filter((s) => s.placement_status === 'Placed').length;
    const placementRate =
      totalStudents > 0 ? Number(((placedStudents / totalStudents) * 100).toFixed(1)) : 0;

    // 1. Branch-wise stats
    const branches = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'EEE'];
    const branchStats = branches.map((branch) => {
      const bStudents = studentList.filter((s) => s.branch === branch);
      const total = bStudents.length;
      const placed = bStudents.filter((s) => s.placement_status === 'Placed').length;
      return {
        branch,
        total,
        placed,
        unplaced: total - placed,
        placementRate: total > 0 ? Math.round((placed / total) * 100) : 0,
      };
    });

    // 2. Company-wise applicants & selections
    const companyStats = companyList.slice(0, 10).map((comp) => {
      const cApps = appList.filter((a) => a.company_id === comp.id);
      return {
        company: comp.company_name.length > 16 ? comp.company_name.split(' ')[0] : comp.company_name,
        fullName: comp.company_name,
        applicants: cApps.length,
        shortlisted: cApps.filter((a) => a.status === 'Shortlisted').length,
        selected: cApps.filter((a) => a.status === 'Selected').length,
      };
    });

    // 3. Application Status Distribution
    const statusMap = {};
    for (const app of appList) {
      statusMap[app.status] = (statusMap[app.status] || 0) + 1;
    }
    const statusDistribution = Object.entries(statusMap).map(([status, count]) => ({
      status,
      count,
    }));

    // 4. CTC Package Distribution
    const packageRanges = {
      '< 5 LPA': 0,
      '5 - 8 LPA': 0,
      '8 - 12 LPA': 0,
      '> 12 LPA': 0,
    };
    for (const job of jobList.filter((j) => j.status === 'Open')) {
      const val = Number(job.package_value) || 0;
      if (val < 5) packageRanges['< 5 LPA']++;
      else if (val <= 8) packageRanges['5 - 8 LPA']++;
      else if (val <= 12) packageRanges['8 - 12 LPA']++;
      else packageRanges['> 12 LPA']++;
    }
    const packageDistribution = Object.entries(packageRanges).map(([range, count]) => ({
      range,
      count,
    }));

    res.status(200).json({
      success: true,
      data: {
        totals: {
          totalStudents,
          totalCompanies,
          activeDrives,
          totalDrives,
          totalApplications,
          shortlistedCount,
          placedStudents,
          placementRate,
        },
        branchStats,
        companyStats,
        statusDistribution,
        packageDistribution,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed branch placement report
 * @route   GET /api/reports/branch
 * @access  Private (Admin)
 */
export const getBranchReport = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: students, error } = await client
      .from('students')
      .select('branch, cgpa, placement_status');

    if (error) throw error;

    const branches = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'EEE'];
    const report = branches.map((branch) => {
      const list = (students || []).filter((s) => s.branch === branch);
      const total = list.length;
      const placed = list.filter((s) => s.placement_status === 'Placed').length;
      const avgCGPA =
        total > 0 ? Number((list.reduce((acc, s) => acc + Number(s.cgpa), 0) / total).toFixed(2)) : 0;
      const rate = total > 0 ? Number(((placed / total) * 100).toFixed(1)) : 0;

      return {
        branch,
        totalStudents: total,
        placedStudents: placed,
        unplacedStudents: total - placed,
        avgCGPA,
        placementPercentage: rate,
      };
    });

    res.status(200).json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed company placement report
 * @route   GET /api/reports/company
 * @access  Private (Admin)
 */
export const getCompanyReport = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const [{ data: companies, error: cErr }, { data: jobs, error: jErr }, { data: apps, error: aErr }] =
      await Promise.all([
        client.from('companies').select('*').order('company_name', { ascending: true }),
        client.from('jobs').select('company_id, package_value'),
        client.from('applications').select('company_id, status'),
      ]);

    if (cErr) throw cErr;
    if (jErr) throw jErr;
    if (aErr) throw aErr;

    const report = (companies || []).map((comp) => {
      const cJobs = (jobs || []).filter((j) => j.company_id === comp.id);
      const cApps = (apps || []).filter((a) => a.company_id === comp.id);
      const highest = cJobs.reduce((max, j) => Math.max(max, Number(j.package_value) || 0), 0);

      return {
        companyId: comp.id,
        companyName: comp.company_name,
        industry: comp.industry,
        location: comp.location,
        drivesCount: cJobs.length,
        totalApplicants: cApps.length,
        shortlisted: cApps.filter((a) => a.status === 'Shortlisted').length,
        selected: cApps.filter((a) => a.status === 'Selected').length,
        highestPackage: highest > 0 ? `₹${highest} LPA` : 'N/A',
      };
    });

    res.status(200).json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export placement report as CSV
 * @route   GET /api/reports/export-csv
 * @access  Private (Admin)
 */
export const exportReportCSV = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: students, error } = await client
      .from('students')
      .select('*')
      .order('branch', { ascending: true })
      .order('name', { ascending: true });

    if (error) throw error;

    const headers = [
      'Student ID',
      'Name',
      'Email',
      'Branch',
      'Semester',
      'CGPA',
      '10th %',
      '12th %',
      'Backlogs',
      'Placement Status',
    ];

    const rows = (students || []).map((s) => [
      `"${s.student_id}"`,
      `"${s.name}"`,
      `"${s.email}"`,
      `"${s.branch}"`,
      s.semester,
      s.cgpa,
      s.tenth_percentage,
      s.twelfth_percentage,
      s.backlogs,
      `"${s.placement_status}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="placement_report.csv"');
    res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};
