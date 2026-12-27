#!/bin/sh
# The kit's example as an application, and a new app from it: ./mk help
cd "$(dirname "$0")" || exit 1
exec blood run app.ship.main -- "$@" --in desktop/examples/tasks
