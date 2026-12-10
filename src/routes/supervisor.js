const router=require('express').Router();const pool=require('../db');const {requireRole}=require('../middleware/auth');router.use(requireRole('supervisor'));
router.get('/dashboard',async(req,res)=>{
 const [projects]=await pool.execute(`SELECT p.*,s.student_first_name,s.student_last_name FROM projects p
 JOIN students s ON s.student_reg_number=p.student_reg_number WHERE p.supervisor_email=? ORDER BY p.updated_at DESC`,[req.session.user.identity]);
 res.render('supervisor/dashboard',{projects});
});
router.get('/projects/:id/messages',async(req,res)=>{
 const [p]=await pool.execute('SELECT * FROM projects WHERE project_code=? AND supervisor_email=?',[req.params.id,req.session.user.identity]);
 if(!p.length)return res.redirect('/supervisor/dashboard');
 const [messages]=await pool.execute('SELECT * FROM supervisor_messages WHERE project_code=? ORDER BY created_at',[req.params.id]);
 res.render('messages',{project:p[0],messages,postUrl:`/supervisor/projects/${req.params.id}/messages`});
});
router.post('/projects/:id/messages',async(req,res)=>{
 const [p]=await pool.execute('SELECT project_code FROM projects WHERE project_code=? AND supervisor_email=?',[req.params.id,req.session.user.identity]);
 if(!p.length)return res.redirect('/supervisor/dashboard');
 await pool.execute('INSERT INTO supervisor_messages(project_code,sender_email,sender_role,message) VALUES(?,?,?,?)',[req.params.id,req.session.user.identity,'supervisor',req.body.message]);
 res.redirect(`/supervisor/projects/${req.params.id}/messages`);
});
module.exports=router;
