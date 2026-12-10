const router = require('express').Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');

router.get('/register', async (req,res) => {
  const [options] = await pool.query('SELECT * FROM options ORDER BY option_name');
  res.render('auth/register',{options});
});
router.post('/register', async (req,res) => {
  const {student_reg_number,first_name,last_name,gender,email,phone,option_code,password,confirm_password} = req.body;
  if (!student_reg_number || !first_name || !last_name || !gender || !email || !phone || !option_code || !password) {
    req.flash('error','Please complete all required fields.'); return res.redirect('/register');
  }
  if (password.length < 8) { req.flash('error','Password must contain at least 8 characters.'); return res.redirect('/register'); }
  if (password !== confirm_password) { req.flash('error','Passwords do not match.'); return res.redirect('/register'); }
  try {
    const hash = await bcrypt.hash(password,12);
    await pool.execute(
      `INSERT INTO students(student_reg_number,student_first_name,student_last_name,student_gender,student_email,student_phone_number,password_hash)
       VALUES(?,?,?,?,?,?,?)`,
      [student_reg_number.trim(),first_name.trim(),last_name.trim(),gender,email.trim().toLowerCase(),phone.trim(),hash]
    );
    req.flash('success','Account created. You can now log in with your registration number.');
    res.redirect('/login');
  } catch(e) {
    req.flash('error', e.code === 'ER_DUP_ENTRY' ? 'Registration number, email or phone number already exists.' : 'Could not create account. Check your details.');
    res.redirect('/register');
  }
});
router.get('/login',(req,res)=>res.render('auth/login'));
router.post('/login',async(req,res)=>{
  const {identity,password}=req.body;
  try {
    let rows, user;
    [rows] = await pool.execute('SELECT student_reg_number AS id, student_reg_number AS identity, student_first_name, student_last_name, password_hash FROM students WHERE student_reg_number=? LIMIT 1',[identity]);
    if(rows.length) {
      const s=rows[0];
      if(await bcrypt.compare(password,s.password_hash)) user={id:s.id,identity:s.identity,name:`${s.student_first_name} ${s.student_last_name}`,role:'student'};
    } else {
      [rows]=await pool.execute('SELECT id,email AS identity,full_name AS name,password_hash,role FROM users WHERE email=? LIMIT 1',[identity]);
      if(rows.length && await bcrypt.compare(password,rows[0].password_hash)) user={id:rows[0].id,identity:rows[0].identity,name:rows[0].name,role:rows[0].role};
    }
    if(!user){req.flash('error','Invalid registration number/email or password.');return res.redirect('/login');}
    req.session.user=user; res.redirect('/dashboard');
  } catch(e){console.error(e);req.flash('error','Unable to log in. Please check the database.');res.redirect('/login');}
});
router.post('/logout',(req,res)=>req.session.destroy(()=>res.redirect('/')));
module.exports=router;
