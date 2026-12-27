@echo off
setlocal

cd /d "%~dp0"

echo.
echo === Ark Project website one-click push ===
echo.

git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
  echo This folder is not a git repository.
  pause
  exit /b 1
)

for /f "delims=" %%b in ('git branch --show-current') do set "BRANCH=%%b"
if "%BRANCH%"=="" (
  echo Could not detect the current branch.
  pause
  exit /b 1
)

echo Current branch: %BRANCH%
echo.
git status --short
echo.

set "MSG=%~1"
if "%MSG%"=="" set /p "MSG=Commit message (Enter = Update website): "
if "%MSG%"=="" set "MSG=Update website"

git add index.html styles.css script.js README.md assets push-to-github.bat
git diff --cached --quiet
if errorlevel 1 (
  git commit -m "%MSG%"
  if errorlevel 1 (
    echo Commit failed.
    pause
    exit /b 1
  )
) else (
  echo No file changes to commit. Pushing current branch anyway.
)

git push -u origin %BRANCH%
if errorlevel 1 (
  echo Push failed. Check your GitHub login or network connection.
  pause
  exit /b 1
)

echo.
echo Done. Pushed branch: %BRANCH%
pause
