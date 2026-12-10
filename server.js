require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const path = require('path');
const pool = require('./src/db');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'development_secret_change_me',
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 4 }
}));
app.use(flash());
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

const authRoutes = require('./src/routes/auth');
const studentRoutes = require('./src/routes/student');
const adminRoutes = require('./src/routes/admin');
const supervisorRoutes = require('./src/routes/supervisor');
app.get('/', async (req, res) => {
  try {
    const [projects] = await pool.query(
      `SELECT p.project_code,p.project_name,p.project_abstract,o.option_name
       FROM projects p JOIN options o ON o.option_code=p.option_code
       WHERE p.status IN ('Approved','Completed') ORDER BY p.created_at DESC LIMIT 8`
    );
    res.render('home', { projects });
  } catch (e) { next(e); }
});
app.use('/', authRoutes);
app.use('/student', studentRoutes);
app.use('/admin', adminRoutes);
app.use('/supervisor', supervisorRoutes);
app.get('/dashboard', (req,res) => {
  if (!req.session.user) return res.redirect('/login');
  const role = req.session.user.role;
  return res.redirect(role === 'student' ? '/student/dashboard' : role === 'admin' ? '/admin/dashboard' : '/supervisor/dashboard');
});
app.use((req,res) => res.status(404).render('error', { title:'Page not found', message:'The page you requested does not exist.' }));
app.use((err,req,res,next) => {
  console.error(err);
  res.status(500).render('error', { title:'Server error', message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong. Please try again.' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`RP FYP Portal running at http://localhost:${port}`));
