import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const repoRoot = process.cwd();
const read = (relativePath: string) => readFileSync(path.join(repoRoot, relativePath), 'utf8');

const lessonPaths = {
  en: 'content/docs/distributed-systems/distributed-consistency.mdx',
  vi: 'content/docs/distributed-systems/distributed-consistency.vi.mdx',
} as const;

function readLesson(relativePath: string) {
  const absolutePath = path.join(repoRoot, relativePath);
  expect(existsSync(absolutePath), `${relativePath} should exist`).toBe(true);
  return readFileSync(absolutePath, 'utf8');
}

describe('Distributed Consistency lesson', () => {
  it('publishes immediately after Delivery Semantics in both locale sidebars', () => {
    for (const relativePath of [
      'content/docs/distributed-systems/meta.json',
      'content/docs/distributed-systems/meta.vi.json',
    ]) {
      const source = read(relativePath);
      const delivery = source.indexOf('"delivery-semantics"');
      const consistency = source.indexOf('"distributed-consistency"');
      expect(delivery, relativePath).toBeGreaterThan(-1);
      expect(consistency, relativePath).toBeGreaterThan(delivery);
    }
  });

  it('places both locale variants on the canonical concept at reason depth', () => {
    for (const relativePath of Object.values(lessonPaths)) {
      const source = readLesson(relativePath);
      expect(source, relativePath).toContain('contentType: deep-dive');
      expect(source, relativePath).toContain('learningDepth: reason');
      expect(source, relativePath).toMatch(/concepts:\n  - distributed-consistency\n---/);
      expect(source, relativePath).toContain('lastVerified: 2026-11-29');

      const termBoxes = (source.match(/<TermBox/g) ?? []).length;
      expect(termBoxes, relativePath).toBeGreaterThanOrEqual(2);
      expect(termBoxes, relativePath).toBeLessThanOrEqual(3);
      expect((source.match(/```mermaid/g) ?? []).length, relativePath).toBeGreaterThanOrEqual(3);
      expect(source, relativePath).toContain('<details>');
      expect(source, relativePath).toContain('- [ ]');
    }
  });

  it('teaches consistency as an observable read contract instead of a single strong/eventual label', () => {
    const en = readLesson(lessonPaths.en);
    const vi = readLesson(lessonPaths.vi);

    for (const [relativePath, source] of [[lessonPaths.en, en], [lessonPaths.vi, vi]] as const) {
      expect(source, relativePath).toMatch(/consistency.*contract|observable.*contract|hợp đồng.*nhất quán|contract.*quan sát/i);
      expect(source, relativePath).toMatch(/stale read|staleness|đọc.*cũ|dữ liệu cũ|độ cũ/i);
      expect(source, relativePath).toMatch(/eventual consistency|eventually consistent|nhất quán hội tụ/i);
      expect(source, relativePath).toMatch(/linearizab|linearizable|tuyến tính/i);
      expect(source, relativePath).toMatch(/read[- ]your[- ]writes|read after write|đọc.*ghi|thấy.*thay đổi.*mình/i);
      expect(source, relativePath).toMatch(/monotonic read|monotonic reads|đọc đơn điệu|không.*quay lại.*phiên bản cũ/i);
      expect(source, relativePath).toMatch(/causal|causality|nhân quả/i);
      expect(source, relativePath).toMatch(/replica lag|replication lag|độ trễ.*replica|độ trễ.*sao chép/i);
      expect(source, relativePath).toMatch(/quorum/i);
      expect(source, relativePath).toMatch(/CAP|partition/i);
      expect(source, relativePath).toMatch(/read routing|primary|session token|version fence|bounded staleness|route.*đọc|token phiên|version|độ cũ có giới hạn/i);
      expect(source, relativePath).toMatch(/consistency.*isolation|isolation.*consistency|nhất quán.*isolation|isolation.*nhất quán/i);
    }

    expect(en).toContain('**Impact:**');
    expect(en).toContain('**Root cause:**');
    expect(en).toContain('**Correct pattern:**');
    expect(vi).toContain('**Hậu quả:**');
    expect(vi).toContain('**Nguyên nhân cốt lõi:**');
    expect(vi).toContain('**Cách khắc phục chuẩn:**');
  });

  it('scopes DynamoDB and Cosmos DB consistency guarantees to their documented read surfaces and session boundaries', () => {
    const en = readLesson(lessonPaths.en);
    const vi = readLesson(lessonPaths.vi);

    expect(vi).toContain('Các ranh giới quan trọng:');
    expect(vi).toContain('## Chọn mức nhất quán dựa trên điều kiện nghiệp vụ cần bảo vệ');
    expect(vi).not.toContain('Các boundary quan trọng');
    expect(vi).not.toContain('product invariant');

    expect(en).toContain('Strongly consistent reads are supported on tables and local secondary indexes (LSIs), but not on global secondary indexes (GSIs) or streams.');
    expect(vi).toContain('DynamoDB chỉ hỗ trợ đọc mạnh trên bảng và chỉ mục phụ cục bộ (LSI); chỉ mục phụ toàn cục (GSI) và luồng dữ liệu chỉ hỗ trợ đọc nhất quán hội tụ.');
    expect(en).toContain('MREC), the default');
    expect(en).toContain('whichever limit is reached first');
    expect(vi).toContain('tùy giới hạn nào đạt tới trước');
    expect(en).toContain('MRSC synchronously replicates a write to another Region before acknowledging it');
    expect(vi).toContain('MREC, mặc định');
    expect(vi).toContain('MRSC sao chép đồng bộ sang một khu vực khác trước khi xác nhận lần ghi');
    expect(en).toContain('Session tokens are partition-bound.');
    expect(vi).toContain('Token phiên gắn với từng phân vùng logic.');
    expect(en).toContain('forward the latest token for the relevant logical partition unchanged');
    expect(en).toContain('A recreated SDK client starts with a fresh token cache');
    expect(vi).toContain('SDK client được tạo lại cũng có bộ nhớ token mới');
    expect(vi).toContain('chuyển tiếp nguyên vẹn token mới nhất của phân vùng liên quan');
  });

  it('reconciles the rolling changelog in both locales', () => {
    expect(read('content/docs/start-here/changelog.mdx')).toContain(
      '[Distributed Consistency](/docs/distributed-systems/distributed-consistency)',
    );
    expect(read('content/docs/start-here/changelog.vi.mdx')).toContain(
      '[Tính nhất quán phân tán](/vi/docs/distributed-systems/distributed-consistency)',
    );
    expect(read('content/docs/start-here/changelog.mdx')).toContain('November 29, 2026 — Distributed consistency and locking review');
    expect(read('content/docs/start-here/changelog.vi.mdx')).toContain('Ngày 29 tháng 11 năm 2026 — Rà soát tính nhất quán và khóa phân tán');
  });
});
