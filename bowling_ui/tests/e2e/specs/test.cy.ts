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
  it("shows a pin per house with events and a dot for one without", () => {
    visitWithData();

    cy.get(".bw-pin-face").should("have.length", 2).and("contain", "1");
    cy.get(".bw-dot").should("have.length", 1);
    cy.contains(".sb-live-text", "houses in view");
  });

  it("lists the events in view in the sheet", () => {
    visitWithData();

    cy.contains(".sheet-count", "2 events in view");
    cy.get(".sb-card")
      .first()
      .should("have.attr", "data-category", "league")
      .and("contain", "Fall Classic Mixed League")
      .and("contain", "Cal Bowl · Lakewood");
  });

  it("tapping a pin shows that house's events", () => {
    visitWithData();

    cy.get(".bw-pin.is-tournament").click();
    cy.contains(".sheet-house-name", "Bowlero Fullerton");
    cy.get(".sb-card").should("have.length", 1).and("contain", "Southland Scratch Open");
    cy.contains("button", "In view").click();
    cy.get(".sb-card").should("have.length", 2);
  });

  it("filters by event type", () => {
    visitWithData();

    cy.get("#filter-toggle").click();
    cy.contains(".filter-type", "league").click();
    cy.get(".sb-card").should("have.length", 1).and("contain", "Southland Scratch Open");
    cy.get(".bw-dot").should("have.length", 2);
  });

  it("offers a retry when the API is unreachable", () => {
    cy.intercept("GET", EVENTS_URL, { statusCode: 500 });
    cy.intercept("GET", LOCATIONS_URL, { fixture: "locations.json" });
    cy.visit("/");

    cy.contains('[role="alert"]', "Couldn't reach the event board");
    cy.intercept("GET", EVENTS_URL, { fixture: "events.json" });
    cy.contains("button", "Retry").click();

    cy.get(".sb-card").should("have.length.at.least", 1);
  });
});
