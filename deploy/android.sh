#!/usr/bin/env bash
# Run from the app workspace. A retry can attach to an existing internal APK.
set -euo pipefail
: "${EXPO_TOKEN:?Set EXPO_TOKEN in GitHub Actions secrets}"
eas=(npx --yes eas-cli@18.4.0)
candidate=$("${eas[@]}" build:list --build-profile staging --platform android --limit 1 --json --non-interactive |
  jq -r '.[0] | select(.status == "FINISHED" or .status == "IN_PROGRESS" or .status == "IN_QUEUE" or .status == "NEW") | select((.expirationDate // "9999") > (now | todate)) | [.id, .gitCommitHash] | @tsv')
read -r id revision <<< "$candidate"
# Changes in the other app do not affect this APK. Shared dependencies still do.
other=hub_app
if [[ $(basename "$PWD") == hub_app ]]; then other=customer_app; fi
if [[ "$revision" =~ ^[0-9a-f]{40}$ ]] && git cat-file -e "$revision^{commit}" 2>/dev/null &&
   git diff --quiet "$revision" HEAD -- :/ ":(top,exclude)apps/$other/**" ':(top,exclude).github/workflows/**' ':(top,exclude)deploy/**' ':(top,exclude)docs/**'; then
  echo "Matching Android build $id from $revision"
  while true; do
    result=$("${eas[@]}" build:view "$id" --json)
    status=$(jq -r .status <<< "$result")
    echo "$status"
    case "$status" in
      FINISHED)
        jq -e '.artifacts.buildUrl // .artifacts.applicationArchiveUrl' <<< "$result" > /dev/null
        echo "$(basename "$PWD") staging APK ready on Expo ($id)" >> "$GITHUB_STEP_SUMMARY"
        exit 0 ;;
      NEW|IN_QUEUE|IN_PROGRESS|PENDING_CANCEL) sleep 60 ;;
      *) echo "Expo build $id ended with $status"; exit 1 ;;
    esac
  done
fi
"${eas[@]}" build --platform android --profile staging --non-interactive --wait
