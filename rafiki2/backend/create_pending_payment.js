require('dotenv').config();
const { pool } = require('./src/config/database');

async function createPendingPayment() {
  try {
    // Get a user and package
    const [[user]] = await pool.execute('SELECT id, name FROM users LIMIT 1');
    const [[pkg]] = await pool.execute('SELECT id, name, price FROM packages WHERE name="Basic" LIMIT 1');
    
    if (!user || !pkg) {
      console.log('No user or package found');
      process.exit(1);
    }

    // Create a pending payment
    const [result] = await pool.execute(
      'INSERT INTO payments (user_id, package_id, amount, status, reference, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [user.id, pkg.id, pkg.price, 'pending', `TEST${Date.now()}`]
    );

    console.log(`✅ Created pending payment:`);
    console.log(`   User: ${user.name}`);
    console.log(`   Package: ${pkg.name}`);
    console.log(`   Amount: TZS ${pkg.price}`);
    console.log(`   Reference: TEST${Date.now()}`);
    console.log(`   Payment ID: ${result.insertId}`);
    console.log(`\n👉 Now go to Admin Dashboard → Payments to approve it!`);
    
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

createPendingPayment();
