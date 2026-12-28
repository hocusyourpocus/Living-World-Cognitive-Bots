#!/usr/bin/env bash
# Run one live scenario in a disposable server. Linux, JDK 11, Python 3.
#   run.sh server.jar game-folder work-folder scenario ticks [fresh|restart] [extra Java options]
# game-folder: an extracted game.zip from a Living World release. It is only copied.
# work-folder: created for "fresh" and must not exist. "restart" continues an earlier run in it, once.
# Settings: JAVA (java command), BOTS (default 20), MS (milliseconds per tick, default 20), LIMIT (seconds, default 300)
set -euo pipefail
[ $# -ge 5 ] || { sed -n 2,6p "$0"; exit 2; }
here=$(cd "$(dirname "$0")" && pwd); jar=$(realpath "$1"); game=$(realpath "$2"); work=$3; scenario=$4; ticks=$5; case=${6:-fresh}; shift 5; [ $# -eq 0 ] || shift
if [ "$case" = fresh ]; then
  [ ! -e "$work" ] || { echo "Choose a work folder that does not exist: $work"; exit 2; }
  mkdir -p "$work"; cp -r "$game/." "$work/"
fi
work=$(realpath "$work")
test="$work/lab-$scenario-$case.jar"
sed -i "s/^max_adv_bots.*/max_adv_bots = ${BOTS:-20}/" "$work/worldprops/default.conf"
python3 -B "$here/inject.py" "$jar" "$scenario" "$test" "${MS:-20}"
cd "$work"; code=0
timeout "${LIMIT:-300}" "${JAVA:-java}" -Xmx3g -Xss6m -Djava.awt.headless=true -Duser.home="$work" "-Dlab.case=$case" "-Dlab.ticks=$ticks" "$@" -jar "$test" > "$scenario-$case.log" 2>&1 || code=$?
grep -aE '^LAB (FAIL|ERROR|SAVED)' "$scenario-$case.log" || true
echo "$scenario $case: exit $code, log $work/$scenario-$case.log"; exit $code
