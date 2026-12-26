import { expect, test } from "@jest/globals";
import { isAboutRemovedDetails } from "../src/lib/removedDetails.js";

test.each([
  "Add a link to your GitHub so the team can see your code.",
  "Include links to your live projects",
  "Add your LinkedIn profile at the top.",
  "Portfolio",
  "Online portfolio",
  "GitHub profile",
  "Personal website",
  "Add the project URL below the title.",
  "Put your email and phone number at the top.",
  "Add your contact details.",
  "Write your name in a bigger font.",
])("links and contact details: %s", (text) => {
  expect(isAboutRemovedDetails(text)).toBe(true);
});

test.each([
  "Show how you used GitHub Actions to run your tests.",
  "Say how you linked the API to the database.",
  "Mention the linked list you wrote in C.",
  "Add the email validation to the line about your form.",
  "Say that the course list works on phones.",
  "Describe how you address accessibility problems.",
  "Portfolio management",
  "Link building",
  "GitHub Pages",
  "Name the tests you wrote for the website of Adatum.",
])("everything else: %s", (text) => {
  expect(isAboutRemovedDetails(text)).toBe(false);
});
