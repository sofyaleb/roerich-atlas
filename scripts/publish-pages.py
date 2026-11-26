"""Publish the committed dist tree to GitHub Pages without a second working copy."""
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]

def git(*args, check=True):
    return subprocess.run(['git', *args], cwd=root, text=True, capture_output=True, check=check)

if git('branch', '--show-current').stdout.strip() != 'main':
    raise SystemExit('Run this script from the main branch.')
if git('status', '--porcelain').stdout.strip():
    raise SystemExit('Commit or set aside local changes before publishing.')

git('fetch', 'origin')
git('push', 'origin', 'main')
tree = git('rev-parse', 'HEAD:dist').stdout.strip()
head = git('rev-parse', '--short', 'HEAD').stdout.strip()
parent = git('rev-parse', '--verify', 'refs/remotes/origin/gh-pages', check=False)
args = ['commit-tree', tree, '-m', f'Publish atlas from {head}']
if parent.returncode == 0:
    args += ['-p', parent.stdout.strip()]
commit = git(*args).stdout.strip()
git('update-ref', 'refs/heads/gh-pages', commit)
git('push', 'origin', 'gh-pages')
print('Published source commit', head, 'to gh-pages. Check the GitHub Pages build.')
