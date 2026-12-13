import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { UserSettingDto } from './user-setting.dto';

const PIN = { icon: 'square-kanban', label: 'Leads', link: '/system/boards/1/submissions', idx: 'a0' };
const check = async (plain: object) => validate(plainToInstance(UserSettingDto, plain));

describe('UserSettingDto', () => {
  it('accepts pins with an icon, label, link and idx', async () => {
    expect(await check({ pins: [] })).toHaveLength(0);
    expect(await check({ pins: [PIN, { ...PIN, link: '/todos', idx: 'a1' }] })).toHaveLength(0);
  });

  it('rejects missing pins, a pin without a field and two pins of one link', async () => {
    expect(await check({})).not.toHaveLength(0);
    expect(await check({ pins: [{ ...PIN, idx: '' }] })).not.toHaveLength(0);
    expect(await check({ pins: [PIN, { ...PIN, idx: 'a1' }] })).not.toHaveLength(0);
  });
});
