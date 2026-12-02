const EVENTS_URL = "**/api/v1/events/";
const LOCATIONS_URL = "**/api/v1/locations/";

function visitWithData(): void {
  cy.intercept("GET", EVENTS_URL, { fixture: "events.json" });
  cy.intercept("GET", LOCATIONS_URL, { fixture: "locations.json" });
  // No location permission: the map fits every house with events.
  cy.visit("/", {
    onBeforeLoad(win) {
      cy.stub(win.navigator.geolocation, "getCurrentPosition").callsFake(
        (_ok: PositionCallback, fail: PositionErrorCallback) =>
          fail({ code: 1, message: "denied" } as GeolocationPositionError),
      );
    },
  });
}

describe("Event map", () => {
  it("shows the header and a pin per house with events", () => {
    visitWithData();

    cy.contains(".bw-title", "What's coming up");
    cy.get(".bw-pin-face").should("have.length", 2).and("contain", "1");
    cy.get(".bw-dot").should("have.length", 1);
  });

  it("lists the events on the map by date", () => {
    visitWithData();

    cy.contains(".sheet-count", "2 events on the map");
    cy.get(".bw-card")
      .first()
      .should("have.attr", "data-category", "league")
      .and("contain", "Fall Classic Mixed League")
      .and("contain", "Tuesdays at 6:30 PM")
      .and("contain", "Cal Bowl, Lakewood");
  });

  it("tapping a pin shows that house's events", () => {
    visitWithData();

    cy.get(".bw-pin.is-tournament").click();
    cy.contains(".sheet-house-name", "Bowlero Fullerton");
    cy.get(".bw-card").should("have.length", 1).and("contain", "Southland Scratch Open");
    cy.contains("button", "Back").click();
    cy.get(".bw-card").should("have.length", 2);
  });

  it("tapping a card shows the event's details", () => {
    visitWithData();

    // Tapping a pin raises the sheet from its peek height.
    cy.get(".bw-pin:not(.is-tournament)").click();
    cy.contains(".bw-card", "Fall Classic Mixed League").click();
    cy.contains(".bw-details-name", "Fall Classic Mixed League");
    cy.contains(".bw-details-label", "Casual league");
    cy.contains(".bw-details-dates", "Oct 6, 2026 to Mar 30, 2027");
    cy.contains("a", "Sign up")
      .should("have.attr", "href", "https://forms.example.com/join")
      .and("have.attr", "target", "_blank");
    cy.contains("a", "Directions")
      .should("have.attr", "href")
      .and("include", "maps.apple.com");
    cy.contains("button", "Back").click();
    cy.contains(".sheet-house-name", "Cal Bowl");
    cy.get(".bw-card").should("have.length", 1);
  });

  it("filters by event type", () => {
    visitWithData();

    cy.contains(".bw-filter-button", "Tournaments").click();
    cy.get(".bw-card").should("have.length", 1).and("contain", "Southland Scratch Open");
    cy.get(".bw-dot").should("have.length", 2);
  });

  it("filters by start date", () => {
    visitWithData();

    cy.get("#date-filter-toggle").click();
    cy.get('input[name="from"]').type("2026-10-08").blur();
    cy.get(".bw-card").should("have.length", 1).and("contain", "Southland Scratch Open");
    cy.contains("#date-filter-toggle", "From Oct 8");
  });

  it("offers a retry when the API is unreachable", () => {
    cy.intercept("GET", EVENTS_URL, { statusCode: 500 });
    cy.intercept("GET", LOCATIONS_URL, { fixture: "locations.json" });
    cy.visit("/");

    cy.contains('[role="alert"]', "couldn't load the events");
    cy.intercept("GET", EVENTS_URL, { fixture: "events.json" });
    cy.contains("button", "Try again").click();

    cy.get(".bw-card").should("have.length.at.least", 1);
  });
});
