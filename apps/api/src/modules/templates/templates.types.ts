import type { Template, TemplateVersion } from '../../generated/prisma/client';

export type TemplateListEntity = Template & { versions: Pick<TemplateVersion, 'version'>[] };
