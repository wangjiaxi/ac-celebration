import { db, PERM, Handler, Context, Types, param } from 'hydrooj';

const coll = db.collection('ac_celebration');

export const name = 'ac-celebration';

async function getConfig(domainId: string) {
  const data = await coll.findOne({ domainId });
  return { imageUrl: data?.imageUrl || '', duration: data?.duration ?? 3 };
}

async function setConfig(domainId: string, imageUrl: string, duration: number) {
  await coll.updateOne(
    { domainId },
    { $set: { imageUrl, duration } },
    { upsert: true },
  );
}

class DomainAcConfigHandler extends Handler {
  async prepare({ domainId }) {
    this.checkPerm(PERM.PERM_EDIT_DOMAIN);
    this.domain = domainId;
  }

  async get() {
    const config = await getConfig(this.domain);
    this.response.template = 'domain_ac_celebration.html';
    this.response.body = {
      domainId: this.domain,
      imageUrl: config.imageUrl,
      duration: config.duration,
    };
  }

  @param('imageUrl', Types.String)
  @param('duration', Types.Int)
  async post(domainId: string, imageUrl: string, duration: number) {
    await setConfig(domainId, imageUrl, duration);
    this.response.redirect = this.url('domain_ac_celebration', { domainId });
  }
}

class AcConfigHandler extends Handler {
  async get({ domainId }) {
    const config = await getConfig(domainId);
    this.response.body = { imageUrl: config.imageUrl, duration: config.duration };
    this.response.template = null;
  }
}

export async function apply(ctx: Context) {
  ctx.injectUI('DomainManage', 'domain_ac_celebration', { family: 'Properties', icon: 'image' });
  ctx.Route('domain_ac_celebration', '/domain/ac-celebration', DomainAcConfigHandler);
  ctx.Route('ac_celebration_config', '/ac-celebration/config', AcConfigHandler);

  ctx.i18n.load('zh', {
    domain_ac_celebration: 'AC 庆祝配置',
    ac_celebration_imageUrl: '庆祝图片 URL',
    ac_celebration_duration: '显示时长（秒）',
    ac_celebration_save: '保存设置',
  });
  ctx.i18n.load('en', {
    domain_ac_celebration: 'AC Celebration Config',
    ac_celebration_imageUrl: 'Celebration Image URL',
    ac_celebration_duration: 'Display Duration (seconds)',
    ac_celebration_save: 'Save Settings',
  });
}
