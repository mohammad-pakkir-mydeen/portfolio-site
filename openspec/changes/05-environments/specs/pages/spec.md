## ADDED Requirements

### Requirement: Every part is a page
Every entry of the menu SHALL be a page with its own address. Choosing one SHALL show it at once, and nothing in between.

#### Scenario: From home to Experience
- **WHEN** the visitor chooses Experience on the first page
- **THEN** Experience appears and the climb is not shown

#### Scenario: Open a link to a page
- **WHEN** someone opens the address of the site with `#lab` at its end
- **THEN** the Lab is the first thing they see

#### Scenario: Back button
- **WHEN** the visitor goes back
- **THEN** the page before is shown at the place where they left it

### Requirement: No page blocks another
A page SHALL be shown within 0.1 seconds after its code has loaded on a usual computer. Pages SHALL load in the background before they are needed.

#### Scenario: Leave a page quickly
- **WHEN** the visitor leaves a page before its 3D scene has started
- **THEN** the scene does not start

### Requirement: Always a way on
A bar with the page before, the next page and all pages SHALL be reachable on every page. The arrow keys SHALL do the same.

#### Scenario: End of a page
- **WHEN** the visitor reaches the end of a page
- **THEN** a link to the next page is there

### Requirement: One scroll as a choice
A visitor SHALL be able to choose between one page at a time and all pages in one scroll. The choice SHALL be kept for the next visit. Addresses, menu, page bar, arrow keys and back button SHALL work in both.

#### Scenario: Change the view
- **WHEN** the visitor changes the view while reading a page
- **THEN** the same place of the same page stays on screen

#### Scenario: Read in one scroll
- **WHEN** the visitor scrolls from one page into the next
- **THEN** the menu, the address and the land follow

#### Scenario: Jump in one scroll
- **WHEN** the visitor chooses Experience on the first page
- **THEN** Experience appears at once, without scrolling through the climb
