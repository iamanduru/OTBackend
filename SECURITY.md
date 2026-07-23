# Security Policy

## Reporting Security Issues

Please do not disclose security vulnerabilities through public GitHub issues.

Report suspected vulnerabilities privately to the project maintainer with:

* A description of the vulnerability
* Steps required to reproduce it
* The affected endpoint, component, or workflow
* The potential impact
* Any suggested remediation

Sensitive information such as credentials, access tokens, customer data, payment information, or database records must not be included in public reports.

## Secret Management

The following must never be committed to the repository:

* `.env` files
* Database credentials
* JWT secrets
* M-Pesa credentials and passkeys
* Email service credentials
* API keys
* Private certificates or signing keys
* Production URLs containing credentials

All required environment-variable names must be documented in `.env.example` without real values.

Credentials exposed through Git history must be revoked or rotated. Removing them from the latest version of the repository does not make previously committed credentials safe.

## Dependency Management

Dependencies must be installed using:

```bash
npm ci
```

The `package-lock.json` file must remain committed to ensure reproducible dependency installation.

Generated dependency directories such as `node_modules` must not be committed.

## Database Changes

Prisma migrations must be reviewed and committed so that database changes are reproducible across development, staging, and production environments.

Production database credentials must not be used in local development or automated testing.

## Security Expectations

Changes affecting authentication, authorization, payments, ticket issuance, ticket validation, customer information, or audit logs require explicit security consideration during review.

Security-sensitive pull requests should include:

* The security risk being addressed
* Authorization implications
* Input-validation changes
* Database-integrity considerations
* Tests covering expected and prohibited behaviour
