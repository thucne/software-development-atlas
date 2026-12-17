import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const pairs = [
  {
    file: 'database-transactions-and-isolation',
    en: ['engine-specific', 'locks selected rows', 'write skew'],
    vi: ['Phạm vi snapshot phụ thuộc DB', 'không tự tạo khóa cho toàn bộ predicate', 'write skew'],
  },
  {
    file: 'mvcc',
    en: ['does not disable VACUUM globally', 'VACUUM FULL', 'hypothetical'],
    vi: ['Không coi VACUUM bị vô hiệu hóa hoàn toàn', 'VACUUM FULL', 'giả định'],
  },
  {
    file: 'database-replication',
    en: ['synchronous_standby_names', 'max_slot_wal_keep_size', 'hypothetical'],
    vi: ['synchronous_standby_names', 'max_slot_wal_keep_size', 'giả định'],
  },
] as const;

function readLesson(file: string, locale: 'en' | 'vi') {
  const suffix = locale === 'vi' ? '.vi' : '';
  const filename = `content/docs/data-systems/${file}${suffix}.mdx`;
  return { filename, source: readFileSync(path.join(root, filename), 'utf8') };
}

function readLastVerified(source: string, filename: string) {
  const match = source.match(/^lastVerified: (\\d{4}-\\d{2}-\\d{2})$/m);
  expect(match, filename + ': lastVerified must be an ISO date').not.toBeNull();
  const value = match?.[1] ?? '';
  expect(Number.isNaN(Date.parse(value)), filename + ': lastVerified must be a valid date').toBe(false);
  return value;
}

describe('PostgreSQL EN/VI content-quality regression', () => {
  for (const pair of pairs) {
    it('retains the scoped database contract and paired verification date in ' + pair.file, () => {
      const en = readLesson(pair.file, 'en');
      const vi = readLesson(pair.file, 'vi');
      const enDate = readLastVerified(en.source, en.filename);
      const viDate = readLastVerified(vi.source, vi.filename);

      // The two language variants must be verified together, without pinning
      // the test to a historical date that becomes stale after a real review.
      expect(viDate, pair.file + ': EN/VI lastVerified parity').toBe(enDate);

      for (const [locale, lesson] of [['en', en], ['vi', vi]] as const) {
        for (const phrase of pair[locale]) {
          expect(lesson.source, lesson.filename + ': ' + phrase).toContain(phrase);
        }
      }
    });
  }
});
