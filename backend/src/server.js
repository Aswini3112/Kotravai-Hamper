require('dotenv').config();
// Force Google DNS so MongoDB Atlas SRV lookup works on all networks
require('dns').setDefaultResultOrder('ipv4first');
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Connect to database then start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Kotravai Hamper Backend running on http://localhost:${PORT}`);
    console.log(`📄 API Base: http://localhost:${PORT}/api/v1`);
    console.log(`🏥 Health:   http://localhost:${PORT}/health`);
    console.log(`🌍 Env:      ${process.env.NODE_ENV || 'development'}\n`);
  });
}).catch(err => {
  console.error('Failed to connect to MongoDB:', err.message);
  process.exit(1);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  process.exit(1);
});
