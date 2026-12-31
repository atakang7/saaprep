// Service naming rules shared by the site (src/lib/data.ts) and the build
// config (astro.config.mjs, for the sitemap filter). Plain JS so both the
// Astro config and the TypeScript pages can import it.

/**
 * taxonomy-tree.json uses short colloquial names; topic-pages.json uses the
 * full AWS service names. Map the short forms onto the real, fact-checked
 * entries so those pages show verified content instead of placeholder text.
 * @type {Record<string, string>}
 */
export const SERVICE_ALIASES = {
  'vpcs': 'Amazon VPC',
  'subnets': 'VPC subnets',
  'parameter store': 'AWS Systems Manager Parameter Store',
  'shield': 'AWS Shield Advanced',
  'nacls': 'Network ACLs (NACLs)',
  'route tables': 'Route Table',
  'internet gateways': 'Internet Gateway (IGW)',
  'nat gateways': 'NAT Gateway',
  'vpc endpoints (gateway, interface)': 'Gateway VPC Endpoint',
  'privatelink': 'Interface VPC Endpoint (AWS PrivateLink)',
  'alb': 'Application Load Balancer (ALB)',
  'nlb': 'Network Load Balancer (NLB)',
  'glb': 'Gateway Load Balancer',
  'fsx': 'Amazon FSx for Windows File Server',
  'lifecycle rules': 'S3 Lifecycle configuration',
  'object lock': 'S3 Object Lock',
  'snow family': 'AWS Snowball Edge',
  'elasticache': 'Amazon ElastiCache for Valkey / Redis OSS',
  'dax': 'DAX (DynamoDB Accelerator)',
  'opensearch': 'Amazon OpenSearch Service',
  'kinesis': 'Amazon Kinesis Data Streams',
  'sqs': 'Amazon SQS (Simple Queue Service)',
  'sns': 'Amazon SNS (Simple Notification Service)',
  'route 53 routing': 'Amazon Route 53'
};

/**
 * Lower-case, dash-separated slug: "Amazon S3 (Glacier)" -> "amazon-s3-glacier".
 * @param {string} text
 * @returns {string}
 */
export function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/**
 * @param {string} name
 * @returns {string}
 */
export function resolveServiceAlias(name) {
  return SERVICE_ALIASES[name.trim().toLowerCase()] || name;
}

/**
 * Slug of a service name without its "aws-" or "amazon-" prefix.
 * @param {string} name
 * @returns {string}
 */
export function normalizeServiceId(name) {
  let clean = slugify(name);
  if (clean.startsWith('aws-')) clean = clean.substring(4);
  if (clean.startsWith('amazon-')) clean = clean.substring(7);
  return clean;
}

/**
 * The one id a service page is published under: the short alias when one
 * exists, otherwise the normalized name.
 * @param {string} name
 * @returns {string}
 */
export function getCanonicalServiceId(name) {
  const normalized = normalizeServiceId(name);
  const preferredAlias = Object.entries(SERVICE_ALIASES).find(
    ([, canonicalName]) => normalizeServiceId(canonicalName) === normalized
  );

  return preferredAlias ? normalizeServiceId(preferredAlias[0]) : normalized;
}
