# Development Workflow

This workflow is mandatory for every development request in this repository.

## 1. Request Received
Read the user's request carefully. Identify the requested outcome, constraints, and any acceptance criteria.

## 2. Confirm Understanding
Before making changes, explain in clear language what you understand the request to mean. Identify the intended result and the scope of the work. Do not begin implementation until the request has been understood and confirmed with the user.

## 3. Inspect the Repository
Inspect the actual current repository state before editing anything:
- Read this `WORKFLOW.md` and any other relevant project instructions.
- Check the current branch, working tree, recent commits, and relevant files.
- Identify exactly which files need to be created, edited, or deleted.
- Check for existing or unfinished implementations before adding replacements.

Never assume that files, branches, or code exist. If the repository state cannot be inspected, explain the limitation and do not guess.

## 4. Implement
Make only the changes necessary to satisfy the confirmed request.
- Preserve unrelated files, code, and unfinished work.
- Avoid unnecessary deletion, rewrites, duplication, or unrelated refactoring.
- Follow the existing project structure and conventions.
- Do not introduce secrets, credentials, or private configuration into the repository.

## 5. Test
Run appropriate tests and checks for the changes made. Inspect the results and report clearly:
- **PASS** when all applicable checks succeed.
- **FAIL** when any applicable check fails or cannot be completed.

Do not claim that something passed unless it was actually tested.

## 6. Push to GitHub
Push/commit the changes to the intended GitHub branch only after the applicable tests pass. Before pushing, verify the target repository and branch and ensure unrelated changes are not included. Report the commit and push result.

## 7. If Testing Fails
Do not push failing changes. Return to Step 2:
1. Explain what failed and what needs to be corrected.
2. Confirm the revised understanding/approach.
3. Inspect the relevant repository state again.
4. Implement the necessary fix.
5. Re-test and repeat this cycle until the checks pass.

## Non-Negotiable Rules
- No implementation before explaining and confirming understanding.
- Always inspect the real repository state; never rely on assumptions.
- Preserve unrelated and unfinished work.
- Make only necessary changes.
- Never push changes that have not passed the applicable tests.
- If tests fail, return to Step 2 and resolve the issue before proceeding.
