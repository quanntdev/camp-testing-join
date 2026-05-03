import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../database/sequelize';

export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'sent';

interface CampaignAttributes {
  id: string;
  name: string;
  subject: string;
  body: string;
  status: CampaignStatus;
  scheduled_at: Date | null;
  created_by: string;
  created_at?: Date;
  updated_at?: Date;
}
type CampaignCreationAttributes = Optional<CampaignAttributes, 'id' | 'status' | 'scheduled_at' | 'created_at' | 'updated_at'>;

class Campaign extends Model<CampaignAttributes, CampaignCreationAttributes> implements CampaignAttributes {
  public id!: string;
  public name!: string;
  public subject!: string;
  public body!: string;
  public status!: CampaignStatus;
  public scheduled_at!: Date | null;
  public created_by!: string;
  public created_at!: Date;
  public updated_at!: Date;
}

Campaign.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  subject: { type: DataTypes.STRING(500), allowNull: false },
  body: { type: DataTypes.TEXT, allowNull: false },
  status: {
    type: DataTypes.ENUM('draft', 'scheduled', 'sending', 'sent'),
    allowNull: false, defaultValue: 'draft',
  },
  scheduled_at: { type: DataTypes.DATE, allowNull: true },
  created_by: { type: DataTypes.UUID, allowNull: false },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  sequelize,
  tableName: 'campaigns',
  timestamps: false,
  underscored: true,
});

export default Campaign;
