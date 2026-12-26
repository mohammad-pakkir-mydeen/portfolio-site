## ADDED Requirements

### Requirement: Private trace
The page SHALL show the visitor which sections they looked at and for how long. It SHALL keep this in memory only, and SHALL NOT store or send it.

#### Scenario: End of the visit
- **WHEN** the visitor reaches the contact section
- **THEN** a trace shows the time per section and what they tried

### Requirement: Career path as a climb
The page SHALL show the career path as camps on a 3D mountain, in order of time. The text SHALL be normal page text that works without 3D, and a visitor SHALL be able to skip the climb.

#### Scenario: Next camp
- **WHEN** the visitor scrolls to a camp
- **THEN** the climber arrives there and its flag goes up

#### Scenario: Skip
- **WHEN** the visitor presses "Skip the climb"
- **THEN** the page goes to the Lab
