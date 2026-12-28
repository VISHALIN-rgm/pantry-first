# Codex evidence

## Understand

I chose household food waste as the problem and focused on ingredients forgotten before a meal or shopping trip. This is a product hypothesis. No household interviews or impact measurements were performed.

## Plan

The first release needs one inventory screen, date-based priority, local persistence, and a fictional demo. A static browser app makes the release runnable without an account or server. Dates are compared as calendar days so timezone and daylight-saving offsets do not affect priority.

## Build

Implemented the static interface using HTML, CSS, and JavaScript. The entry form supports adding, editing, and removing ingredients. The inventory sorts by reminder date and highlights dates within three days or already past. A fictional demo is available when the inventory is empty.

## Test

Ran six passing tests with Node.js 26.15.1 through the built-in test runner. Coverage includes invalid dates, leap day, date boundaries, priority labels, sorting without mutating input, and malformed saved data. Both browser scripts passed Node syntax checks. On the deployed site, Codex added a fictional ingredient, reloaded and verified persistence, saved a quantity edit, and removed the test entry.

## Review

Codex reviewed the source locally. The review checked that inventory text is rendered using textContent, date arithmetic uses local calendar dates, and corrupt stored data is preserved. The review found that rerendering on every window focus could discard a focused list button. The fix refreshes the list on focus only when the calendar date changes. There was no separate reviewer or GitHub pull request review.

## Document

README.md documents the product, offline setup, browser storage behavior, and test command. AGENTS.md records repository instructions for future Codex work.

## Ship

Prepared a tagged v1.0.0 runnable ZIP containing tracked files and a separate Git bundle containing the commit history. To run the release, extract the ZIP and open index.html. Pushed main and v1.0.0 to the [public GitHub repository](https://github.com/VISHALIN-rgm/pantry-first). Enabled GitHub Pages from the root of main and verified the [live app](https://vishalin-rgm.github.io/pantry-first/). No challenge portal submission has been verified.

## Automate

Added a GitHub Actions workflow to run tests and package the project on pushes, pull requests, and manual runs. The underlying commands were exercised locally. The hosted test and package job could not start because GitHub reported an account billing lock. GitHub Pages deployed successfully.

## Codex capabilities and model

- Codex desktop with GPT-6 was used to scope the problem, write and revise the app, prepare tests and documentation, and review the release files.
- Codex shell tools ran Node, Git, tests, and packaging commands. The in-app browser checked GitHub access.
- No subagents or separate models were used. All inventory examples are fictional. The project uses no application credentials or external services.
- The first commit records the project start. The workshop date was not provided, so eligibility within the one-month window could not be verified.

## Everyday-use update

Added used and discarded history with a restore action. Existing inventory records remain readable. Ran seven passing tests, including a regression test for mixed active and historical entries.
