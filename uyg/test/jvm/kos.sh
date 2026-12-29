#!/bin/bash
cd "$(dirname "$0")"; unset _JAVA_OPTIONS JAVA_TOOL_OPTIONS; exec java --add-opens java.base/java.io=ALL-UNNAMED -Djava.library.path=b -cp b/s:/usr/share/java/com.android.json.jar sahte.Sahte "$1" "$2" "$3" ../../build/web/
