
const router = require('express').Router();
const pool = require('../db');
const bcrypt = require('bcryptjs');
const { requireRole } = require('../middleware/auth');

router.use(requireRole('admin'));

// ===============================
// ADMIN DASHBOARD
// ===============================

router.get('/dashboard', async (req, res) => {
    try {
        const [[{ students }]] = await pool.query(
            'SELECT COUNT(*) AS students FROM students'
        );

        const [[{ projects }]] = await pool.query(
            'SELECT COUNT(*) AS projects FROM projects'
        );

        // Get all projects
        const [rows] = await pool.query(`
            SELECT
                p.*,
                s.student_first_name,
                s.student_last_name,
                o.option_name
            FROM projects p
            JOIN students s
                ON s.student_reg_number = p.student_reg_number
            JOIN options o
                ON o.option_code = p.option_code
            ORDER BY p.created_at DESC
        `);

        // Get supervisors from supervisors table
        const [supervisors] = await pool.query(`
            SELECT
                supervisor_email,
                supervisor_first_name,
                supervisor_last_name
            FROM supervisors
            ORDER BY supervisor_first_name ASC
        `);

        res.render('admin/dashboard', {
            students,
            projects,
            rows,
            supervisors
        });

    } catch (error) {
        console.error(error);
        req.flash('error', 'Could not load admin dashboard.');
        res.redirect('/');
    }
});


// ===============================
// UPDATE PROJECT STATUS
// ===============================
router.post('/projects/:id/status', async (req, res) => {
    try {
        const status = req.body.status;

        if (!['Approved', 'Rejected', 'Submitted', 'Completed'].includes(status)) {
            return res.redirect('/admin/dashboard');
        }

        await pool.execute(
            `UPDATE projects
             SET status = ?, feedback = ?
             WHERE project_code = ?`,
            [
                status,
                req.body.feedback || null,
                req.params.id
            ]
        );

        req.flash('success', `Project status changed to ${status}.`);
        res.redirect('/admin/dashboard');

    } catch (error) {
        console.error(error);
        req.flash('error', 'Could not update project status.');
        res.redirect('/admin/dashboard');
    }
});


// ===============================
// ASSIGN SUPERVISOR TO PROJECT
// ===============================
router.post('/projects/:id/assign', async (req, res) => {
    try {
        await pool.execute(
            `UPDATE projects
             SET supervisor_email = ?
             WHERE project_code = ?`,
            [
                req.body.supervisor_email || null,
                req.params.id
            ]
        );

        req.flash('success', 'Supervisor assignment updated.');
        res.redirect('/admin/dashboard');

    } catch (error) {
        console.error(error);
        req.flash('error', 'Could not assign supervisor.');
        res.redirect('/admin/dashboard');
    }
});


// ===============================
// DISPLAY ADD SUPERVISOR FORM
// ===============================
router.get('/supervisors/new', (req, res) => {
    res.render('admin/supervisor-form');
});


// ===============================
// SAVE NEW SUPERVISOR
// ===============================
router.post('/supervisors', async (req, res) => {

    const {
        first_name,
        last_name,
        email,
        phone_number,
        password,
        option_code
    } = req.body;

    const connection = await pool.getConnection();

    try {

        // Validate required fields
        if (
            !first_name ||
            !last_name ||
            !email ||
            !phone_number ||
            !password
        ) {
            req.flash('error', 'Please fill in all required fields.');
            return res.redirect('/admin/supervisors/new');
        }

        // Prepare supervisor information
        const supervisorEmail = email.trim().toLowerCase();
        const firstName = first_name.trim();
        const lastName = last_name.trim();
        const phone = phone_number.trim();
        const fullName = `${firstName} ${lastName}`;

        // Hash password
        const hash = await bcrypt.hash(password, 12);

        // Start database transaction
        await connection.beginTransaction();

        // 1. Save login information in users table
        await connection.execute(
            `INSERT INTO users
            (full_name, email, password_hash, role, option_code)
            VALUES (?, ?, ?, 'supervisor', ?)`,
            [
                fullName,
                supervisorEmail,
                hash,
                option_code || null
            ]
        );

        // 2. Save personal information in supervisors table
        await connection.execute(
            `INSERT INTO supervisors
            (
                supervisor_email,
                supervisor_first_name,
                supervisor_last_name,
                supervisor_phone_number
            )
            VALUES (?, ?, ?, ?)`,
            [
                supervisorEmail,
                firstName,
                lastName,
                phone
            ]
        );

        // Save both records
        await connection.commit();

        req.flash('success', 'Supervisor created and saved successfully.');
        res.redirect('/admin/supervisors');

    } catch (error) {

        await connection.rollback();

        console.error('Supervisor registration error:', error);

        req.flash(
            'error',
            'Could not create supervisor. Email or phone number may already exist.'
        );

        res.redirect('/admin/supervisors/new');

    } finally {
        connection.release();
    }
});


// ===============================
// DISPLAY ALL SUPERVISORS
// ===============================
router.get('/supervisors', async (req, res) => {
    try {

        const [supervisors] = await pool.query(
            `SELECT *
             FROM supervisors
             ORDER BY supervisor_first_name ASC`
        );

        res.render('admin/supervisors', {
            supervisors
        });

    } catch (error) {
        console.error(error);
        req.flash('error', 'Could not load supervisors.');
        res.redirect('/admin/dashboard');
    }
});


// ===============================
// DISPLAY ALL OPTIONS
// ===============================
router.get('/options', async (req, res) => {
    try {
        const [options] = await pool.query(
            'SELECT * FROM options ORDER BY option_name'
        );

        res.render('admin/options', {
            options
        });

    } catch (error) {
        console.error(error);
        req.flash('error', 'Could not load options.');
        res.redirect('/admin/dashboard');
    }
});


// ===============================
// ADD NEW OPTION
// ===============================
router.post('/options', async (req, res) => {
    try {

        await pool.execute(
            `INSERT INTO options (option_code, option_name)
             VALUES (?, ?)`,
            [
                req.body.option_code.trim().toUpperCase(),
                req.body.option_name.trim()
            ]
        );

        req.flash('success', 'Program/option added.');

    } catch (error) {
        console.error(error);
        req.flash('error', 'Could not add option. Check that the code is unique.');
    }

    res.redirect('/admin/options');
});


// EXPORT ROUTER
module.exports = router;
