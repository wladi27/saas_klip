require('dotenv').config();
const { sequelize } = require('./src/config/database');
const { User } = require('./src/models');

(async () => {
  try {
    await sequelize.authenticate();
    const user = await User.findOne({ where: { email: 'figuerawladimir@gmail.com' } });
    console.log(JSON.stringify(user ? user.toJSON() : null, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await sequelize.close();
  }
})();
