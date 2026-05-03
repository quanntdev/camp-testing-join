import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../database/sequelize';

interface RecipientAttributes {
  id: string;
  email: string;
  name: string;
  created_at?: Date;
}
type RecipientCreationAttributes = Optional<RecipientAttributes, 'id' | 'created_at'>;

class Recipient extends Model<RecipientAttributes, RecipientCreationAttributes> implements RecipientAttributes {
  public id!: string;
  public email!: string;
  public name!: string;
  public created_at!: Date;
}

Recipient.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true, validate: { isEmail: true } },
  name: { type: DataTypes.STRING(255), allowNull: false },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  sequelize,
  tableName: 'recipients',
  timestamps: false,
  underscored: true,
});

export default Recipient;
