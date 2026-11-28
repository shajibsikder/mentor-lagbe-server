const mongoose = require('mongoose');

/**
 * Validate that required models load cleanly without syntax errors.
 */
function verifySetup() {
  require('./models/User');
  require('./models/Tuition');
  require('./models/Application');
  require('./models/Payment');
  require('./middlewares/auth');
  console.log('All 4 Mongoose models and JWT role middlewares verified. Mongoose v' + mongoose.version);
}

verifySetup();
