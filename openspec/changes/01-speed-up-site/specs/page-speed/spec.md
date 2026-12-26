## ADDED Requirements

### Requirement: Text before 3D
The page SHALL show the name, title and buttons without waiting for the 3D library, a model or lighting.

#### Scenario: Slow connection
- **WHEN** the page is opened at 4 Mbps with the processor slowed 4 times
- **THEN** the name and buttons are visible within 3 seconds, the opening animation included

#### Scenario: 3D fails
- **WHEN** a model cannot be downloaded or the browser has no 3D support
- **THEN** all text, links and buttons still work

### Requirement: Small first download
The page SHALL download less than 1.5 MB before the visitor scrolls, and SHALL load the 3D of a section only when the visitor gets near it.

#### Scenario: Visitor reads only the first screen
- **WHEN** the page is opened and not scrolled
- **THEN** only the model of the first screen is downloaded

### Requirement: No work off screen
A 3D scene SHALL draw only while it is on screen.

#### Scenario: Scrolled past the avatar
- **WHEN** no scene is on screen
- **THEN** no scene draws

### Requirement: Nothing from other websites
The page SHALL load its fonts, models, lighting and code only from its own address.

#### Scenario: Page is opened
- **WHEN** the page is opened and scrolled to the end
- **THEN** no request goes to another host

### Requirement: Short opening animation
The opening animation SHALL take at most 2 seconds, SHALL play once per browser tab, and SHALL end at once on a click or key press.

#### Scenario: Slow start
- **WHEN** the page needed more than 0.8 seconds to start
- **THEN** the opening animation is not shown

#### Scenario: Visitor asks for less motion
- **WHEN** the system setting for reduced motion is on
- **THEN** the opening animation is not shown
