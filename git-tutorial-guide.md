---
layout: layouts/post.njk
title: "Git From Zero: A Practical Tutorial & Cheatsheet"
description: "A hands-on Git tutorial that takes you from your first commit to branching, remotes, rebasing, and undoing mistakes, with an in-browser terminal and live commit graph to practise in. Ends with a cheatsheet."
date: 2026-12-18
tags: ["posts", "git", "tools", "guide"]
---

**Git** is the version control system almost every software project uses. It is also famous for confusing people: the commands have odd names, the same command does three different things depending on its flags, and the error messages assume you already know how it works.

The good news is that the model underneath is small. Once you understand four ideas (commits, the staging area, branches, and remotes), most commands stop being magic words and become obvious consequences.

This tutorial builds that model first and then walks through the commands you will use every day, the ones you will use every month, and the ones that get you out of trouble. It ends with a [cheatsheet](#cheatsheet) you can come back to.

You don't need to install anything to follow along. There is a [practice terminal](#practice-lab) built into this page, with a commit graph that redraws as you type, and most sections end with a short exercise you can do in it.

---

## What Git Actually Does

Git records **snapshots** of a folder over time. Each snapshot is called a **commit**. A commit contains:

* the complete state of every tracked file at that moment,
* a message describing the change,
* the author and the date,
* a pointer to the commit (or commits) that came before it.

That last item is the important one. Because every commit points at its parent, the commits form a chain, and that chain is your project's history.

Three things follow from this:

1. **You can go back.** Any past snapshot can be inspected or restored.
2. **You can work in parallel.** Two chains can grow from the same commit and be joined later.
3. **It is all local.** The full history lives in a hidden `.git` folder in your project. You do not need a server or a network connection to commit, branch, or look at history.

Git and GitHub are not the same thing. **Git** is the tool on your machine. **GitHub**, GitLab, Codeberg and others are websites that host copies of Git repositories and add collaboration features on top.

---

## Core Concepts: The Three Areas

A file in a Git project lives in up to three places at once. Nearly every command moves changes between them.

```mermaid
graph LR
    A["Working directory<br/>(the files you edit)"] -- "git add" --> B["Staging area<br/>(the next commit, in draft)"]
    B -- "git commit" --> C["Repository<br/>(the saved history)"]
    C -- "git restore / git switch" --> A
```

* **Working directory:** The ordinary files on your disk. This is where you edit.
* **Staging area** (also called the **index**): A draft of your next commit. You choose which changes go into it.
* **Repository:** The saved commits inside `.git`.

The staging area is the part newcomers find strange. It exists so that a commit can contain *some* of your changes instead of all of them. If you fixed a bug and also reformatted a file while you were there, you can stage and commit them separately, and the history stays readable.

---

## Getting Started

### 1. Installation

* **macOS:** `brew install git` (or install the Xcode command line tools)
* **Ubuntu/Debian:** `sudo apt install git`
* **Fedora:** `sudo dnf install git`
* **Arch Linux:** `sudo pacman -S git`
* **Windows:** install [Git for Windows](https://git-scm.com/download/win), which includes Git Bash

Check that it works:

```bash
git --version
```

### 2. Tell Git Who You Are

Every commit records a name and an email address. Set them once:

```bash
git config --global user.name "Ada Lovelace"
git config --global user.email "ada@example.com"
git config --global init.defaultBranch main
```

The third line makes new repositories start on a branch called `main`, which is what hosting sites expect.

`--global` writes to `~/.gitconfig` and applies to every repository on your machine. Run the same command without it inside a repository to override a setting for that project only.

### 3. Create a Repository

```bash
mkdir git-playground
cd git-playground
git init
```

`git init` creates the `.git` folder. That folder *is* the repository. Delete it and the history is gone; the rest of the folder is just files.

If the project already exists somewhere else, you copy it instead:

```bash
git clone https://github.com/user/project.git
```

---

<h2 id="practice-lab">Practice Lab</h2>

The terminal below is a small Git simulator that runs in your browser. Click it and type `git status` or `git log --oneline`. Above the prompt, the lab draws the three areas from the diagram above and the commit graph, and both update after every command.

<link rel="stylesheet" href="/assets/git-lab/git-lab.css?v={{ buildId }}">
<div id="git-lab" class="tex2jax_ignore"><noscript>The practice terminal needs JavaScript. Everything else in this tutorial works without it.</noscript></div>
<script type="module" src="/assets/git-lab/git-lab.js?v={{ buildId }}"></script>

A few things to know before you start:

* **Exercises:** Most sections below end with a practice box. Press its start button and the lab docks beside the text (or along the bottom of a narrow window), so you can read and type at the same time. Tasks tick themselves off as you complete them. **Hint** shows the command if you get stuck, and clicking a command in the hint types it for you.
* **The graph:** Each dot is a commit, newest at the top. The labels are branches, and the filled one marked `HEAD →` is where you are. Commits that no branch reaches any more are drawn faded, which makes it easy to see what `reset` and `rebase` really do.
* **It is a simulation:** It answers the common commands the way Git does, with the same messages, but it is not a real shell. There is no text editor, so you write files with `echo "text" > file` (or `>>` to add a line) and commit with `-m`. Interactive commands such as `git add -p` and `git rebase -i` are not included. Type `help` to see what it understands.
* **Keyboard:** `Up` and `Down` recall earlier commands and `Tab` completes file and branch names.

---

## The Everyday Loop

Most of your time in Git is one loop: edit, look, stage, commit.

### 1. Make a Change and Look at It

```bash
echo "# Git playground" > README.md
git status
```

`git status` is the command to run whenever you are unsure what is going on. It tells you which branch you are on, what is staged, what is changed but not staged, and which files Git has never seen (**untracked**). It usually suggests the next command too.

### 2. Stage It

```bash
git add README.md
```

Useful variations:

| Command | What it stages |
| :--- | :--- |
| `git add <file>` | One file |
| `git add <folder>` | Everything under a folder |
| `git add .` | Everything under the current folder |
| `git add -A` | Every change in the whole repository |
| `git add -p` | Lets you pick individual chunks of each file, one by one |

`git add -p` is worth learning early. It shows each change and asks `y` or `n`, which doubles as a review of your own work before you commit it.

### 3. Commit It

```bash
git commit -m "Add README"
```

Without `-m`, Git opens your editor so you can write a longer message. A good message has a short summary line (about 50 characters, written like an instruction: "Fix login redirect", not "fixed stuff"), then a blank line, then any explanation of *why* the change was made. The diff already shows *what* changed.

### 4. See What You Did

```bash
git log
git log --oneline
git log --oneline --graph --all
```

The last form draws the history as a graph with every branch on it. You will use it constantly once branches are involved.

To see changes that are not committed yet:

| Command | Compares |
| :--- | :--- |
| `git diff` | Working directory against the staging area (what you have not staged) |
| `git diff --staged` | Staging area against the last commit (what you are about to commit) |
| `git diff HEAD` | Working directory against the last commit (everything uncommitted) |
| `git show <commit>` | One commit: its message and its changes |

### Ignoring Files

Build output, dependencies, editor settings, and secrets do not belong in history. List them in a file called `.gitignore` at the root of the project:

```text
node_modules/
dist/
*.log
.env
```

Commit the `.gitignore` file itself. Note that it only affects **untracked** files. If a file is already committed, ignoring it does nothing until you stop tracking it:

```bash
git rm --cached .env
```

This removes the file from Git but leaves it on your disk. It stays in older commits, though, so a password that was committed once should be treated as leaked and changed.

<div class="git-exercise tex2jax_ignore" data-lab="first"></div>

---

## Branches

### What a Branch Is

A branch is not a copy of your project. It is a **name that points at one commit**. That is all. When you commit on a branch, the name moves forward to the new commit.

There is one more pointer, called **HEAD**, which marks where *you* are. Normally HEAD points at a branch, and that is the branch your next commit will extend.

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch feature
    checkout feature
    commit id: "C"
    commit id: "D"
    checkout main
    commit id: "E"
```

Here `main` points at `E` and `feature` points at `D`. They share the history up to `B`. Because a branch is only a pointer, creating one is instant and costs nothing, which is why Git workflows use so many of them.

### Working With Branches

| Action | Command |
| :--- | :--- |
| List branches | `git branch` |
| Create a branch and switch to it | `git switch -c <name>` |
| Switch to an existing branch | `git switch <name>` |
| Switch back to the previous branch | `git switch -` |
| Rename the current branch | `git branch -m <new_name>` |
| Delete a merged branch | `git branch -d <name>` |
| Delete a branch even if unmerged | `git branch -D <name>` |

You will see `git checkout <name>` and `git checkout -b <name>` in older tutorials. They still work. `git switch` and `git restore` were added later to split the many jobs of `checkout` into two commands with clearer names.

Switching branches rewrites the files in your working directory to match the branch. If you have uncommitted changes that would be overwritten, Git refuses and tells you to commit or stash them first.

### Merging

When the work on a branch is finished, you bring it into another branch with `git merge`. You always merge *into* the branch you are on:

```bash
git switch main
git merge feature
```

Two things can happen.

**Fast-forward.** If `main` has not moved since `feature` branched off, there is nothing to combine. Git slides the `main` pointer forward to where `feature` is. No new commit is created.

**Merge commit.** If both branches have new commits, Git creates a commit with two parents that joins them:

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch feature
    checkout feature
    commit id: "C"
    commit id: "D"
    checkout main
    commit id: "E"
    merge feature id: "M"
```

<div class="git-exercise tex2jax_ignore" data-lab="branches"></div>

### Merge Conflicts

Git merges changes automatically when they touch different parts of the code. When both branches changed the **same lines**, it stops and asks you to decide. This is a conflict. It is routine, not a failure.

`git status` lists the conflicted files. Inside each one, Git marks the two versions:

```text
<<<<<<< HEAD
const timeout = 30;
=======
const timeout = 60;
>>>>>>> feature
```

The top part is the branch you are on, the bottom part is the branch you are merging in. To resolve it:

1. Edit the file so it contains what you actually want, and delete the three marker lines.
2. Stage the file with `git add <file>`.
3. When every conflict is resolved, run `git commit` to finish the merge.

If you get lost, `git merge --abort` puts everything back the way it was before the merge started.

In the lab there is no editor to open the file in. Use `git checkout --theirs <file>` or `git checkout --ours <file>` to take one side whole (both are real Git commands), or overwrite the file with `echo`.

<div class="git-exercise tex2jax_ignore" data-lab="conflict"></div>

---

## Working With Remotes

A **remote** is another copy of the repository, usually on a hosting site. When you clone a project, Git names the place you cloned from `origin`.

```bash
git remote -v
```

Your repository keeps a read-only record of where each remote branch was the last time you talked to the server. These are **remote-tracking branches**, with names like `origin/main`. They explain messages such as "Your branch is ahead of 'origin/main' by 2 commits".

### Fetch, Pull, Push

| Command | What it does |
| :--- | :--- |
| `git fetch` | Downloads new commits and updates `origin/*`. Does not touch your branches or files. |
| `git pull` | `git fetch`, then merges `origin/<branch>` into your current branch. |
| `git pull --rebase` | `git fetch`, then replays your local commits on top of the remote ones (see [Rebase](#rebase)). |
| `git push` | Uploads your commits and moves the branch on the remote. |

`git fetch` is always safe. If you want to see what your colleagues did before letting it touch your work, fetch and then look:

```bash
git fetch
git log --oneline main..origin/main
```

### Publishing a Branch

The first time you push a new branch, tell Git which remote branch it belongs to:

```bash
git push -u origin feature
```

`-u` links the two, so from then on plain `git push` and `git pull` work on that branch.

### When a Push Is Rejected

If someone else pushed to the same branch first, your push is rejected, because accepting it would throw away their commits. Bring their work in and try again:

```bash
git pull --rebase
git push
```

### The Pull Request Workflow

Most teams, and almost all open source projects, work like this:

1. Update `main`: `git switch main` then `git pull`.
2. Create a branch: `git switch -c fix-login-redirect`.
3. Commit your work on that branch.
4. Push it: `git push -u origin fix-login-redirect`.
5. Open a **pull request** (GitHub) or **merge request** (GitLab) on the website and ask for review.
6. Push more commits to the same branch to respond to feedback.
7. Once it is merged, delete the branch and update your `main`.

A pull request is a feature of the hosting site, not of Git. Underneath, it is a request to merge one branch into another.

The lab has a pretend remote with a colleague who has already pushed a commit you do not have:

<div class="git-exercise tex2jax_ignore" data-lab="remotes"></div>

---

## Undoing Things

This is the part of Git that people fear, and the reason is that there are several kinds of "undo" and the right one depends on where the change is.

| Situation | Command |
| :--- | :--- |
| Throw away uncommitted edits to a file | `git restore <file>` |
| Unstage a file but keep the edits | `git restore --staged <file>` |
| Fix the last commit's message | `git commit --amend` |
| Add a forgotten file to the last commit | `git add <file>` then `git commit --amend --no-edit` |
| Undo the last commit, keep its changes staged | `git reset --soft HEAD~1` |
| Undo the last commit, keep its changes unstaged | `git reset HEAD~1` |
| Undo the last commit and delete its changes | `git reset --hard HEAD~1` |
| Undo a commit that is already pushed | `git revert <commit>` |
| Delete untracked files | `git clean -n` to preview, then `git clean -fd` |

`HEAD~1` means "the commit before the one I am on". `HEAD~3` is three commits back.

### Reset Versus Revert

These two are easy to mix up and they are opposites in spirit.

* **`git reset`** moves your branch pointer backwards. The commits after it drop out of the branch as if they never happened. It **rewrites history**.
* **`git revert`** creates a **new commit** that applies the opposite change. History only grows.

The rule: use `reset` and `--amend` for commits that exist only on your machine. Use `revert` for anything other people may already have pulled. Rewriting shared history forces everyone else to repair their copies.

### The Commands That Really Delete

Git is very hard to lose **committed** work in. Uncommitted work is another matter. These discard changes that were never saved anywhere, and there is no way back:

* `git restore <file>`
* `git reset --hard`
* `git clean -fd`

Read `git status` before running any of them.

### The Safety Net: Reflog

Git keeps a private log of every position HEAD has been in: every commit, switch, reset, merge, and rebase.

```bash
git reflog
```

```text
a1b2c3d HEAD@{0}: reset: moving to HEAD~1
9f8e7d6 HEAD@{1}: commit: Add payment form
4c5d6e7 HEAD@{2}: checkout: moving from main to feature
```

If you reset away a commit by mistake, or a rebase goes wrong, the old commit is still listed here. Get it back with:

```bash
git reset --hard 9f8e7d6
```

or put a new branch on it with `git branch rescue 9f8e7d6`. Entries are kept for at least 30 days by default, so "I destroyed my work" is nearly always recoverable, as long as that work had been committed.

<div class="git-exercise tex2jax_ignore" data-lab="undo"></div>

---

## Stashing

You are halfway through a change and need to switch branches for something urgent. The work is not ready to commit. **Stash** puts it aside and gives you a clean working directory:

| Command | What it does |
| :--- | :--- |
| `git stash` | Saves tracked changes and reverts the files |
| `git stash -u` | Same, and also includes untracked files |
| `git stash list` | Shows saved stashes |
| `git stash pop` | Re-applies the latest stash and removes it from the list |
| `git stash apply` | Re-applies the latest stash and keeps it in the list |
| `git stash drop` | Deletes the latest stash |

Stashes are easy to forget about. If the work will sit for more than an hour or two, a commit on a branch with the message "WIP" is safer and easier to find.

<div class="git-exercise tex2jax_ignore" data-lab="stash"></div>

---

<h2 id="rebase">Rebase</h2>

Rebase is the other way to combine branches. Where a merge joins two lines of history with a merge commit, a rebase **moves your commits** so that they start from a different place.

```bash
git switch feature
git rebase main
```

This takes the commits that are on `feature` but not on `main`, and replays them one at a time on top of the latest `main`. The result is a straight line, as if you had started your work today.

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    commit id: "E"
    branch feature
    checkout feature
    commit id: "C'"
    commit id: "D'"
```

The replayed commits are **new commits** with new IDs (shown as `C'` and `D'`). The originals are abandoned. That is why the one rule of rebase exists:

> **Do not rebase commits that other people are building on.** Rebase your own unmerged branch as much as you like. Leave shared branches such as `main` alone.

If a commit conflicts while being replayed, Git pauses. Resolve it the same way as a merge conflict, then:

```bash
git add <file>
git rebase --continue
```

`git rebase --abort` returns you to where you started.

After rebasing a branch you had already pushed, a normal push is rejected because the histories differ. Use:

```bash
git push --force-with-lease
```

Unlike plain `--force`, this refuses to overwrite the remote branch if someone else has pushed to it since your last fetch.

<div class="git-exercise tex2jax_ignore" data-lab="rebase"></div>

### Interactive Rebase

`git rebase -i` lets you edit a series of commits before sharing them. To clean up your last four commits:

```bash
git rebase -i HEAD~4
```

Git opens an editor with one line per commit, oldest first:

```text
pick 4c5d6e7 Add payment form
pick 9f8e7d6 Fix typo
pick a1b2c3d Add validation
pick e4f5a6b Fix typo again
```

Change the word at the start of a line to change what happens to that commit:

| Word | Effect |
| :--- | :--- |
| `pick` | Keep the commit as it is |
| `reword` | Keep the changes, edit the message |
| `squash` | Combine into the commit above, and merge the messages |
| `fixup` | Combine into the commit above, and discard this message |
| `edit` | Stop here so you can change the commit |
| `drop` | Delete the commit |

You can also reorder the lines to reorder the commits. Save and close the editor, and Git does the rest.

### Merge or Rebase?

Both are correct, and teams argue about it endlessly. A workable default:

* **Rebase** to update your own feature branch onto the latest `main`, and to tidy your commits before review.
* **Merge** to bring a finished feature branch into `main`.

---

## Useful Configuration

Settings live in `~/.gitconfig`. You can edit the file directly or use `git config --global`. These are small changes that pay off quickly:

```ini
[user]
    name = Ada Lovelace
    email = ada@example.com

[init]
    defaultBranch = main

[pull]
    # Replay local commits on top of fetched ones instead of creating merge commits
    rebase = true

[push]
    # Make a plain "git push" on a new branch set up its upstream automatically
    autoSetupRemote = true

[fetch]
    # Remove origin/* entries for branches that were deleted on the server
    prune = true

[merge]
    # Show the original text between the two sides of a conflict
    conflictStyle = zdiff3

[rerere]
    # Remember how you resolved a conflict and reuse it next time
    enabled = true

[alias]
    st = status -sb
    lg = log --oneline --graph --all --decorate
    last = log -1 HEAD --stat
    unstage = restore --staged
```

With the aliases above, `git lg` draws the whole graph and `git st` gives a compact status.

---

<h2 id="cheatsheet">The Git Cheatsheet</h2>

### Setup

| Command | Description |
| :--- | :--- |
| `git init` | Create a repository in the current folder |
| `git clone <url>` | Copy an existing repository |
| `git config --global user.name "<name>"` | Set your name |
| `git config --global user.email "<email>"` | Set your email |

### Everyday

| Command | Description |
| :--- | :--- |
| `git status` | What is changed, staged, and untracked |
| `git add <file>` | Stage a file |
| `git add -p` | Stage chunk by chunk |
| `git commit -m "<message>"` | Commit what is staged |
| `git diff` | Show unstaged changes |
| `git diff --staged` | Show staged changes |
| `git log --oneline --graph --all` | Show history as a graph |
| `git show <commit>` | Show one commit |

### Branches

| Command | Description |
| :--- | :--- |
| `git branch` | List branches |
| `git switch -c <name>` | Create a branch and switch to it |
| `git switch <name>` | Switch to a branch |
| `git switch -` | Switch to the previous branch |
| `git merge <name>` | Merge a branch into the current one |
| `git merge --abort` | Cancel a merge in progress |
| `git branch -d <name>` | Delete a merged branch |
| `git rebase <name>` | Replay the current branch on top of another |
| `git rebase -i HEAD~<n>` | Edit the last n commits |

### Remotes

| Command | Description |
| :--- | :--- |
| `git remote -v` | List remotes |
| `git fetch` | Download new commits without changing your branches |
| `git pull` | Fetch and integrate into the current branch |
| `git push` | Upload the current branch |
| `git push -u origin <name>` | Publish a new branch |
| `git push --force-with-lease` | Overwrite the remote branch after a rebase, safely |
| `git push origin --delete <name>` | Delete a branch on the remote |

### Undo

| Command | Description |
| :--- | :--- |
| `git restore <file>` | Discard uncommitted edits to a file |
| `git restore --staged <file>` | Unstage a file |
| `git commit --amend` | Change the last commit |
| `git reset --soft HEAD~1` | Undo the last commit, keep the changes staged |
| `git reset --hard HEAD~1` | Undo the last commit and delete the changes |
| `git revert <commit>` | Add a commit that undoes another |
| `git reflog` | List where HEAD has been, to recover lost commits |

### Stash

| Command | Description |
| :--- | :--- |
| `git stash` | Put uncommitted changes aside |
| `git stash -u` | Also include untracked files |
| `git stash list` | List stashes |
| `git stash pop` | Bring the latest stash back |

---

## Pro-Tips for Power Users

1. **`git bisect`:** When something used to work and now does not, bisect finds the commit that broke it. Run `git bisect start`, mark the current commit with `git bisect bad` and an old working one with `git bisect good <commit>`. Git checks out a commit halfway between; you test it and answer `good` or `bad`. A thousand commits take about ten steps. Finish with `git bisect reset`.
2. **`git worktree`:** Check out a second branch into a separate folder without cloning again: `git worktree add ../project-hotfix hotfix`. Both folders share one repository, so you can fix a bug on one branch while a long test run continues on another.
3. **`git cherry-pick <commit>`:** Copies a single commit onto your current branch. Useful for bringing one fix from `main` into a release branch.
4. **`git blame <file>`:** Shows which commit last changed each line. Follow it with `git show <commit>` to read why. `git log -S "some text"` goes further and finds every commit that added or removed that text.
5. **`git commit --fixup <commit>`:** Records a small correction marked as belonging to an earlier commit. `git rebase -i --autosquash` then folds each fixup into its target automatically.

---

## Where to Go From Here

Everything above rests on the same few ideas: commits are snapshots that point at their parents, branches and HEAD are pointers to commits, and the staging area is a draft of the next commit. When a command surprises you, ask which pointer it moved and which of the three areas it changed. The answer usually explains the behaviour.

For reference, the free [Pro Git book](https://git-scm.com/book) covers all of this in depth, and `git help <command>` opens the manual for any command.

Now open a real terminal, make a folder, run `git init`, and break something on purpose. With `git reflog` behind you, it is hard to do real damage.
