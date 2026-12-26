## ADDED Requirements

### Requirement: One place for each kind of thing
Source files SHALL live in `src/content` (all text and facts), `src/sections` (one folder per page section), `src/scenes` (everything 3D), `src/components` (parts used by several sections) and `src/hooks`.

#### Scenario: A skill is added
- **WHEN** a skill is added in `src/content/skills.ts`
- **THEN** it appears in the skill cards and in the terminal without another edit

#### Scenario: A job is added
- **WHEN** a job is added in `src/content/experience.ts`
- **THEN** it appears in the Experience section without another edit

### Requirement: Only source in Git
The repo SHALL NOT contain build output, duplicate files or personal tool settings.

#### Scenario: Site is built
- **WHEN** `npm run build` has run
- **THEN** `git status` shows no change

### Requirement: Check before publishing
Every pull request SHALL be built. Only a push to main SHALL publish the site.

#### Scenario: Pull request with a type error
- **WHEN** a pull request does not build
- **THEN** its check fails and the live site is unchanged
