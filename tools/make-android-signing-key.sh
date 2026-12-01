#!/usr/bin/env bash
# Creates this fork's own signing key for the phone app and stores it as the repository secret PHONE_APP_SIGNING_KEY,
# which fork-release.yml signs the phone app with.
#
# Why: Android updates an app only with one signed by the same key. Upstream signs its app with its own key, so a phone
# app built from this fork (its panel's look and widgets are inside the app) needs a key of its own, the same for every
# release. Switching once means uninstalling upstream's app on the phone (setup.sh --replace-app does it).
#
# Run it once, on your Mac:
#
#   curl -fsSL https://raw.githubusercontent.com/llmXmll/phonebox/main/tools/make-android-signing-key.sh | bash
#   tools/make-android-signing-key.sh [--out DIR] [--repo OWNER/NAME] [--no-upload]
#
# Writes DIR/phonebox-phone-app.p12 and DIR/phonebox-phone-app.password (DIR defaults to ~/PhoneBox-phone-app-key).
# Keep that folder: a lost key means uninstalling the phone app once more. When the key is already there, it is not
# replaced; running the script again only stores the same key as the secret again.
#
# The secret is set with the GitHub CLI (gh) when it is installed and signed in. Otherwise the value is put on the
# clipboard and GitHub's "New secret" page opens: name it PHONE_APP_SIGNING_KEY, paste, Add secret. The key is never
# printed. --no-upload only writes the files (fork-release.yml's dry run uses that for a throwaway key).
# Needs OpenSSL or LibreSSL (macOS has it).
set -euo pipefail

out="$HOME/PhoneBox-phone-app-key"
repo="llmXmll/phonebox"
upload=1
secret=PHONE_APP_SIGNING_KEY
while [ $# -gt 0 ]; do
  case "$1" in
    --out) [ $# -ge 2 ] || { echo "--out needs a folder" >&2; exit 2; }; out="$2"; shift 2 ;;
    --repo) [ $# -ge 2 ] || { echo "--repo needs OWNER/NAME" >&2; exit 2; }; repo="$2"; shift 2 ;;
    --no-upload) upload=0; shift ;;
    -h|--help) sed -n '2,21p' "$0" 2>/dev/null || echo "See the top of tools/make-android-signing-key.sh"; exit 0 ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
done
command -v openssl >/dev/null || { echo "openssl is not installed." >&2; exit 1; }

umask 077
mkdir -p "$out"
p12="$out/phonebox-phone-app.p12"
pwfile="$out/phonebox-phone-app.password"

if [ -s "$p12" ] && [ -s "$pwfile" ]; then
  echo "Using the key already in $out (it is never replaced)."
elif [ -e "$p12" ] || [ -e "$pwfile" ]; then
  echo "$out holds only part of a key ($(basename "$p12") or $(basename "$pwfile") is missing or empty)." >&2
  echo "Restore it from your backup, or move the folder away to make a new key." >&2
  exit 1
else
  work="$(mktemp -d)"
  trap 'rm -rf "$work"' EXIT
  # the subject in a config file, not -subj: Git Bash would turn "/CN=..." into a Windows path
  cat > "$work/req.cnf" <<'CNF'
[req]
prompt = no
distinguished_name = dn
[dn]
CN = PhoneBox phone app (fork build)
CNF
  # RSA 2048 and 30 years, as Android Studio makes app keys; Android does not check the certificate's dates or CA
  openssl req -x509 -newkey rsa:2048 -sha256 -days 10950 -nodes -config "$work/req.cnf" \
    -keyout "$work/key.pem" -out "$work/cert.pem" 2>"$work/req.log" || { cat "$work/req.log" >&2; exit 1; }
  PHONEBOX_P12_PASSWORD="$(openssl rand -hex 24)"
  export PHONEBOX_P12_PASSWORD
  # the key named "phonebox" (the alias Gradle signs with); SHA1-3DES reads the same in LibreSSL, OpenSSL 3 and Java
  openssl pkcs12 -export -inkey "$work/key.pem" -in "$work/cert.pem" -name phonebox \
    -keypbe PBE-SHA1-3DES -certpbe PBE-SHA1-3DES -macalg sha1 \
    -passout env:PHONEBOX_P12_PASSWORD -out "$p12.part"
  printf '%s' "$PHONEBOX_P12_PASSWORD" > "$pwfile"
  mv "$p12.part" "$p12"
  echo "Made a new phone app key in $out"
fi

password="$(cat "$pwfile")"
# check that the password opens the key before anything is stored
PHONEBOX_P12_PASSWORD="$password" openssl pkcs12 -in "$p12" -nokeys -passin env:PHONEBOX_P12_PASSWORD 2>/dev/null \
  | openssl x509 -noout >/dev/null 2>&1 || { echo "The password in $pwfile does not open $p12." >&2; exit 1; }
echo "Key fingerprint (SHA-256): $(PHONEBOX_P12_PASSWORD="$password" openssl pkcs12 -in "$p12" -nokeys \
  -passin env:PHONEBOX_P12_PASSWORD 2>/dev/null | openssl x509 -noout -fingerprint -sha256 | sed 's/^.*=//')"

[ "$upload" = 1 ] || exit 0

# the secret's value: the password, a colon, then the key file in base64
value() { printf '%s:' "$password"; openssl base64 -A -in "$p12"; }

if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  if value | gh secret set "$secret" --repo "$repo"; then
    echo "Stored as the secret $secret of $repo. The next release builds your own phone app."
    echo "Keep $out (a backup of the key)."
    exit 0
  fi
  echo "gh could not set the secret; doing it in the browser instead." >&2
fi

page="https://github.com/$repo/settings/secrets/actions/new"
copied=0
if command -v pbcopy >/dev/null 2>&1; then value | pbcopy && copied=1
elif command -v wl-copy >/dev/null 2>&1; then value | wl-copy && copied=1
elif command -v xclip >/dev/null 2>&1; then value | xclip -selection clipboard && copied=1
fi
if [ "$copied" = 1 ]; then
  echo
  echo "The secret is on your clipboard. On the page that opens now:"
  echo "  1. Name: $secret"
  echo "  2. Secret: paste (Cmd+V)"
  echo "  3. Click Add secret"
  echo "Then the next release builds your own phone app. Keep $out (a backup of the key)."
else
  value > "$out/$secret.txt"
  echo
  echo "No clipboard tool found. On the page that opens now (or $page):"
  echo "  1. Name: $secret"
  echo "  2. Secret: the whole content of $out/$secret.txt"
  echo "  3. Click Add secret, then delete $out/$secret.txt"
fi
if command -v open >/dev/null 2>&1; then open "$page" || true
elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$page" >/dev/null 2>&1 || true
else echo "Open $page"
fi
