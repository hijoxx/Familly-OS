# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in FamilyOs, please report it
privately rather than opening a public issue.

- Open a [GitHub security advisory](../../security/advisories/new) on this
  repository, or contact the maintainer directly.
- Include a description of the issue, the affected component (bounded context
  or layer), and steps to reproduce.
- You can expect an acknowledgement within a few days and an update on the
  triage outcome once the report has been assessed.

Please do not disclose the issue publicly until a fix has been released.

## Scope

FamilyOs stores personal data that is shared through a scoped graph of people
and circles. Reports touching **authorization / scoping** (a resource visible
to someone outside its scope), **authentication**, or **data isolation between
circles** are treated as the highest priority.
