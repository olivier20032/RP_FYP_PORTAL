const router=require('express').Router();
const pool=require('../db');
const {requireRole}=require('../middleware/auth');
const onlyStudent=requireRole('student');

router.get('/dashboard',onlyStudent,async(req,res)=>{
 const [projects]=await pool.execute('SELECT * FROM projects WHERE student_reg_number=? ORDER BY updated_at DESC',[req.session.user.identity]);
 res.render('student/dashboard',{projects});
});
router.get('/projects',onlyStudent,async(req,res)=>{
 const q=(req.query.q||'').trim();
 const [projects]=await pool.execute(
  `SELECT p.project_code,p.project_name,p.project_abstract,o.option_name
   FROM projects p JOIN options o ON o.option_code=p.option_code
   WHERE p.status IN ('Approved','Completed') AND (p.project_name LIKE ? OR p.project_abstract LIKE ? OR p.project_problems LIKE ?)
   ORDER BY p.created_at DESC`,[`%${q}%`,`%${q}%`,`%${q}%`]);
 res.render('student/search',{projects,q});
});
router.get('/projects/new',onlyStudent,async(req,res)=>{
 const [options]=await pool.query('SELECT * FROM options ORDER BY option_name');
 res.render('student/project-form',{project:null,options});
});
router.post('/projects',onlyStudent,async(req,res)=>{
 const {project_name,project_problems,project_solutions,project_abstract,option_code,project_dissertation,project_source_codes}=req.body;
 try{
  await pool.execute(`INSERT INTO projects(project_name,project_problems,project_solutions,project_abstract,option_code,student_reg_number,project_dissertation,project_source_codes)
  VALUES(?,?,?,?,?,?,?,?)`,[project_name,project_problems,project_solutions,project_abstract,option_code,req.session.user.identity,project_dissertation||null,project_source_codes||null]);
  req.flash('success','Project proposal saved as Draft.');res.redirect('/student/dashboard');
 }catch(e){console.error(e);req.flash('error','Could not save project proposal.');res.redirect('/student/projects/new');}
});
router.get('/projects/:id/edit',onlyStudent,async(req,res)=>{
 const [rows]=await pool.execute('SELECT * FROM projects WHERE project_code=? AND student_reg_number=? AND status IN ("Draft","Rejected")',[req.params.id,req.session.user.identity]);
 if(!rows.length){req.flash('error','Project cannot be edited after submission or approval.');return res.redirect('/student/dashboard');}
 const [options]=await pool.query('SELECT * FROM options ORDER BY option_name');
 res.render('student/project-form',{project:rows[0],options});
});
router.put('/projects/:id',onlyStudent,async(req,res)=>{
 const {project_name,project_problems,project_solutions,project_abstract,option_code,project_dissertation,project_source_codes}=req.body;
 const [result]=await pool.execute(`UPDATE projects SET project_name=?,project_problems=?,project_solutions=?,project_abstract=?,option_code=?,project_dissertation=?,project_source_codes=?,status='Draft'
 WHERE project_code=? AND student_reg_number=? AND status IN ('Draft','Rejected')`,
 [project_name,project_problems,project_solutions,project_abstract,option_code,project_dissertation||null,project_source_codes||null,req.params.id,req.session.user.identity]);
 req.flash(result.affectedRows?'success':'error',result.affectedRows?'Project updated.':'Project could not be updated.');res.redirect('/student/dashboard');
});
router.delete('/projects/:id',onlyStudent,async(req,res)=>{
 const [r]=await pool.execute("DELETE FROM projects WHERE project_code=? AND student_reg_number=? AND status IN ('Draft','Rejected')",[req.params.id,req.session.user.identity]);
 req.flash(r.affectedRows?'success':'error',r.affectedRows?'Project deleted.':'Only draft or rejected projects can be deleted.');res.redirect('/student/dashboard');
});
router.post('/projects/:id/submit',onlyStudent,async(req,res)=>{
 const [r]=await pool.execute("UPDATE projects SET status='Submitted' WHERE project_code=? AND student_reg_number=? AND status IN ('Draft','Rejected')",[req.params.id,req.session.user.identity]);
 req.flash(r.affectedRows?'success':'error',r.affectedRows?'Proposal submitted to the program.':'Proposal cannot be submitted.');res.redirect('/student/dashboard');
});
router.get('/projects/:id/messages',onlyStudent,async(req,res)=>{
 const [p]=await pool.execute('SELECT * FROM projects WHERE project_code=? AND student_reg_number=?',[req.params.id,req.session.user.identity]);
 if(!p.length)return res.redirect('/student/dashboard');
 const [messages]=await pool.execute('SELECT * FROM supervisor_messages WHERE project_code=? ORDER BY created_at',[req.params.id]);
 res.render('messages',{project:p[0],messages,postUrl:`/student/projects/${req.params.id}/messages`});
});
router.post('/projects/:id/messages',onlyStudent,async(req,res)=>{
 const [p]=await pool.execute('SELECT project_code FROM projects WHERE project_code=? AND student_reg_number=?',[req.params.id,req.session.user.identity]);
 if(!p.length)return res.redirect('/student/dashboard');
 await pool.execute('INSERT INTO supervisor_messages(project_code,sender_email,sender_role,message) VALUES(?,?,?,?)',[req.params.id,req.session.user.identity,'student',req.body.message]);
 res.redirect(`/student/projects/${req.params.id}/messages`);
});
module.exports=router;
