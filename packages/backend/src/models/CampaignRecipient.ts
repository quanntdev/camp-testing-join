import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../database/sequelize';

export type CRStatus = 'pending' | 'sent' | 'failed';

interface CRAttributes {
  campaign_id: string;
  recipient_id: string;
  status: CRStatus;
  sent_at: Date | null;
  opened_at: Date | null;
}
type CRCreationAttributes = Optional<CRAttributes, 'status' | 'sent_at' | 'opened_at'>;

class CampaignRecipient extends Model<CRAttributes, CRCreationAttributes> implements CRAttributes {
  public campaign_id!: string;
  public recipient_id!: string;
  public status!: CRStatus;
  public sent_at!: Date | null;
  public opened_at!: Date | null;
}

CampaignRecipient.init({
  campaign_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
  recipient_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
  status: {
    type: DataTypes.ENUM('pending', 'sent', 'failed'),
    allowNull: false, defaultValue: 'pending',
  },
  sent_at: { type: DataTypes.DATE, allowNull: true },
  opened_at: { type: DataTypes.DATE, allowNull: true },
}, {
  sequelize,
  tableName: 'campaign_recipients',
  timestamps: false,
  underscored: true,
});

export default CampaignRecipient;
