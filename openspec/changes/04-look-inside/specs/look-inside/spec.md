## ADDED Requirements

### Requirement: Extras never block the content
The terminal, command menu, inspector and 3D SHALL be extras. Everything about Mohammad SHALL be reachable by plain scrolling.

#### Scenario: Visitor ignores the extras
- **WHEN** a visitor only scrolls
- **THEN** all jobs, projects, skills and contact links are readable

### Requirement: Real numbers
The inspector SHALL show measured values of the open page and SHALL NOT invent any.

#### Scenario: No 3D on screen
- **WHEN** no scene is drawing
- **THEN** the inspector shows 0 draw calls

### Requirement: Works without a mouse
The command menu and windows SHALL open and close with the keyboard, and reduced motion SHALL turn off moving effects.

#### Scenario: Keyboard only
- **WHEN** the visitor presses Ctrl K, types "terminal" and presses Enter
- **THEN** the terminal opens with the cursor in it, and Escape closes it
