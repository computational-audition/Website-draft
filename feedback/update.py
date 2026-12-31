#!/usr/bin/env python3
"""Rebuild the pages that collaborators comment on, from a checkout of PsyNet.

Run it in the Python environment that you develop PsyNet in:

    python feedback/update.py ~/Projects/psynet-gh
        "After" becomes the branch that is checked out there. "Before" stays.
    python feedback/update.py ~/Projects/psynet-gh --new website/5-pictures --old master
        Choose the branches or commits for both.
    python feedback/update.py ~/Projects/psynet-gh --pictures
        Also takes the pictures of the pages that participants see. It runs the
        demos, so PostgreSQL and Redis must run, and Node must find Playwright.

It builds from commits, in temporary worktrees, so your checkout stays as it is
and changes that you haven't committed are left out. version.json notes the
commit, so that every feedback file says what it is about. The script doesn't
publish anything: it prints the commands for that at the end.
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
LEFT_OUT = {".doctrees", "_modules", "_sources", ".buildinfo", "objects.inv"}
NOINDEX = '<meta name="robots" content="noindex">'
REFERENCE = re.compile(r"[\w@%.+/-]+\.[A-Za-z0-9]{2,5}")


def git(psynet, *arguments):
    """Run git in the checkout and return what it prints."""
    return subprocess.run(["git", "-C", str(psynet), *arguments], check=True, capture_output=True, text=True).stdout.strip()


def commit_of(psynet, name):
    """The commit of a branch, here or on a remote."""
    remotes = [f"{remote}/{name}" for remote in git(psynet, "remote").split()]
    for candidate in [name, *remotes]:
        try:
            return git(psynet, "rev-parse", "--verify", "--quiet", f"{candidate}^{{commit}}")
        except subprocess.CalledProcessError:
            continue
    raise SystemExit(f"{psynet} has no branch or commit {name}. Try: git -C {psynet} fetch --all")


def build(source, output):
    """Build the documentation of a worktree."""
    log = output.with_suffix(".log")
    # Sphinx forks to work in parallel, which macOS doesn't support reliably.
    jobs = "1" if sys.platform == "darwin" else "auto"
    with log.open("w") as file:
        done = subprocess.run(
            [sys.executable, "-m", "sphinx", "-b", "html", "-j", jobs, "docs", str(output)],
            cwd=source,
            env={**os.environ, "PYTHONPATH": str(source)},
            stdout=file,
            stderr=subprocess.STDOUT,
        )
    if done.returncode or not (output / "index.html").exists():
        end = "\n".join(log.read_text().splitlines()[-15:])
        raise SystemExit(
            f"The documentation of the {output.name} version did not build:\n\n{end}\n\n"
            "Run this script in PsyNet's Python environment. The versions before the redesign also need:\n"
            "  uv pip install pydata-sphinx-theme sphinx-inline-tabs"
        )


def copy(output, target):
    """Replace target by what the pages of a build use."""
    pages = [file for file in output.rglob("*") if file.is_file() and not LEFT_OUT & set(file.relative_to(output).parts)]
    references = set()
    for file in pages:
        if file.suffix in {".html", ".css", ".js", ".json", ".svg"}:
            references |= set(REFERENCE.findall(file.read_text(errors="ignore")))
    names = {reference.split("/")[-1] for reference in references}
    paths = {"images/" + reference.split("images/", 1)[1] for reference in references if "images/" in reference}

    def is_used(path):
        # The homepage's scripts put some names together, so that no page names those files.
        if path.parts[:2] == ("_static", "home"):
            return True
        # Most of _static/images has a twin in _images, which is the one that the pages show.
        if path.parts[:2] == ("_static", "images"):
            return path.relative_to("_static").as_posix() in paths
        return path.parts[0] not in {"_static", "_images"} or path.name in names

    if target.exists():
        shutil.rmtree(target)
    for file in pages:
        path = file.relative_to(output)
        if file.suffix == ".map" or not is_used(path):
            continue
        copied = target / path
        copied.parent.mkdir(parents=True, exist_ok=True)
        if file.suffix == ".html":
            copied.write_text(file.read_text().replace("<head>", f"<head>{NOINDEX}", 1))
        else:
            shutil.copyfile(file, copied)


def take_pictures(source, pilot, folder, psynet, temporary):
    """Run the demos of a worktree and take their pictures."""
    from PIL import Image

    raw = temporary / f"pictures-{folder.name}"
    raw.mkdir()
    modules = [str(psynet / "node_modules"), os.environ.get("NODE_PATH", "")]
    done = subprocess.run(
        ["node", str(HERE / "participants/take_pictures.js"), str(source), str(pilot), str(raw)],
        env={**os.environ, "PYTHONPATH": str(source), "NODE_PATH": os.pathsep.join(filter(None, modules))},
    )
    folder.mkdir(exist_ok=True)
    for file in raw.glob("*.png"):
        Image.open(file).convert("RGB").save(folder / f"{file.stem}.webp", quality=86, method=6)
    if done.returncode:
        print("Some pictures are missing (see above). The earlier ones stay in their place.")


def main():
    """Build both versions at the same time, then put them into the feedback page."""
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("psynet", type=Path, help="your checkout of PsyNet")
    parser.add_argument("--new", default="HEAD", help="branch or commit for “After” (default: what is checked out)")
    parser.add_argument("--old", help="branch or commit for “Before” (default: leave it as it is)")
    parser.add_argument("--pictures", action="store_true", help="also take the pictures of the pages that participants see")
    args = parser.parse_args()
    psynet = args.psynet.expanduser().resolve()
    if not (psynet / "docs/conf.py").exists():
        raise SystemExit(f"{psynet} is not a checkout of PsyNet.")
    if args.new == "HEAD" and git(psynet, "status", "--porcelain", "--untracked-files=no"):
        print("Changes that you haven't committed are left out.")

    commits = {"new": commit_of(psynet, args.new)}
    if args.old:
        commits["old"] = commit_of(psynet, args.old)
    with tempfile.TemporaryDirectory(prefix="psynet-feedback-") as folder:
        temporary = Path(folder).resolve()
        sources = {name: temporary / f"psynet-{name}" for name in commits}
        try:
            for name, commit in commits.items():
                print(f"Building the {name} version from", git(psynet, "log", "-1", "--format=%h %s", commit), flush=True)
                git(psynet, "worktree", "add", "--quiet", "--detach", str(sources[name]), commit)
            with ThreadPoolExecutor() as pool:
                list(pool.map(lambda name: build(sources[name], temporary / name), commits))
            for name in commits:
                copy(temporary / name, HERE / name)
                if args.pictures:
                    print(f"Taking the pictures of the {name} version", flush=True)
                    take_pictures(sources[name], sources["new"], HERE / "participants" / name, psynet, temporary)
        finally:
            for source in sources.values():
                if source.exists():
                    git(psynet, "worktree", "remove", "--force", str(source))

    note = HERE / "version.json"
    version = json.loads(note.read_text()) if note.exists() else {}
    version |= {"commit": commits["new"], "date": date.today().isoformat()}
    if args.old:
        version["before"] = commits["old"]
    note.write_text(json.dumps(version, indent=2) + "\n")
    root = HERE.parent
    print(
        f"\nDone. To look at it, run this and open http://localhost:8000/{HERE.name}/\n"
        f"  python3 -m http.server --directory {root}\n\n"
        "To publish it:\n"
        f"  git -C {root} add {HERE.name}\n"
        f"  git -C {root} commit -m 'Update the pages on the feedback page'\n"
        f"  git -C {root} push"
    )


if __name__ == "__main__":
    main()
