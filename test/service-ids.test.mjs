import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  slugify,
  normalizeServiceId,
  getCanonicalServiceId,
  resolveServiceAlias,
} from '../src/lib/service-ids.mjs';

test('slugify lower-cases and dashes non-alphanumerics', () => {
  assert.equal(slugify('Amazon S3 (Glacier)'), 'amazon-s3-glacier');
  assert.equal(slugify('  Route 53 routing '), 'route-53-routing');
});

test('normalizeServiceId drops aws-/amazon- prefixes', () => {
  assert.equal(normalizeServiceId('Amazon VPC'), 'vpc');
  assert.equal(normalizeServiceId('AWS Shield Advanced'), 'shield-advanced');
  assert.equal(normalizeServiceId('Route Table'), 'route-table');
});

test('getCanonicalServiceId prefers the short alias', () => {
  assert.equal(getCanonicalServiceId('Amazon VPC'), 'vpcs');
  assert.equal(getCanonicalServiceId('Application Load Balancer (ALB)'), 'alb');
  assert.equal(getCanonicalServiceId('Amazon DynamoDB'), 'dynamodb');
});

test('resolveServiceAlias maps short names to full names', () => {
  assert.equal(resolveServiceAlias(' ALB '), 'Application Load Balancer (ALB)');
  assert.equal(resolveServiceAlias('Amazon EC2'), 'Amazon EC2');
});
