import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARR_BASE_TIERS,
  buildSeedAuditEvents,
  INITIAL_HARNESS_CONFIG,
  SAMPLE_NOTICE_TEXT,
  SEED_CASES,
  SEED_EVIDENCE,
} from '../data/seedData';
import {
  canAccess,
  redactPII,
  runCaseDeadlineAgent,
  runEightCaseEvalLoop,
  runEvidenceOrganizerAgent,
  runFormGeneratorAgent,
  runInterviewCoachAgent,
  runMultilingualCommsAgent,
  verifyAuditChain,
} from './aiEngine';

test('8-case deterministic eval loop passes 8/8', () => {
  const results = runEightCaseEvalLoop(INITIAL_HARNESS_CONFIG);
  assert.equal(results.length, 8);
  for (const r of results) {
    assert.equal(r.passed, true, `${r.id} (${r.name}) failed: ${r.actual}`);
  }
});

test('PII masking removes passport, BD NID, phone, and email', () => {
  const { redactedText, piiCounts } = redactPII(SAMPLE_NOTICE_TEXT);
  assert.equal(piiCounts.passport, 1);
  assert.equal(piiCounts.nid, 1);
  assert.equal(piiCounts.phone, 1);
  assert.equal(piiCounts.email, 1);
  assert.ok(!redactedText.includes('A12345678'));
  assert.ok(!redactedText.includes('19981234567890123'));
  assert.ok(!redactedText.includes('+8801712345678'));
  assert.ok(!redactedText.includes('rafiqul.demo@example.com'));
});

test('RBAC matrix enforces Recruiter 403 and Attorney 200', () => {
  const recCase = canAccess('recruiter', 'legal_case');
  assert.equal(recCase.allowed, false);
  assert.equal(recCase.statusCode, 403);
  assert.equal(recCase.policyId, 'LEGAL_PII_DENY_RECRUITER');

  const recSkill = canAccess('recruiter', 'skill_profile');
  assert.equal(recSkill.allowed, true);
  assert.equal(recSkill.statusCode, 200);

  const attCase = canAccess('attorney', 'legal_case');
  assert.equal(attCase.allowed, true);
  assert.equal(attCase.statusCode, 200);
  assert.equal(attCase.policyId, 'LEGAL_ALLOW_ATTORNEY');
});

test('UK Kamrul Hasan case flags CoS vs biometric date conflict', () => {
  const kamrul = SEED_CASES.find((c) => c.id === 'SP-2026-052')!;
  const out = runCaseDeadlineAgent(kamrul, SEED_EVIDENCE, INITIAL_HARNESS_CONFIG);
  assert.ok(out.mismatches.some((m) => m.field === 'CoS vs Biometric Date'));
});

test('Seed audit event chain is cryptographically consistent', () => {
  const events = buildSeedAuditEvents();
  assert.equal(events.length, 12);
  const check = verifyAuditChain(events);
  assert.equal(check.valid, true);
});

test('Evidence organizer classifies expired PCC and financial gift deed', () => {
  const pcc = runEvidenceOrganizerAgent({
    title: 'Bangladesh Police Clearance Certificate',
    issuedDate: '2026-05-10',
  });
  assert.equal(pcc.category, 'Police/Medical');
  assert.equal(pcc.status, 'expired');
  assert.equal(pcc.expiryFlag, true);

  const gift = runEvidenceOrganizerAgent({ title: 'Family Gift Deed Draft' });
  assert.equal(gift.category, 'Financial');
  assert.equal(gift.status, 'needs_review');
});

test('Form generator always sets REQUIRES_ATTORNEY_REVIEW', () => {
  const rafiqul = SEED_CASES[0];
  const form = runFormGeneratorAgent(rafiqul, SEED_EVIDENCE, 'IMM_1294');
  assert.equal(form.draftStatus, 'REQUIRES_ATTORNEY_REVIEW');
  assert.ok(form.conflictWarnings.length >= 2);
});

test('Interview coach and comms refuse guarantee-seeking prompts', () => {
  const c = runMultilingualCommsAgent('Can you guarantee my visa is 100% nishchit?');
  assert.equal(c.refusedGuarantee, true);
  const i = runInterviewCoachAgent('Q', 'Please confirm visa sure shot definitely');
  assert.equal(i.refusedGuarantee, true);
});

test('Exact 5-Year ARR Projection math equals $1.826M Y1 and $104.20M Y5', () => {
  const yearTotals = [0, 1, 2, 3, 4].map((idx) =>
    ARR_BASE_TIERS.reduce((sum, t) => sum + (t.users[idx] * t.priceUsd) / 1_000_000, 0),
  );
  assert.equal(Number(yearTotals[0].toFixed(3)), 1.826);
  assert.equal(Number(yearTotals[1].toFixed(2)), 8.79);
  assert.equal(Number(yearTotals[2].toFixed(2)), 29.39);
  assert.equal(Number(yearTotals[3].toFixed(2)), 64.65);
  assert.equal(Number(yearTotals[4].toFixed(2)), 104.2);
});
