## ADDED Requirements

### Requirement: Facts come from the CV
Every job, date, number and skill on the page SHALL match Mohammad's current CV. Work that is not finished SHALL be described as such.

#### Scenario: Feather Ask
- **WHEN** the page describes Feather Ask
- **THEN** it says that it is pre-production

### Requirement: Latest job first
Experience SHALL list jobs from newest to oldest, each with company, role, dates and what was done.

#### Scenario: Visitor opens Experience
- **WHEN** the visitor reaches Experience
- **THEN** BISquared Consulting comes before Amazon

### Requirement: All skills are visible
Every technical skill in the CV SHALL be on the page as text.

#### Scenario: Device without 3D
- **WHEN** 3D cannot be shown
- **THEN** every skill can still be read
