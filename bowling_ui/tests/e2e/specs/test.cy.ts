const EVENTS_URL = "**/api/v1/events/";

describe("Event board", () => {
  it("shows the header", () => {
    cy.intercept("GET", EVENTS_URL, { body: [] });
    cy.visit("/");

    cy.contains(".bw-title", "What's coming up");
  });

  it("splits events into tournaments and weekly leagues", () => {
    cy.intercept("GET", EVENTS_URL, { fixture: "events.json" });
    cy.visit("/");

    cy.get(".bw-card").should("have.length", 2);
    cy.get(".bw-section")
      .first()
      .should("contain", "Tournaments")
      .find(".bw-card")
      .should("have.attr", "data-category", "tournament")
      .and("contain", "Southland Scratch Open");
    cy.get(".bw-section")
      .last()
      .should("contain", "Weekly leagues")
      .find(".bw-card")
      .should("have.attr", "data-category", "league")
      .and("contain", "Fall Classic Mixed League")
      .and("contain", "Cal Bowl, Lakewood")
      .and("contain", "Every");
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
