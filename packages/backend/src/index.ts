import dotenv from 'dotenv';
dotenv.config();
import sequelize from './database/sequelize';
import app from './app';

const PORT = process.env.PORT || 4000;

sequelize.authenticate()
  .then(() => {
    app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB connection failed', err);
    process.exit(1);
  });
