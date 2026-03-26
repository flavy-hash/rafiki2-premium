require('dotenv').config();
const { pool } = require('./src/config/database');

async function checkPayments() {
  try {
    const [pending] = await pool.execute(
      'SELECT p.*, u.name, u.email FROM payments p JOIN users u ON u.id=p.user_id WHERE p.status="pending"'
    );
    console.log('Pending payments:', pending.length);
    pending.forEach(p => {
      console.log(`- ${p.name} (${p.email}) - TZS ${p.amount} - Ref: ${p.reference}`);
    });

    const [all] = await pool.execute(
      'SELECT p.*, u.name FROM payments p JOIN users u ON u.id=p.user_id ORDER BY p.created_at DESC LIMIT 10'
    );
    console.log('\nRecent payments:');
    all.forEach(p => {
      console.log(`- ${p.name} - TZS ${p.amount} - ${p.status} (${new Date(p.created_at).toLocaleDateString()})`);
    });
    
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

checkPayments();
