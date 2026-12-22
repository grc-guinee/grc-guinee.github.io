"""Publie le site sur https://github.com/grc-guinee/grc-guinee.github.io (branche main).

Usage : python3 github.py "message du commit"
Relançable sans risque : chaque étape est sautée si elle est déjà faite.
"""
import subprocess
import sys

REMOTE = "https://github.com/grc-guinee/grc-guinee.github.io.git"


def git(*args, check=True):
    return subprocess.run(["git", *args], check=check, capture_output=True, text=True)


message = sys.argv[1] if len(sys.argv) > 1 else "Mise à jour du site"

if git("rev-parse", "--git-dir", check=False).returncode != 0:
    git("init")
git("add", "-A")
if git("diff", "--cached", "--quiet", check=False).returncode != 0:
    git("commit", "-m", message)
git("branch", "-M", "main")
if git("remote", "get-url", "origin", check=False).returncode != 0:
    git("remote", "add", "origin", REMOTE)
subprocess.run(["git", "push", "-u", "origin", "main"], check=True)
