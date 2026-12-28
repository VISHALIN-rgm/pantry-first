# Pantry First

[Open the live app](https://vishalin-rgm.github.io/pantry-first/)

A household can forget what it already bought, especially when ingredients are out of sight. Pantry First answers one question before cooking or shopping: which ingredients should I use first?

## Scope

- Add, edit, and remove ingredients with optional quantities and a household-chosen use-by date.
- Bring overdue and upcoming dates to the top, using local calendar days.
- Keep inventory in this browser. Load a fictional demo without replacing existing entries.
- Make the app runnable offline after extracting a release. Use no backend, analytics, or package installation.

The dates are planning reminders chosen by the household. Pantry First makes no determination about food safety.

## Run the release

1. Extract the ZIP to a folder.
2. Open `index.html` in a current desktop browser.
3. Select **Load demo** to try a fictional inventory, or add your own ingredient.

No installation or internet connection is required to use the app. Use the same browser and extracted folder to revisit the inventory. File URL storage behavior varies by browser. If the app reports that storage is unavailable, you can serve the directory on your computer with `python -m http.server --bind 127.0.0.1 8000` and open `http://127.0.0.1:8000`. Inventory is separate per browser origin. Clearing site data removes it.

## Develop and verify

Run `node --test` with Node.js 24 or later. The tests use the built-in runner and require no dependencies. GitHub Actions runs the suite and packages the tracked source as a runnable ZIP on pushes, pull requests, and manual runs.

See [the Codex evidence pack](evidence/CODEX.md) for decisions and verification.

## Use it with your pantry

Add one entry per package or batch you want to track. Use the reminder date to decide what to check before cooking or shopping. Choose **Use up** when an ingredient is finished, **Discard** when you throw it away, or **Remove** to delete an entry you added by mistake. **Restore** moves an entry from history back to your active inventory. Edit the quantity if only part of an ingredient was used.

History stays in the same browser as the inventory. The history counts entries, so a batch counts as one entry regardless of its quantity.
