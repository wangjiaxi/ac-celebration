import { Context, Handler } from 'hydrooj';
import { Schema } from 'schemastery';

export const name = 'ac-celebration';

export const Config = Schema.object({
    imageUrl: Schema.string()
        .required()
        .description('庆祝图片 URL（上传到文件系统后复制链接，如 /fs/xxx.png）'),
    duration: Schema.number()
        .default(3)
        .description('显示时长（秒）'),
});

export async function apply(ctx: Context, config: Config) {
    class AcConfigHandler extends Handler {
        async get() {
            this.response.body = {
                imageUrl: config.imageUrl,
                duration: config.duration,
            };
            this.response.template = null;
        }
    }

    ctx.Route('ac_celebration_config', '/ac-celebration/config', AcConfigHandler);
}
