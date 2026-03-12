const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        console.log('🔄 Connecting to MongoDB...');
        console.log('URI:', process.env.MONGODB_URI ? 'URI is set' : 'URI is NOT set');
        
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        console.log(`📁 Database: ${conn.connection.name}`);
        
        
        const Package = require('../models/Package');
        const existingPackages = await Package.countDocuments();
        
        if (existingPackages === 0) {
            await Package.insertMany([
                {
                    packageNumber: 'PKG001',
                    packageName: 'Basic wash',
                    packageDescription: 'Exterior hand wash',
                    packagePrice: 5000
                },
                {
                    packageNumber: 'PKG002',
                    packageName: 'Classic wash',
                    packageDescription: 'Interior hand wash',
                    packagePrice: 10000
                },
                {
                    packageNumber: 'PKG003',
                    packageName: 'Premium wash',
                    packageDescription: 'Exterior and Interior hand wash',
                    packagePrice: 20000
                }
            ]);
            console.log('✅ Default packages seeded');
        } else {
            console.log(`📦 ${existingPackages} packages already exist`);
        }
        
    } catch (error) {
        console.error('❌ MongoDB Connection Error:');
        console.error('   Message:', error.message);
        console.error('   Code:', error.code);
        process.exit(1);
    }
};

module.exports = connectDB;