require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

async function seed() {
  console.log('🌱 Seeding RAFIKI v2.1...');

  // Locations
  const locs = ['Dar es Salaam','Arusha','Zanzibar','Mwanza','Dodoma','Mbeya','Tanga','Morogoro'];
  for (const n of locs) await pool.execute('INSERT IGNORE INTO locations (name) VALUES (?)', [n]);

  // Sub-locations
  const [[dsmRow]] = await pool.execute("SELECT id FROM locations WHERE name='Dar es Salaam'");
  const [[arRow]]  = await pool.execute("SELECT id FROM locations WHERE name='Arusha'");
  const [[znzRow]] = await pool.execute("SELECT id FROM locations WHERE name='Zanzibar'");

  const subs = [
    { lid: dsmRow.id, names: ['Kariakoo','Msasani','Kinondoni','Mikocheni','Mbagala','Temeke','Ilala'] },
    { lid: arRow.id,  names: ['Njiro','Sakina','Kijenge','Unga Limited','Kaloleni'] },
    { lid: znzRow.id, names: ['Stone Town','Ng\'ambo','Mwanakwerekwe','Amani','Mtoni'] },
  ];
  for (const g of subs) {
    for (const n of g.names) {
      await pool.execute('INSERT IGNORE INTO sub_locations (location_id, name) VALUES (?,?)', [g.lid, n]);
    }
  }
  console.log('✅ Locations + sub-locations seeded');

  // Packages
  const pkgs = [
    { name:'Basic',   price:15000,  duration:30,  desc:'1 month listing. Profile with photos.' },
    { name:'Premium', price:35000,  duration:90,  desc:'3 months listing. Photos + videos + priority.' },
    { name:'VIP',     price:80000,  duration:180, desc:'6 months listing. Featured placement + full media.' },
  ];
  for (const p of pkgs) {
    await pool.execute('INSERT IGNORE INTO packages (name, price, duration, description, status) VALUES (?,?,?,?,"active")',
      [p.name, p.price, p.duration, p.desc]);
  }
  console.log('✅ Packages seeded');

  // Admin
  const adminHash = await bcrypt.hash('Admin@1234', 12);
  await pool.execute('INSERT IGNORE INTO admins (name, email, password) VALUES (?,?,?)',
    ['Super Admin', 'admin@rafiki.tz', adminHash]);
  console.log('✅ Admin: admin@rafiki.tz / Admin@1234');

  // Sample users
  const userHash = await bcrypt.hash('User@1234', 12);
  const [[pkg1]] = await pool.execute("SELECT id FROM packages WHERE name='Basic'");
  const [[pkg2]] = await pool.execute("SELECT id FROM packages WHERE name='Premium'");
  const [[pkg3]] = await pool.execute("SELECT id FROM packages WHERE name='VIP'");
  const [[sub1]] = await pool.execute("SELECT id FROM sub_locations WHERE name='Msasani'");
  const [[sub2]] = await pool.execute("SELECT id FROM sub_locations WHERE name='Njiro'");
  const [[sub3]] = await pool.execute("SELECT id FROM sub_locations WHERE name='Stone Town'");

  const users = [
    { name:'Amina Kimaro',    email:'amina@rafiki.tz',   phone:'255712000001', wa:'255712000001', lid:dsmRow.id, slid:sub1.id, pkgId:pkg3.id, price:80000, ps:'approved', pys:'approved', feat:1 },
    { name:'Zawadi Hassan',   email:'zawadi@rafiki.tz',  phone:'255712000002', wa:'255712000002', lid:arRow.id,  slid:sub2.id, pkgId:pkg2.id, price:35000, ps:'approved', pys:'approved', feat:0 },
    { name:'Fatuma Omar',     email:'fatuma@rafiki.tz',  phone:'255712000003', wa:'255712000003', lid:znzRow.id, slid:sub3.id, pkgId:pkg2.id, price:35000, ps:'approved', pys:'approved', feat:1 },
    { name:'Rehema Juma',     email:'rehema@rafiki.tz',  phone:'255712000004', wa:'255712000004', lid:dsmRow.id, slid:sub1.id, pkgId:pkg1.id, price:15000, ps:'approved', pys:'approved', feat:0 },
    { name:'Mariam Said',     email:'mariam@rafiki.tz',  phone:'255712000005', wa:'255712000005', lid:dsmRow.id, slid:sub1.id, pkgId:pkg1.id, price:15000, ps:'approved', pys:'approved', feat:0 },
    { name:'Juma Mrisho',     email:'juma@rafiki.tz',    phone:'255712000006', wa:'255712000006', lid:dsmRow.id, slid:null,    pkgId:pkg1.id, price:15000, ps:'pending',  pys:'pending',  feat:0 },
  ];

  for (const u of users) {
    const exp = new Date(); exp.setDate(exp.getDate() + 90);
    const [r] = await pool.execute(
      'INSERT IGNORE INTO users (name,email,password,phone,whatsapp,location_id,sub_location_id,package_id,package_expires_at,bio,profile_status,payment_status,is_featured) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [u.name, u.email, userHash, u.phone, u.wa, u.lid, u.slid||null, u.pkgId,
       u.ps==='approved' ? exp.toISOString().slice(0,19).replace('T',' ') : null,
       `Professional based in Tanzania. Connecting with amazing people.`,
       u.ps, u.pys, u.feat]
    );
    if (r.insertId && u.ps === 'approved') {
      await pool.execute(
        "INSERT INTO payments (user_id,package_id,amount,status,reference,reviewed_by,reviewed_at) VALUES (?,?,?,'approved',?,1,NOW())",
        [r.insertId, u.pkgId, u.price, `REF${Date.now()}`]
      );
      await pool.execute("INSERT INTO social_links (user_id,platform,url) VALUES (?,?,?)",
        [r.insertId, 'instagram', `https://instagram.com/${u.name.split(' ')[0].toLowerCase()}`]);
    }
  }
  console.log('✅ Users seeded (User@1234)');
  console.log('🎉 Seeding complete!');
  process.exit(0);
}
seed().catch(e => { console.error(e); process.exit(1); });