# Contributing — SENG423 Group 6

The workflow is simple: **`main` always holds the last verified state**, and everyone works on their own feature branch.

## 1. Clone (once)

```bash
git clone https://github.com/benemrekartal/SENG423-Group6-IoT-Office-Network.git
cd SENG423-Group6-IoT-Office-Network
```

You need to accept the collaborator invitation first (check your e-mail or https://github.com/notifications). Sign in with `gh auth login` or Git Credential Manager. Never commit passwords or tokens.

## 2. Start work: a feature branch

```bash
git switch main
git pull
git switch -c <your-name>/<topic>      # e.g. ayse/report-section-7
```

## 3. Commit

```bash
git status                     # check what changed
git add <files>                # add specific files, not "git add ." blindly
git commit -m "Report: tighten limitations section"
```

Write short messages in the imperative. One logical change per commit.

## 4. Push and open a pull request

```bash
git push -u origin <your-name>/<topic>
gh pr create --fill            # or use the "Compare & pull request" button on GitHub
```

- Another member reviews the pull request. Merge into `main` only after the review.
- After merging, everyone runs `git switch main && git pull`.

## 5. Packet Tracer `.pkt` files — avoid overwriting each other

`.pkt` files are binary. Git **cannot merge them**: if two people change the same file, one person's work is lost.

1. **Announce before editing.** Post in the group chat "I am editing `G6_final_segmented.pkt`", or open a GitHub issue and assign it to yourself. Only one person edits a given `.pkt` at a time.
2. **Pull first.** Run `git pull` on `main` right before you open the file in Packet Tracer.
3. **Save a snapshot.** Before risky changes, save a copy to `01_PacketTracer/versions/` (e.g. `G6_v10_<change>.pkt`).
4. **Keep it short.** Commit and push the `.pkt` as soon as your change is tested, then tell the group the file is free.
5. **Re-test and record.** Re-run the affected tests from `06_Testing/G6_Test_Procedures.md`, and put the evidence in `07_Screenshots/` and `06_Testing/show_outputs/`. Never record a result you did not observe.

### If a `.pkt` conflict happens

Git marks the file as conflicted, and you must choose one whole version:

```bash
git checkout --theirs 01_PacketTracer/G6_final_segmented.pkt   # keep the version from main
# or
git checkout --ours   01_PacketTracer/G6_final_segmented.pkt   # keep your version
git add 01_PacketTracer/G6_final_segmented.pkt
git commit
```

Then redo the lost change by hand in Packet Tracer and save. If unsure, keep both: save yours under `versions/` first, then take `main`'s version.

## 6. Generated documents

- `tools/spec.js` is the single source of truth. Document sources are in `tools/docs_src/`.
- Rebuild one document at a time, e.g. `node tools/build_docs.js Report`. Install dependencies first with `cd tools && npm ci`.
- **Do not run `tools/build_all.sh` or `tools/gen_tables.js`.** They reset the results workbook to PENDING.
- Don't hand-edit generated PDF/DOCX files. Edit the source and rebuild.

## 7. Owner only: syncing from the original local project

The owner's original working folder (`G6_Office_Network_IoT/`) is kept outside this repository. To publish changes made there:

```bash
sh sync_from_workspace.sh            # default source: ../G6_Office_Network_IoT
git status && git add -A && git commit -m "Sync from working project" && git push
```

Long term, it is simpler to work directly in this repository.

## Rules

- No secrets, personal data or course materials (lecture PDFs) in the repository.
- No force-push to `main`.
- The repository stays **private** unless all three members agree otherwise.
