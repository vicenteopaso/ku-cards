# Security

This repository contains texts, pictures and the scripts that build them. It runs no service and needs no secrets.

If you find a security problem, such as a script inside a published SVG or a workflow that can be misused, please report it **privately** with [GitHub private vulnerability reporting](https://github.com/vicenteopaso/ku-cards/security/advisories/new). There is no address for reports by email. You can expect a first answer within a few business days, best effort.

Problems with the check in pull requests belong to [ku-cards-gate](https://github.com/vicenteopaso/ku-cards-gate).

Protections: workflows with read-only permission, actions pinned by commit, two pinned dependencies that only the build uses, and a scan for secrets in CI and in the optional pre-commit hook. More in the [security policy](./docs/SECURITY_POLICY.md).
