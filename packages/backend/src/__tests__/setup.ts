import { User, Campaign, Recipient, CampaignRecipient } from '../models';

export async function resetDb() {
  await CampaignRecipient.destroy({ where: {}, truncate: true, cascade: true } as never);
  await Campaign.destroy({ where: {}, truncate: true, cascade: true } as never);
  await Recipient.destroy({ where: {}, truncate: true, cascade: true } as never);
  await User.destroy({ where: {}, truncate: true, cascade: true } as never);
}
