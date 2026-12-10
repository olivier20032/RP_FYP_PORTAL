exports.requireAuth = (req,res,next) => {
  if (!req.session.user) { req.flash('error','Please log in first.'); return res.redirect('/login'); }
  next();
};
exports.requireRole = (...roles) => (req,res,next) => {
  if (!req.session.user) { req.flash('error','Please log in first.'); return res.redirect('/login'); }
  if (!roles.includes(req.session.user.role)) return res.status(403).render('error',{title:'Access denied',message:'You do not have permission to access this page.'});
  next();
};
