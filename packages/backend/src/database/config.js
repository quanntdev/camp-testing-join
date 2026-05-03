require('dotenv').config();

module.exports = {
  development: {
    url: process.env.DATABASE_URL,
    dialect: 'postgres',
    dialectOptions: { ssl: false },
    logging: false,
  },
  test: {
    url: process.env.DATABASE_URL || 'postgres://campaign_user:campaign_pass@localhost:5432/campaign_db_test',
    dialect: 'postgres',
    logging: false,
  },
  production: {
    url: process.env.DATABASE_URL,
    dialect: 'postgres',
    dialectOptions: { ssl: { rejectUnauthorized: false } },
    logging: false,
  },
};
