require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');

        // Data akun admin
        const adminData = {
            name: 'Admin Grapholyze',
            email: 'admin@grapholyze.com',
            password: 'Admin@1234',
            role: 'admin'
        };

        // Cek apakah admin sudah ada
        const existingAdmin = await User.findOne({ email: adminData.email });
        if (existingAdmin) {
            console.log('⚠️  Admin sudah ada dengan email:', adminData.email);
            console.log('   Menghapus dan membuat ulang...');
            await User.deleteOne({ email: adminData.email });
        }

        // Buat akun admin baru
        const admin = await User.create(adminData);
        console.log('\n✅  Akun Admin berhasil dibuat!');
        console.log('─────────────────────────────────');
        console.log('📧  Email    :', adminData.email);
        console.log('🔑  Password :', adminData.password);
        console.log('👤  Role     :', admin.role);
        console.log('🆔  ID       :', admin._id);
        console.log('─────────────────────────────────');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\nKoneksi database ditutup.');
        process.exit(0);
    }
};

createAdmin();
