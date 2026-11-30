const EVENTS_URL = "**/api/v1/events/";

describe("Event board", () => {
  it("shows the header", () => {
    cy.intercept("GET", EVENTS_URL, { body: [] });
    cy.visit("/");

    cy.contains(".bw-title", "What's coming up");
  });

  it("lists events by date and filters by category", () => {
    cy.intercept("GET", EVENTS_URL, { fixture: "events.json" });
    cy.visit("/");

    cy.get(".bw-card").should("have.length", 2);
    cy.get(".bw-card")
      .first()
      .should("have.attr", "data-category", "league")
      .and("contain", "Fall Classic Mixed League")
      .and("contain", "Tuesdays at 6:30 PM")
      .and("contain", "Cal Bowl, Lakewood");
    cy.get(".bw-card")
      .last()
      .should("have.attr", "data-category", "tournament")
      .and("contain", "Southland Scratch Open");

    cy.contains(".bw-filter-button", "Tournaments").click();
    cy.get(".bw-card")
      .should("have.length", 1)
      .and("contain", "Southland Scratch Open");
  });

  it("offers a retry when the API is unreachable", () => {
    cy.intercept("GET", EVENTS_URL, { statusCode: 500 });
    cy.visit("/");

    cy.contains('[role="alert"]', "couldn't load the events");
    cy.intercept("GET", EVENTS_URL, { fixture: "events.json" });
    cy.contains("button", "Try again").click();

    cy.get(".bw-card").should("have.length", 2);
  });
});
