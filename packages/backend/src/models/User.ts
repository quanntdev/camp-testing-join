import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../database/sequelize';

interface UserAttributes {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at?: Date;
}
type UserCreationAttributes = Optional<UserAttributes, 'id' | 'created_at'>;

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public email!: string;
  public name!: string;
  public password_hash!: string;
  public created_at!: Date;
}

User.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true, validate: { isEmail: true } },
  name: { type: DataTypes.STRING(255), allowNull: false },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  sequelize,
  tableName: 'users',
  timestamps: false,
  underscored: true,
});

export default User;
