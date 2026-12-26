## ADDED Requirements

### Requirement: Simulations that react
The Lab SHALL offer role-based access control, deletion of expired data, an assistant that uses tools, rate limiting, multi-region replication with retention, and retries with timeouts. Each SHALL respond to the visitor's input and SHALL show its state as text too.

#### Scenario: Permission without a deploy
- **WHEN** the rules are in the central service and the visitor grants a role a permission
- **THEN** the portal allows that action for the role at once

#### Scenario: Permission in the code
- **WHEN** the rules are in the code and the visitor changes a permission
- **THEN** the portal keeps the old rule until the visitor redeploys

#### Scenario: Data expires
- **WHEN** the end date of a record passes
- **THEN** the record leaves the table, a trigger starts the function, and the function deletes every file

#### Scenario: Wrong end date
- **WHEN** a record has an end date that is too late
- **THEN** the Lab shows that data is kept too long until the visitor repairs the date

#### Scenario: Assistant without tools
- **WHEN** the visitor takes the tools away and asks a question
- **THEN** the assistant says that it cannot know the answer

#### Scenario: Too many requests
- **WHEN** the visitor sends more requests than the bucket has tokens
- **THEN** the extra requests get 429 and the counts show it

#### Scenario: Regions cut off
- **WHEN** a region is cut off, both sides are changed, and the link returns
- **THEN** all regions end with the newest value

### Requirement: Honest label
The Lab SHALL say that the simulations are simplified models and not code of an employer.

#### Scenario: Visitor reads the Lab
- **WHEN** the Lab is on screen
- **THEN** that sentence is visible

### Requirement: Tested rules
The rules of each simulation SHALL be plain functions with tests.

#### Scenario: Pull request
- **WHEN** a rule is broken
- **THEN** the check of the pull request fails
