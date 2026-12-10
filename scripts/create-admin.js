require('dotenv').config();
const bcrypt=require('bcryptjs');const pool=require('../src/db');
(async()=>{
 const [email,password,...nameParts]=process.argv.slice(2);
 if(!email||!password){console.log('Usage: node scripts/create-admin.js admin@example.com "Admin123!" "Portal Administrator"');process.exit(1);}
 const name=nameParts.join(' ')||'Portal Administrator';
 try{
  const hash=await bcrypt.hash(password,12);
  await pool.execute("INSERT INTO users(full_name,email,password_hash,role) VALUES(?,?,?,'admin')",[name,email.toLowerCase(),hash]);
  console.log('Admin account created:',email);
 }catch(e){console.error('Could not create admin:',e.message);}
 finally{await pool.end();}
})();
